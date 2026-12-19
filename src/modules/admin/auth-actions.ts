"use server";

import { redirect } from "next/navigation";
import { eq, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { alertOwner } from "@/modules/ops/alerts";
import { logError } from "@/modules/ops/errors";
import { field, isValidEmail, looksLikeBot, type FormState } from "@/shared/lib/forms";
import { clientIp, hit, HOUR, MINUTE, peek } from "@/shared/lib/rate-limit";
import { activateSession, endAllSessions, extendSessionCookie, endSession, getPendingSession, MAX_MFA_ATTEMPTS, redeemLoginToken, requireAdmin, sendLoginLink } from "./auth";
import { checkSecondFactor, getMfa, regenerateRecoveryCodes } from "./mfa";
import { adminHref } from "./paths";

const SENT: FormState = {
  status: "success",
  message: "If that address can sign in, a link is on its way. It expires in 15 minutes — check spam too.",
};

export async function requestLoginLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email", 254);
  if (looksLikeBot(formData, 1000)) return SENT;
  if (!isValidEmail(email)) return { status: "error", message: "Enter a valid email address." };

  const ip = await clientIp();
  const limits = await Promise.all([hit(`admin-link:ip:${ip}`, 15 * MINUTE, 5), hit("admin-link:all", HOUR, 10)]);
  if (limits.some((l) => l.limited)) {
    return { status: "error", message: "Too many attempts. Try again later." };
  }
  try {
    await sendLoginLink(email);
  } catch (error) {
    await logError({ source: "admin:login-link", error, ip });
    return { status: "error", message: "Couldn't send the email right now. Try again shortly (or use the server command in the runbook)." };
  }
  return SENT;
}

export async function verifyLogin(formData: FormData) {
  const ip = await clientIp();
  if ((await hit(`admin-verify:ip:${ip}`, 15 * MINUTE, 10)).limited) redirect(`${adminHref("/login")}?error=limit`);
  const ok = await redeemLoginToken(field(formData, "token", 200));
  redirect(ok ? adminHref("/two-factor") : `${adminHref("/login")}?error=expired`);
}

export type TwoFactorState = FormState & { recoveryCodes?: string[] };

export async function verifyTwoFactor(_prev: TwoFactorState, formData: FormData): Promise<TwoFactorState> {
  const pending = await getPendingSession();
  if (!pending) redirect(`${adminHref("/login")}?error=expired`);

  // Lockouts across sessions: too many wrong codes from one IP, or overall, blocks sign-in for the hour.
  const ip = await clientIp();
  if ((await peek(`mfa-fail:ip:${ip}`, HOUR)) >= 10 || (await peek("mfa-fail:all", HOUR)) >= 20) {
    return { status: "error", message: "Too many wrong codes. Sign-in is locked for up to an hour." };
  }

  const result = await checkSecondFactor(pending.email, field(formData, "code", 20));
  const db = await getDb();
  if (!result.ok) {
    await Promise.all([hit(`mfa-fail:ip:${ip}`, HOUR, 10), hit("mfa-fail:all", HOUR, 20)]);
    const [row] = await db
      .update(schema.adminSessions)
      .set({ failedAttempts: sql`${schema.adminSessions.failedAttempts} + 1` })
      .where(eq(schema.adminSessions.idHash, pending.idHash))
      .returning({ failed: schema.adminSessions.failedAttempts });
    if ((row?.failed ?? MAX_MFA_ATTEMPTS) >= MAX_MFA_ATTEMPTS) {
      await endSession();
      await alertOwner("mfa-lockout", "Admin sign-in locked after wrong codes", `Someone used a valid sign-in link but entered ${MAX_MFA_ATTEMPTS} wrong authenticator codes (IP ${ip}). That sign-in was cancelled. If it wasn't you, your email account may be compromised — change its password.`);
      redirect(`${adminHref("/login")}?error=locked`);
    }
    const left = MAX_MFA_ATTEMPTS - (row?.failed ?? 0);
    return { status: "error", message: `That code didn't work. ${left} attempt${left === 1 ? "" : "s"} left.` };
  }

  if (result.recoveryCodes) {
    // First-time setup: show recovery codes once; the "continue" button (finishSignIn) sets the long cookie.
    await activateSession(pending.idHash, { updateCookie: false });
    return { status: "success", message: "Two-factor sign-in is on.", recoveryCodes: result.recoveryCodes };
  }
  await activateSession(pending.idHash);
  redirect(adminHref());
}

export async function finishSignIn() {
  await requireAdmin();
  await extendSessionCookie();
  redirect(adminHref());
}

export async function newRecoveryCodesAction(_prev: TwoFactorState, formData: FormData): Promise<TwoFactorState> {
  const session = await requireAdmin();
  const mfa = await getMfa(session.email);
  if (!mfa?.enabled) return { status: "error", message: "Two-factor isn't set up." };
  // Re-check the authenticator before issuing new codes.
  const check = await checkSecondFactor(session.email, field(formData, "code", 20));
  if (!check.ok) return { status: "error", message: "That code didn't work." };
  return { status: "success", message: "New recovery codes — the old ones no longer work.", recoveryCodes: await regenerateRecoveryCodes(session.email) };
}

export async function signOut() {
  await endSession();
  redirect(adminHref("/login"));
}

export async function signOutEverywhere() {
  await requireAdmin();
  await endAllSessions();
  redirect(adminHref("/login"));
}

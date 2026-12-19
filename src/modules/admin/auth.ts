import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import { siteConfig } from "@/config/site";
import { getDb, schema } from "@/db";
import { isResendConfigured, sendEmail } from "@/modules/contact/resend";
import { isProduction } from "@/shared/lib/forms";
import { adminHref } from "./paths";

// Admin login = email link + authenticator code:
//  1. The login page emails a one-time link to ADMIN_EMAIL (only that address can sign in).
//  2. The link opens the verify page, which needs a button press (POST) — so email scanners that
//     "click" links can't use up the token. Redeeming it starts a *pending* session (10 minutes).
//  3. The two-factor page asks for the 6-digit code from your authenticator app (first time: set it
//     up by scanning a QR code). Only then does the session become active (30 days).
// Only SHA-256 hashes of tokens and session ids are stored, so a database leak can't be replayed.

const LINK_TTL_MS = 15 * 60 * 1000;
const MFA_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
export const MAX_MFA_ATTEMPTS = 5;
// "__Host-" makes the browser refuse the cookie unless it is Secure, host-only and path=/.
const COOKIE = isProduction ? "__Host-ak_admin" : "ak_admin";

export const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const newSecret = () => randomBytes(32).toString("base64url");

/** The one address allowed to sign in (ADMIN_EMAIL, falling back to CONTACT_TO_EMAIL). */
export function adminEmail() {
  return (process.env.ADMIN_EMAIL || process.env.CONTACT_TO_EMAIL || "").trim().toLowerCase();
}

/** Creates a one-time sign-in token for the admin and returns the full link. */
export async function createLoginLink(email: string) {
  const db = await getDb();
  const token = newSecret();
  await db.insert(schema.loginTokens).values({ tokenHash: sha256(token), email, expiresAt: new Date(Date.now() + LINK_TTL_MS) });
  await db.delete(schema.loginTokens).where(or(lt(schema.loginTokens.expiresAt, new Date()), isNotNull(schema.loginTokens.usedAt)));
  return `${siteConfig.url}${adminHref("/verify")}?token=${token}`;
}

/** Emails a sign-in link if `email` is the admin address. Silent otherwise (no account enumeration). */
export async function sendLoginLink(email: string) {
  const allowed = adminEmail();
  if (!allowed || email.trim().toLowerCase() !== allowed) return;
  const link = await createLoginLink(allowed);
  if (!isResendConfigured()) {
    if (isProduction) throw new Error("Resend is not configured");
    console.info(`[admin] (dev) sign-in link: ${link.replace(siteConfig.url, "http://localhost:3000")}`);
    return;
  }
  await sendEmail({
    to: allowed,
    cap: "login-email",
    subject: "Your sign-in link for asharibkamal.com",
    text: [
      "Use this link to sign in to the admin panel. It works once and expires in 15 minutes.",
      "You'll then be asked for the 6-digit code from your authenticator app.",
      "",
      link,
      "",
      "If you didn't ask for this, ignore this email — nobody can sign in without the link and your code.",
    ].join("\n"),
  });
}

/** Uses up a sign-in token and starts a pending (two-factor) session. False if the link is invalid, used or expired. */
export async function redeemLoginToken(token: string) {
  if (!/^[A-Za-z0-9_-]{30,100}$/.test(token)) return false;
  const db = await getDb();
  // Single atomic update: a token can only ever be redeemed once.
  const [row] = await db
    .update(schema.loginTokens)
    .set({ usedAt: new Date() })
    .where(and(eq(schema.loginTokens.tokenHash, sha256(token)), isNull(schema.loginTokens.usedAt), gt(schema.loginTokens.expiresAt, new Date())))
    .returning({ email: schema.loginTokens.email });
  if (!row || row.email !== adminEmail()) return false;

  const sessionId = newSecret();
  const userAgent = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  await db.insert(schema.adminSessions).values({
    idHash: sha256(sessionId),
    email: row.email,
    expiresAt: new Date(Date.now() + MFA_TTL_MS),
    userAgent,
    stage: "mfa",
  });
  await db.delete(schema.adminSessions).where(lt(schema.adminSessions.expiresAt, new Date()));
  (await cookies()).set(COOKIE, sessionId, { httpOnly: true, secure: isProduction, sameSite: "lax", path: "/", maxAge: MFA_TTL_MS / 1000 });
  return true;
}

async function sessionByCookie(stage: "mfa" | "active") {
  const sessionId = (await cookies()).get(COOKIE)?.value;
  if (!sessionId) return null;
  const db = await getDb();
  const [session] = await db
    .select({ idHash: schema.adminSessions.idHash, email: schema.adminSessions.email, failedAttempts: schema.adminSessions.failedAttempts })
    .from(schema.adminSessions)
    // Database clock, not new Date(): keeps render-time code free of request-time values.
    .where(and(eq(schema.adminSessions.idHash, sha256(sessionId)), eq(schema.adminSessions.stage, stage), gt(schema.adminSessions.expiresAt, sql`now()`)));
  if (!session || session.email !== adminEmail()) return null;
  return session;
}

/** The fully signed-in admin, or null. Checked against the database on every call (sessions can be revoked). */
export async function getAdminSession() {
  const s = await sessionByCookie("active");
  return s ? { email: s.email } : null;
}

/** A session that used the email link but hasn't entered the two-factor code yet. */
export const getPendingSession = () => sessionByCookie("mfa");

/**
 * Promotes a pending session to a full 30-day session.
 * `updateCookie: false` leaves the browser cookie alone (setting a cookie re-renders the page, which
 * would wipe the recovery codes shown after first setup); call extendSessionCookie() afterwards.
 */
export async function activateSession(idHash: string, { updateCookie = true } = {}) {
  const db = await getDb();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.update(schema.adminSessions).set({ stage: "active", expiresAt, failedAttempts: 0 }).where(eq(schema.adminSessions.idHash, idHash));
  if (updateCookie) await extendSessionCookie(expiresAt);
}

export async function extendSessionCookie(expiresAt = new Date(Date.now() + SESSION_TTL_MS)) {
  const jar = await cookies();
  const sessionId = jar.get(COOKIE)?.value;
  if (sessionId) jar.set(COOKIE, sessionId, { httpOnly: true, secure: isProduction, sameSite: "lax", path: "/", expires: expiresAt });
}

/** Use at the top of every admin page and Server Action. Redirects to the login page when signed out. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect(adminHref("/login"));
  return session;
}

/** Ends the current session (deletes it server-side and clears the cookie). */
export async function endSession() {
  const jar = await cookies();
  const sessionId = jar.get(COOKIE)?.value;
  if (sessionId) {
    const db = await getDb();
    await db.delete(schema.adminSessions).where(eq(schema.adminSessions.idHash, sha256(sessionId)));
  }
  jar.delete(COOKIE);
}

/** Signs out every device (e.g. after a lost laptop). */
export async function endAllSessions() {
  const db = await getDb();
  await db.delete(schema.adminSessions);
  (await cookies()).delete(COOKIE);
}

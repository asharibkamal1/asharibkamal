"use server";

import { redirect } from "next/navigation";
import { field, isValidEmail, looksLikeBot, type FormState } from "@/shared/lib/forms";
import { clientIp, isRateLimited } from "@/shared/lib/rate-limit";
import { endAllSessions, endSession, redeemLoginToken, requireAdmin, sendLoginLink } from "./auth";

const SENT: FormState = {
  status: "success",
  message: "If that address can sign in, a link is on its way. It expires in 15 minutes — check spam too.",
};

export async function requestLoginLink(_prev: FormState, formData: FormData): Promise<FormState> {
  const email = field(formData, "email", 254);
  if (looksLikeBot(formData, 1000)) return SENT;
  if (!isValidEmail(email)) return { status: "error", message: "Enter a valid email address." };

  const ip = await clientIp();
  if (isRateLimited(`admin-login:${ip}`, 5, 15 * 60 * 1000) || isRateLimited("admin-login:all", 20, 60 * 60 * 1000)) {
    return { status: "error", message: "Too many attempts. Try again in a few minutes." };
  }

  try {
    await sendLoginLink(email);
  } catch (error) {
    console.error("[admin] could not send sign-in link", error);
    return { status: "error", message: "Couldn't send the email right now. Try again shortly." };
  }
  return SENT;
}

export async function verifyLogin(formData: FormData) {
  const ip = await clientIp();
  if (isRateLimited(`admin-verify:${ip}`, 10, 15 * 60 * 1000)) redirect("/admin/login?error=limit");
  const ok = await redeemLoginToken(field(formData, "token", 200));
  redirect(ok ? "/admin" : "/admin/login?error=expired");
}

export async function signOut() {
  await endSession();
  redirect("/admin/login");
}

export async function signOutEverywhere() {
  await requireAdmin();
  await endAllSessions();
  redirect("/admin/login");
}

import "server-only";
import { getPool } from "@/db/pool";
import { takeQuota, type CapName } from "@/modules/ops/caps";

// The one place the site sends email (Resend — https://resend.com/docs/api-reference/emails/send-email).
// Before every send: skip suppressed (bounced/complained) addresses and take one unit of the daily cap.

export function isResendConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL);
}

export class SuppressedAddressError extends Error {
  constructor(email: string) {
    super(`Not sent: ${email} is on the suppression list (it bounced or complained before).`);
  }
}

export async function isSuppressed(email: string) {
  try {
    const { rows } = await getPool().query("SELECT 1 FROM email_suppressions WHERE email = $1", [email.toLowerCase()]);
    return rows.length > 0;
  } catch {
    return false;
  }
}

export async function sendEmail({
  subject,
  text,
  replyTo,
  to = process.env.CONTACT_TO_EMAIL,
  cap,
}: {
  subject: string;
  text: string;
  replyTo?: string;
  /** Defaults to CONTACT_TO_EMAIL (the site owner). */
  to?: string;
  /** Which daily budget this email counts against. */
  cap: CapName;
}) {
  if (!to) throw new Error("No recipient");
  if (await isSuppressed(to)) throw new SuppressedAddressError(to);
  await takeQuota(cap);

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || "Website <onboarding@resend.dev>",
      to: [to],
      ...(replyTo ? { reply_to: replyTo } : {}),
      subject,
      text,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Resend failed: ${res.status} ${body.slice(0, 300)}`);
  }
}

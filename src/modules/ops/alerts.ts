import { hit, DAY, HOUR } from "@/shared/lib/rate-limit";
import { logError } from "./errors";

// Emails the site owner when something needs attention (a service is down, a cap was hit...).
// Throttled: the same alert at most once every 3 hours, and at most 15 alerts a day in total,
// so a broken service can't flood your inbox or burn the email budget.

export async function alertOwner(key: string, subject: string, details: string) {
  try {
    if ((await hit(`alert:${key}`, 3 * HOUR, 1)).limited) return;
    if ((await hit("cap:alert", DAY, Number(process.env.DAILY_CAP_ALERT_EMAILS) || 15)).limited) return;
    const to = process.env.ADMIN_EMAIL || process.env.CONTACT_TO_EMAIL;
    if (!process.env.RESEND_API_KEY || !to) {
      console.warn(`[alert] ${subject}: ${details}`);
      return;
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Website <onboarding@resend.dev>",
        to: [to],
        subject: `[asharibkamal.com alert] ${subject}`,
        text: `${details}\n\nThis alert won't repeat for 3 hours. Details are in the admin under Errors.`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}`);
  } catch (error) {
    // The alert channel itself failed (often: Resend is the thing that's down). It is still in the error log.
    await logError({ source: "alert", error: new Error(`Alert "${subject}" could not be emailed: ${(error as Error).message}`) });
  }
}

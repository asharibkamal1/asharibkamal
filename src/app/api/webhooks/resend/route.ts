import { createHmac, timingSafeEqual } from "node:crypto";
import { getPool } from "@/db/pool";
import { logError } from "@/modules/ops/errors";

// Resend calls this when an email bounces or is marked as spam. The address goes on the
// suppression list, and the site never emails it again (sendEmail checks the list).
// Signed with Svix: https://resend.com/docs/dashboard/webhooks/verify-webhooks-requests

function verify(body: string, headers: Headers) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const id = headers.get("svix-id");
  const timestamp = headers.get("svix-timestamp");
  const signatures = headers.get("svix-signature");
  if (!secret || !id || !timestamp || !signatures) return false;
  // Reject old or future messages (replay protection): 5 minutes either way.
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest();
  return signatures.split(" ").some((part) => {
    const [version, sig] = part.split(",");
    if (version !== "v1" || !sig) return false;
    const given = Buffer.from(sig, "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

export async function POST(req: Request) {
  const body = await req.text();
  if (body.length > 100_000 || !verify(body, req.headers)) return new Response("invalid signature", { status: 401 });

  try {
    const event = JSON.parse(body) as { type?: string; data?: { to?: string[] | string; bounce?: { type?: string } } };
    const reason =
      event.type === "email.bounced" ? (event.data?.bounce?.type === "Transient" ? null : "bounced")
      : event.type === "email.complained" ? "marked as spam"
      : null;
    if (reason) {
      const to = Array.isArray(event.data?.to) ? event.data.to : event.data?.to ? [event.data.to] : [];
      for (const email of to) {
        await getPool().query(
          "INSERT INTO email_suppressions (email, reason) VALUES ($1, $2) ON CONFLICT (email) DO NOTHING",
          [email.toLowerCase().slice(0, 254), reason],
        );
      }
    }
  } catch (error) {
    await logError({ source: "webhook:resend", error });
    return new Response("error", { status: 500 });
  }
  return new Response("ok");
}

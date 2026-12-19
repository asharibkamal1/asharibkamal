// Sends one test email through Resend, exactly like the site does.
// On the server:  docker exec asharibkamal-web node scripts/send-test-email.mjs you@example.com
// Locally:        node --env-file=.env.local scripts/send-test-email.mjs you@example.com
const to = process.argv[2];
if (!to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
  console.error("Usage: node scripts/send-test-email.mjs you@example.com");
  process.exit(1);
}
const { RESEND_API_KEY, CONTACT_FROM_EMAIL } = process.env;
if (!RESEND_API_KEY) {
  console.error("RESEND_API_KEY is not set.");
  process.exit(1);
}
const res = await fetch("https://api.resend.com/emails", {
  method: "POST",
  headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
  body: JSON.stringify({
    from: CONTACT_FROM_EMAIL || "Website <onboarding@resend.dev>",
    to: [to],
    subject: "Test email from asharibkamal.com",
    text: `This is a test sent at ${new Date().toISOString()}.\nIf it arrived in your inbox (not spam), sending works and SPF/DKIM are set up correctly.`,
  }),
  signal: AbortSignal.timeout(15_000),
});
const body = await res.text();
if (!res.ok) {
  console.error(`FAILED: Resend answered ${res.status}: ${body}`);
  process.exit(1);
}
console.log(`Sent to ${to} from ${CONTACT_FROM_EMAIL || "onboarding@resend.dev"}. Resend id: ${JSON.parse(body).id}`);

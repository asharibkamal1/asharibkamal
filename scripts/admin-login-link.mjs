// Break-glass sign-in: prints a one-time admin sign-in link (valid 15 minutes) without sending email.
// Use it if Resend is down. You still need your authenticator code (or a recovery code) after the link.
// On the server:  docker exec asharibkamal-web node scripts/admin-login-link.mjs
import { createHash, randomBytes } from "node:crypto";
import pg from "pg";

const email = (process.env.ADMIN_EMAIL || process.env.CONTACT_TO_EMAIL || "").trim().toLowerCase();
if (!email || !process.env.DATABASE_URL) {
  console.error("ADMIN_EMAIL/CONTACT_TO_EMAIL and DATABASE_URL must be set.");
  process.exit(1);
}
const token = randomBytes(32).toString("base64url");
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query("INSERT INTO login_tokens (token_hash, email, expires_at) VALUES ($1, $2, now() + interval '15 minutes')", [
  createHash("sha256").update(token).digest("hex"),
  email,
]);
await client.end();
const slug = (process.env.ADMIN_PATH || "admin").replace(/^\/+|\/+$/g, "");
console.log(`https://asharibkamal.com/${slug}/verify?token=${token}`);

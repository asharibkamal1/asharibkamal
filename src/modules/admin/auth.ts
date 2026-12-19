import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt, isNotNull, isNull, lt, or, sql } from "drizzle-orm";
import { siteConfig } from "@/config/site";
import { getDb, schema } from "@/db";
import { isResendConfigured, sendEmail } from "@/modules/contact/resend";
import { isProduction } from "@/shared/lib/forms";

// Passwordless admin login:
//  1. /admin/login emails a one-time link to ADMIN_EMAIL (only that address can sign in).
//  2. The link opens /admin/verify, which needs a button press (POST) — so email scanners that
//     "click" links can't use up the token.
//  3. A session cookie is set. Only SHA-256 hashes of tokens and session ids are stored, so a
//     database leak can't be replayed into a login.

const LINK_TTL_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
// "__Host-" makes the browser refuse the cookie unless it is Secure, host-only and path=/.
const COOKIE = isProduction ? "__Host-ak_admin" : "ak_admin";

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");
const newSecret = () => randomBytes(32).toString("base64url");

/** The one address allowed to sign in (ADMIN_EMAIL, falling back to CONTACT_TO_EMAIL). */
export function adminEmail() {
  return (process.env.ADMIN_EMAIL || process.env.CONTACT_TO_EMAIL || "").trim().toLowerCase();
}

/** Emails a sign-in link if `email` is the admin address. Silent otherwise (no account enumeration). */
export async function sendLoginLink(email: string) {
  const allowed = adminEmail();
  if (!allowed || email.trim().toLowerCase() !== allowed) return;

  const db = await getDb();
  const token = newSecret();
  await db.insert(schema.loginTokens).values({
    tokenHash: sha256(token),
    email: allowed,
    expiresAt: new Date(Date.now() + LINK_TTL_MS),
  });
  // Housekeeping: drop old links.
  await db
    .delete(schema.loginTokens)
    .where(or(lt(schema.loginTokens.expiresAt, new Date()), isNotNull(schema.loginTokens.usedAt)));

  const link = `${siteConfig.url}/admin/verify?token=${token}`;
  if (!isResendConfigured()) {
    if (isProduction) throw new Error("Resend is not configured");
    console.info(`[admin] (dev) sign-in link: ${link.replace(siteConfig.url, "http://localhost:3000")}`);
    return;
  }
  await sendEmail({
    to: allowed,
    subject: "Your sign-in link for asharibkamal.com",
    text: [
      "Use this link to sign in to the admin panel. It works once and expires in 15 minutes.",
      "",
      link,
      "",
      "If you didn't ask for this, ignore this email — nobody can sign in without the link.",
    ].join("\n"),
  });
}

/** Uses up a sign-in token and starts a session. Returns false if the link is invalid, used or expired. */
export async function redeemLoginToken(token: string) {
  if (!/^[A-Za-z0-9_-]{30,100}$/.test(token)) return false;
  const db = await getDb();
  // Single atomic update: a token can only ever be redeemed once.
  const [row] = await db
    .update(schema.loginTokens)
    .set({ usedAt: new Date() })
    .where(
      and(
        eq(schema.loginTokens.tokenHash, sha256(token)),
        isNull(schema.loginTokens.usedAt),
        gt(schema.loginTokens.expiresAt, new Date()),
      ),
    )
    .returning({ email: schema.loginTokens.email });
  if (!row || row.email !== adminEmail()) return false;

  const sessionId = newSecret();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const userAgent = (await headers()).get("user-agent")?.slice(0, 300) ?? null;
  await db.insert(schema.adminSessions).values({ idHash: sha256(sessionId), email: row.email, expiresAt, userAgent });
  await db.delete(schema.adminSessions).where(lt(schema.adminSessions.expiresAt, new Date()));

  (await cookies()).set(COOKIE, sessionId, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return true;
}

/** The signed-in admin, or null. Checked against the database on every call (sessions can be revoked). */
export async function getAdminSession() {
  const sessionId = (await cookies()).get(COOKIE)?.value;
  if (!sessionId) return null;
  const db = await getDb();
  const [session] = await db
    .select({ email: schema.adminSessions.email })
    .from(schema.adminSessions)
    // Database clock, not new Date(): keeps render-time code free of request-time values.
    .where(and(eq(schema.adminSessions.idHash, sha256(sessionId)), gt(schema.adminSessions.expiresAt, sql`now()`)));
  if (!session || session.email !== adminEmail()) return null;
  return session;
}

/** Use at the top of every admin page and Server Action. Redirects to the login page when signed out. */
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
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

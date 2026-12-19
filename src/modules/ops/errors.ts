import { createHash } from "node:crypto";
import { getPool } from "@/db/pool";

// Saves server errors to the error_logs table (read them in the admin under "Errors").
// No "server-only" import: instrumentation.ts calls this outside React's server environment.

type LogInput = {
  source: string;
  error: unknown;
  url?: string;
  method?: string;
  user?: string;
  ip?: string;
};

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export async function logError({ source, error, url, method, user, ip }: LogInput) {
  const err = error instanceof Error ? error : new Error(String(error));
  const digest = typeof error === "object" && error && "digest" in error ? String((error as { digest: unknown }).digest) : null;
  console.error(`[${source}]`, err);
  try {
    const pool = getPool();
    // Flood guard: at most 300 entries an hour, so an error loop can't fill the disk.
    const { rows } = await pool.query<{ n: number }>(
      "SELECT count(*)::int AS n FROM error_logs WHERE created_at > now() - interval '1 hour'",
    );
    if (rows[0].n >= 300) return;
    await pool.query(
      `INSERT INTO error_logs (source, method, url, user_label, ip, message, stack, digest)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [source, method ?? null, url?.slice(0, 1000) ?? null, user ?? null, ip ?? null, err.message.slice(0, 2000), err.stack?.slice(0, 8000) ?? null, digest],
    );
  } catch (dbError) {
    console.error("[errors] could not save error log", dbError);
  }
}

/** Identifies who hit the error: the admin's email if the request carried an admin session, else "visitor". */
export async function userFromCookieHeader(cookieHeader: string | undefined) {
  // A browser can send more than one cookie with this name (e.g. a stale one), so check them all.
  const values = [...(cookieHeader ?? "").matchAll(/(?:^|;\s*)(?:__Host-)?ak_admin=([^;]+)/g)].map((m) => sha256(decodeURIComponent(m[1])));
  if (values.length === 0) return "visitor";
  try {
    const { rows } = await getPool().query<{ email: string }>(
      "SELECT email FROM admin_sessions WHERE id_hash = ANY($1) AND stage = 'active' AND expires_at > now() LIMIT 1",
      [values],
    );
    return rows[0] ? `admin (${rows[0].email})` : "visitor (expired admin cookie)";
  } catch {
    return "unknown";
  }
}

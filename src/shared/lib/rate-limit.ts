import { headers } from "next/headers";
import { getPool } from "@/db/pool";

// Fixed-window counters stored in PostgreSQL (table rate_counters), so limits survive restarts
// and deploys. If the database is unreachable we fall back to per-process memory rather than
// letting everything through.

export type HitResult = { count: number; limited: boolean; retryAfterSec: number };

const memory = new Map<string, number>();

/** Counts one attempt for `key` in the current window and reports whether it exceeded `limit`. */
export async function hit(key: string, windowSec: number, limit: number): Promise<HitResult> {
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = nowSec - (nowSec % windowSec);
  const retryAfterSec = windowStart + windowSec - nowSec;
  let count: number;
  try {
    const { rows } = await getPool().query<{ count: number }>(
      `INSERT INTO rate_counters (key, window_start, count) VALUES ($1, to_timestamp($2), 1)
       ON CONFLICT (key, window_start) DO UPDATE SET count = rate_counters.count + 1
       RETURNING count`,
      [key, windowStart],
    );
    count = rows[0].count;
    // Occasional housekeeping: windows older than 8 days are never needed again.
    if (Math.random() < 0.01) {
      getPool().query("DELETE FROM rate_counters WHERE window_start < now() - interval '8 days'").catch(() => {});
    }
  } catch {
    const memKey = `${key}@${windowStart}`;
    count = (memory.get(memKey) ?? 0) + 1;
    memory.set(memKey, count);
    if (memory.size > 10_000) memory.clear();
  }
  return { count, limited: count > limit, retryAfterSec };
}

/** Current count for `key` in this window, without adding to it. */
export async function peek(key: string, windowSec: number): Promise<number> {
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = nowSec - (nowSec % windowSec);
  try {
    const { rows } = await getPool().query<{ count: number }>(
      "SELECT count FROM rate_counters WHERE key = $1 AND window_start = to_timestamp($2)",
      [key, windowStart],
    );
    return rows[0]?.count ?? 0;
  } catch {
    return memory.get(`${key}@${windowStart}`) ?? 0;
  }
}

/**
 * The visitor's IP. Caddy sets X-Forwarded-For itself (it ignores any value the client sends),
 * so the first entry is trustworthy here.
 */
export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export const MINUTE = 60;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

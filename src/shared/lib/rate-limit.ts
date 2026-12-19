import "server-only";
import { headers } from "next/headers";

// Simple in-memory sliding-window limiter. The site runs as a single container, so per-process
// memory is enough; it resets on redeploy, which is fine for spam protection.
const hits = new Map<string, number[]>();
const MAX_KEYS = 10_000;

/** Returns true when `key` has already used `limit` attempts within `windowMs`. Records the attempt otherwise. */
export function isRateLimited(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= limit) {
    hits.set(key, recent);
    return true;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > MAX_KEYS) {
    // Drop the oldest entries so memory stays bounded.
    for (const k of [...hits.keys()].slice(0, hits.size - MAX_KEYS)) hits.delete(k);
  }
  return false;
}

/**
 * The visitor's IP. Caddy sets X-Forwarded-For itself (it ignores any value the client sends),
 * so the first entry is trustworthy here.
 */
export async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

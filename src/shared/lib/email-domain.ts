import { promises as dns } from "node:dns";

// Rejects addresses whose domain can't receive email (typos like gmial.com, made-up domains).
// A domain can receive mail if it has MX records, or — per RFC 5321 — an A/AAAA record.
// If our own DNS lookup fails (timeout, resolver down) we allow the address rather than block real people.

const cache = new Map<string, { ok: boolean; at: number }>();

function withTimeout<T>(p: Promise<T>, ms: number) {
  return Promise.race([p, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms))]);
}

const isMissing = (e: unknown) => ["ENOTFOUND", "ENODATA", "NXDOMAIN"].includes((e as { code?: string })?.code ?? "");

export async function domainCanReceiveMail(email: string): Promise<boolean> {
  const domain = email.split("@")[1]?.toLowerCase();
  if (!domain || !domain.includes(".")) return false;
  const cached = cache.get(domain);
  if (cached && Date.now() - cached.at < 6 * 60 * 60 * 1000) return cached.ok;

  let ok: boolean;
  try {
    const mx = await withTimeout(dns.resolveMx(domain), 3000);
    // A "null MX" (RFC 7505: a single record with exchange ".") means the domain accepts no mail.
    ok = mx.length > 0 && !(mx.length === 1 && (mx[0].exchange === "" || mx[0].exchange === "."));
  } catch (e) {
    if (!isMissing(e)) return true; // our lookup failed — don't punish the visitor
    try {
      const a = await withTimeout(dns.resolve4(domain).catch(() => dns.resolve6(domain)), 3000);
      ok = a.length > 0;
    } catch (e2) {
      if (!isMissing(e2)) return true;
      ok = false;
    }
  }
  cache.set(domain, { ok, at: Date.now() });
  if (cache.size > 5000) cache.clear();
  return ok;
}

import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { decryptSecret, encryptSecret, hashCode, newRecoveryCodes, newTotpSecret, verifyTotp } from "./totp";

export async function getMfa(email: string) {
  const db = await getDb();
  const [row] = await db.select().from(schema.adminMfa).where(eq(schema.adminMfa.email, email));
  return row;
}

/** The secret to show while setting up (kept stable across page reloads until enrollment completes). */
export async function pendingEnrollmentSecret(email: string) {
  const existing = await getMfa(email);
  if (existing && !existing.enabled) return decryptSecret(existing.secretEnc);
  if (existing?.enabled) return null;
  const secret = newTotpSecret();
  const db = await getDb();
  await db.insert(schema.adminMfa).values({ email, secretEnc: encryptSecret(secret), enabled: false }).onConflictDoNothing();
  const row = await getMfa(email);
  return row && !row.enabled ? decryptSecret(row.secretEnc) : null;
}

/**
 * Checks a 6-digit code (or a one-time recovery code once enabled).
 * On the first successful code during setup, enables two-factor and returns fresh recovery codes.
 */
export async function checkSecondFactor(email: string, input: string): Promise<{ ok: false } | { ok: true; recoveryCodes?: string[] }> {
  const row = await getMfa(email);
  if (!row) return { ok: false };
  const db = await getDb();
  const code = input.replace(/\s/g, "");

  const step = verifyTotp(decryptSecret(row.secretEnc), code, row.lastUsedStep);
  if (step !== null) {
    if (!row.enabled) {
      const recoveryCodes = newRecoveryCodes();
      await db
        .update(schema.adminMfa)
        .set({ enabled: true, lastUsedStep: step, recoveryHashes: recoveryCodes.map(hashCode) })
        .where(eq(schema.adminMfa.email, email));
      return { ok: true, recoveryCodes };
    }
    await db.update(schema.adminMfa).set({ lastUsedStep: step }).where(eq(schema.adminMfa.email, email));
    return { ok: true };
  }

  if (row.enabled) {
    const h = hashCode(code);
    if (row.recoveryHashes.includes(h)) {
      await db
        .update(schema.adminMfa)
        .set({ recoveryHashes: row.recoveryHashes.filter((x) => x !== h) })
        .where(eq(schema.adminMfa.email, email));
      return { ok: true };
    }
  }
  return { ok: false };
}

/** New recovery codes (old ones stop working). */
export async function regenerateRecoveryCodes(email: string) {
  const codes = newRecoveryCodes();
  const db = await getDb();
  await db.update(schema.adminMfa).set({ recoveryHashes: codes.map(hashCode) }).where(eq(schema.adminMfa.email, email));
  return codes;
}

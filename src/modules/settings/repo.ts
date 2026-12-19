// Site-wide settings stored as JSON in the `settings` table, edited in /admin/settings.
import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { getPool } from "@/db/pool";

/** Cache tag for settings; admin saves call updateTag(SETTINGS_TAG). */
export const SETTINGS_TAG = "settings";

export type Announcement = { text: string; href: string; cta: string; enabled: boolean };

export async function getAnnouncement(): Promise<Announcement | null> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("days");
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "announcement"));
  const value = row?.value as Partial<Announcement> | undefined;
  if (!value?.text || !value.href) return null;
  return { text: value.text, href: value.href, cta: value.cta ?? "Learn more", enabled: value.enabled !== false };
}

// ---------- Maintenance mode ----------

export type MaintenanceMode = "off" | "closed" | "readonly";
export type Maintenance = { mode: MaintenanceMode; message: string };
export const defaultMaintenanceMessage = "I'm making some improvements. Please check back shortly.";

/** Cached for pages (refreshed by updateTag(SETTINGS_TAG) when you change it in the admin). */
export async function getMaintenanceCached(): Promise<Maintenance> {
  "use cache";
  cacheTag(SETTINGS_TAG);
  cacheLife("days");
  return readMaintenance();
}

/** Always fresh — used by form actions to refuse writes in read-only mode. */
export async function readMaintenance(): Promise<Maintenance> {
  try {
    const { rows } = await getPool().query<{ value: Partial<Maintenance> }>("SELECT value FROM settings WHERE key = 'maintenance'");
    const v = rows[0]?.value;
    const mode = v?.mode === "closed" || v?.mode === "readonly" ? v.mode : "off";
    return { mode, message: v?.message || defaultMaintenanceMessage };
  } catch {
    return { mode: "off", message: defaultMaintenanceMessage };
  }
}

export const readOnlyMessage = "The site is in read-only mode for a short while, so forms are paused. Please try again later.";

// Site-wide settings stored as JSON in the `settings` table, edited in /admin/settings.
import { cacheLife, cacheTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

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

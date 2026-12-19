"use server";

import { refresh, updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { SETTINGS_TAG, type Announcement } from "@/modules/settings/repo";
import { field, type FormState } from "@/shared/lib/forms";
import { requireAdmin } from "./auth";

const STATUSES = ["new", "read", "archived"] as const;

export async function setMessageStatus(id: number, status: (typeof STATUSES)[number]) {
  await requireAdmin();
  if (!STATUSES.includes(status)) return;
  const db = await getDb();
  await db.update(schema.contactMessages).set({ status }).where(eq(schema.contactMessages.id, id));
  refresh();
}

export async function deleteMessage(id: number) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.contactMessages).where(eq(schema.contactMessages.id, id));
  refresh();
}

export async function deleteSubscriberRecord(id: number) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.subscribers).where(eq(schema.subscribers.id, id));
  refresh();
}

export async function saveAnnouncement(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const value: Announcement = {
    text: field(formData, "text", 200),
    href: field(formData, "href", 300),
    cta: field(formData, "cta", 40) || "Learn more",
    enabled: formData.get("enabled") === "on",
  };
  if (value.enabled && (!value.text || !value.href)) {
    return { status: "error", message: "Text and link are required while the bar is shown." };
  }
  if (value.href && !/^(https?:\/\/|\/)/.test(value.href)) {
    return { status: "error", message: "The link must start with / or https://" };
  }
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key: "announcement", value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  updateTag(SETTINGS_TAG);
  return { status: "success", message: "Saved — the site is updated." };
}

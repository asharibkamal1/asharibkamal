"use server";

import { refresh, updateTag } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { defaultMaintenanceMessage, SETTINGS_TAG, type Announcement, type Maintenance, type MaintenanceMode } from "@/modules/settings/repo";
import { subscribeToKit } from "@/modules/newsletter/kit";
import { logError } from "@/modules/ops/errors";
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

export async function saveMaintenance(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const mode = field(formData, "mode", 20);
  if (!["off", "closed", "readonly"].includes(mode)) return { status: "error", message: "Choose a mode." };
  const value: Maintenance = { mode: mode as MaintenanceMode, message: field(formData, "message", 300) || defaultMaintenanceMessage };
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key: "maintenance", value })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value, updatedAt: new Date() } });
  updateTag(SETTINGS_TAG);
  const labels = { off: "The site is open as normal.", closed: "The site is closed to visitors (you can still use the admin).", readonly: "Read-only mode is on: forms are paused." };
  return { status: "success", message: `Saved. ${labels[value.mode]} It takes effect within 5 seconds.` };
}

/** Re-sends newsletter signups that couldn't reach Kit (e.g. Kit was down) — at most 25 per click. */
export async function retryKitSignups(): Promise<void> {
  await requireAdmin();
  const db = await getDb();
  const failed = await db.select().from(schema.subscribers).where(eq(schema.subscribers.kitOk, false)).limit(25);
  for (const s of failed) {
    try {
      await subscribeToKit({ email: s.email });
      await db.update(schema.subscribers).set({ kitOk: true }).where(eq(schema.subscribers.id, s.id));
    } catch (error) {
      await logError({ source: "admin:retry-kit", error });
      break; // Kit still failing (or daily cap reached) — stop and try again later.
    }
  }
  refresh();
}

export async function clearErrorLog(): Promise<void> {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.errorLogs);
  refresh();
}

export async function removeSuppression(formData: FormData): Promise<void> {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.emailSuppressions).where(eq(schema.emailSuppressions.email, field(formData, "email", 254).toLowerCase()));
  refresh();
}

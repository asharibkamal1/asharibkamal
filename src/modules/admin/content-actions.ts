"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { eq, getTableColumns } from "drizzle-orm";
import { getDb } from "@/db";
import type { FormState } from "@/shared/lib/forms";
import { requireAdmin } from "./auth";
import { parseFields } from "./fields";
import { getResource, type Resource } from "./resources";
import { adminHref } from "./paths";

function parseId(resource: Resource, id: string) {
  return resource.idKind === "serial" ? Number(id) : id;
}

function isUniqueViolation(error: unknown) {
  const e = error as { code?: string; cause?: { code?: string } };
  return e?.code === "23505" || e?.cause?.code === "23505";
}

function isForeignKeyViolation(error: unknown) {
  const e = error as { code?: string; cause?: { code?: string } };
  return e?.code === "23503" || e?.cause?.code === "23503";
}

/** Create (id = null) or update a row of any admin resource. */
export async function saveResource(key: string, id: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const resource = getResource(key);
  if (!resource) return { status: "error", message: "Unknown content type." };

  const echo = Object.fromEntries([...formData.entries()].filter(([k]) => !k.startsWith("$")).map(([k, v]) => [k, String(v)]));
  echo.__n = String(Date.now());
  const { values, errors } = parseFields(resource.fields, formData, { isNew: id === null });
  if (Object.keys(errors).length) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: errors, values: echo };
  }

  const db = await getDb();
  const table = resource.table;
  let savedId = id;
  try {
    if (id === null) {
      const [row] = await db
        .insert(table)
        .values(values as never)
        .returning({ id: resource.idColumn });
      savedId = String(row.id);
    } else {
      if ("updatedAt" in getTableColumns(table)) values.updatedAt = new Date();
      const rows = await db
        .update(table)
        .set(values as never)
        .where(eq(resource.idColumn, parseId(resource, id)))
        .returning({ id: resource.idColumn });
      if (!rows.length) return { status: "error", message: "This item no longer exists.", values: echo };
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      const field = resource.fields.some((f) => f.name === "slug") ? "slug" : "id";
      return { status: "error", message: "That value is already used.", fieldErrors: { [field]: "Already used — pick another." }, values: echo };
    }
    if (isForeignKeyViolation(error)) {
      return { status: "error", message: "The selected parent item doesn't exist.", values: echo };
    }
    console.error(`[admin] save ${key} failed`, error);
    return { status: "error", message: "Saving failed. Please try again.", values: echo };
  }

  updateTag(resource.tag);
  redirect(`${adminHref()}/${key}/${encodeURIComponent(savedId!)}?saved=1`);
}

export async function deleteResource(key: string, id: string) {
  await requireAdmin();
  const resource = getResource(key);
  if (!resource) return;
  const db = await getDb();
  await db.delete(resource.table).where(eq(resource.idColumn, parseId(resource, id)));
  updateTag(resource.tag);
  redirect(`${adminHref()}/${key}?deleted=1`);
}

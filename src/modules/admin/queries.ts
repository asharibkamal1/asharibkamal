import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import type { FieldSpec } from "./fields";
import { getResource, type Resource } from "./resources";

export async function listRows(resource: Resource) {
  const db = await getDb();
  // Posts: newest first. Everything else: by sort order.
  const order = resource.key === "posts" ? resource.orderBy.map((c) => desc(c)) : resource.orderBy.map((c) => asc(c));
  return (await db.select().from(resource.table).orderBy(...order)) as Record<string, unknown>[];
}

export async function getRow(resource: Resource, id: string) {
  const db = await getDb();
  const key = resource.idKind === "serial" ? Number(id) : id;
  if (resource.idKind === "serial" && !Number.isInteger(key)) return undefined;
  const [row] = await db.select().from(resource.table).where(eq(resource.idColumn, key));
  return row as Record<string, unknown> | undefined;
}

/** Fills `optionsFrom` selects with rows of the referenced resource. */
export async function resolveFields(resource: Resource): Promise<FieldSpec[]> {
  return Promise.all(
    resource.fields.map(async (f) => {
      if (!f.optionsFrom) return f;
      const source = getResource(f.optionsFrom);
      if (!source) return f;
      const rows = await listRows(source);
      return { ...f, options: rows.map((r) => ({ value: String(r.id), label: String(r.title ?? r.id) })) };
    }),
  );
}

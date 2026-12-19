import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Plus } from "lucide-react";
import { requireAdmin } from "@/modules/admin/auth";
import { listRows } from "@/modules/admin/queries";
import { getResource } from "@/modules/admin/resources";
import { buttonClass, PageHeader, Panel, Pill } from "@/modules/admin/ui";
import { adminHref } from "@/modules/admin/paths";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/admin/[resource]">) {
  return { title: getResource((await params).resource)?.title ?? "Not found" };
}

function Cell({ value }: { value: unknown }) {
  if (typeof value === "boolean") return value ? <Pill tone="green">yes</Pill> : <span className="text-muted">—</span>;
  if (Array.isArray(value)) return <>{value.join(", ")}</>;
  if (value === null || value === undefined || value === "") return <span className="text-muted">—</span>;
  return <>{String(value)}</>;
}

export default async function ResourceListPage({ params, searchParams }: PageProps<"/admin/[resource]">) {
  await requireAdmin();
  const resource = getResource((await params).resource);
  if (!resource) notFound();
  const { deleted } = await searchParams;
  const rows = await listRows(resource);
  const label = (name: string) => resource.fields.find((f) => f.name === name)?.label ?? name;

  return (
    <>
      <PageHeader
        title={resource.title}
        description={resource.description}
        actions={
          <Link href={`${adminHref()}/${resource.key}/new`} className={buttonClass.primary}>
            <Plus className="size-4" /> New {resource.singular}
          </Link>
        }
      />
      {deleted && (
        <p className="mb-4 flex items-center gap-2 text-sm text-emerald-500">
          <CheckCircle2 className="size-4" /> Deleted.
        </p>
      )}
      <Panel className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <tr>
              {resource.columns.map((c) => (
                <th key={c} className="px-4 py-3 font-medium">
                  {label(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && (
              <tr>
                <td colSpan={resource.columns.length} className="px-4 py-8 text-center text-muted">
                  Nothing here yet.
                </td>
              </tr>
            )}
            {rows.map((row) => (
              <tr key={String(row.id)} className="hover:bg-surface-2">
                {resource.columns.map((c, i) => (
                  <td key={c} className="max-w-md px-4 py-3 align-top">
                    {i === 0 ? (
                      <Link href={`${adminHref()}/${resource.key}/${encodeURIComponent(String(row.id))}`} className="line-clamp-2 font-medium hover:text-brand-2">
                        {String(row[c] ?? "(untitled)")}
                      </Link>
                    ) : (
                      <Cell value={row[c]} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
      <p className="mt-3 text-xs text-muted">{rows.length} total</p>
    </>
  );
}

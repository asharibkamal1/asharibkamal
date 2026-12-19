import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, ExternalLink, Eye, Trash2 } from "lucide-react";
import { requireAdmin } from "@/modules/admin/auth";
import { deleteResource, saveResource } from "@/modules/admin/content-actions";
import { toFormValue } from "@/modules/admin/fields";
import { SubmitButton } from "@/modules/admin/form-controls";
import { getRow, resolveFields } from "@/modules/admin/queries";
import { ResourceForm } from "@/modules/admin/resource-form";
import { getResource } from "@/modules/admin/resources";
import { buttonClass, PageHeader } from "@/modules/admin/ui";
import { adminHref } from "@/modules/admin/paths";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/admin/[resource]/[id]">) {
  const resource = getResource((await params).resource);
  return { title: resource ? `Edit ${resource.singular}` : "Not found" };
}

export default async function EditResourcePage({ params, searchParams }: PageProps<"/admin/[resource]/[id]">) {
  await requireAdmin();
  const { resource: key, id: rawId } = await params;
  const resource = getResource(key);
  if (!resource) notFound();
  const id = decodeURIComponent(rawId);
  const row = await getRow(resource, id);
  if (!row) notFound();
  const { saved } = await searchParams;

  const fields = await resolveFields(resource);
  const values = Object.fromEntries(fields.map((f) => [f.name, toFormValue(f, row[f.name])]));
  const title = String(row.title ?? row.name ?? row.company ?? row.question ?? id);
  const isDraft = row.draft === true;

  return (
    <>
      <Link href={`${adminHref()}/${resource.key}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" /> {resource.title}
      </Link>
      <PageHeader
        title={title}
        actions={
          <>
            {resource.key === "posts" && (
              <Link href={`${adminHref()}/preview/${id}`} target="_blank" className={buttonClass.outline}>
                <Eye className="size-4" /> Preview
              </Link>
            )}
            {resource.publicUrl && !isDraft && (
              <Link href={resource.publicUrl(row)} target="_blank" className={buttonClass.outline}>
                <ExternalLink className="size-4" /> View live
              </Link>
            )}
          </>
        }
      />
      {saved && (
        <p className="mb-4 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-500">
          <CheckCircle2 className="size-4" /> Saved — the site is updated.
        </p>
      )}
      <ResourceForm fields={fields} values={values} isNew={false} action={saveResource.bind(null, resource.key, id)} />
      <form action={deleteResource.bind(null, resource.key, id)} className="mt-10 border-t border-border pt-6">
        <SubmitButton variant="danger" confirm={`Delete this ${resource.singular} permanently? This can't be undone.`}>
          <Trash2 className="size-4" /> Delete {resource.singular}
        </SubmitButton>
      </form>
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/modules/admin/auth";
import { saveResource } from "@/modules/admin/content-actions";
import { toFormValue } from "@/modules/admin/fields";
import { resolveFields } from "@/modules/admin/queries";
import { ResourceForm } from "@/modules/admin/resource-form";
import { getResource } from "@/modules/admin/resources";
import { PageHeader } from "@/modules/admin/ui";
import { adminHref } from "@/modules/admin/paths";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/admin/[resource]/new">) {
  const resource = getResource((await params).resource);
  return { title: resource ? `New ${resource.singular}` : "Not found" };
}

export default async function NewResourcePage({ params }: PageProps<"/admin/[resource]/new">) {
  await requireAdmin();
  const resource = getResource((await params).resource);
  if (!resource) notFound();
  const fields = await resolveFields(resource);
  const values = Object.fromEntries(fields.map((f) => [f.name, toFormValue(f, undefined)]));

  return (
    <>
      <Link href={`${adminHref()}/${resource.key}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" /> {resource.title}
      </Link>
      <PageHeader title={`New ${resource.singular}`} />
      <ResourceForm fields={fields} values={values} isNew action={saveResource.bind(null, resource.key, null)} />
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireAdmin } from "@/modules/admin/auth";
import { getRow } from "@/modules/admin/queries";
import { getResource } from "@/modules/admin/resources";
import { Pill } from "@/modules/admin/ui";
import { PostBody } from "@/modules/blog";
import { adminHref } from "@/modules/admin/paths";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Preview" };

/** Renders a post (including drafts) exactly like the blog does, for the admin only. */
export default async function PreviewPage({ params }: PageProps<"/admin/preview/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const post = await getRow(getResource("posts")!, id);
  if (!post) notFound();
  return (
    <article>
      <Link href={`${adminHref()}/posts/${id}`} className="mb-6 inline-flex items-center gap-1 text-sm text-muted hover:text-foreground">
        <ArrowLeft className="size-4" /> Back to editor
      </Link>
      <div className="mb-2 flex gap-2">
        <Pill tone={post.draft ? "amber" : "green"}>{post.draft ? "Draft" : "Published"}</Pill>
      </div>
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{String(post.title)}</h1>
      <p className="mt-3 text-lg text-muted">{String(post.description)}</p>
      <div className="prose-brand prose prose-lg mt-10 max-w-3xl min-w-0 dark:prose-invert">
        <PostBody source={String(post.content)} />
      </div>
    </article>
  );
}

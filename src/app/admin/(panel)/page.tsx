import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/modules/admin/auth";
import { PageHeader, Panel, Pill } from "@/modules/admin/ui";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requireAdmin();
  const db = await getDb();
  const [posts, drafts, projects, products, newMessages, subscribers, recent] = await Promise.all([
    db.$count(schema.posts),
    db.$count(schema.posts, eq(schema.posts.draft, true)),
    db.$count(schema.projects),
    db.$count(schema.products),
    db.$count(schema.contactMessages, eq(schema.contactMessages.status, "new")),
    db.$count(schema.subscribers),
    db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt)).limit(5),
  ]);

  const stats = [
    { label: "New messages", value: newMessages, href: "/admin/inbox" },
    { label: "Newsletter signups (via site)", value: subscribers, href: "/admin/inbox?tab=subscribers" },
    { label: "Blog posts", value: `${posts - drafts} live · ${drafts} drafts`, href: "/admin/posts" },
    { label: "Projects / products", value: `${projects} / ${products}`, href: "/admin/projects" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Everything on asharibkamal.com, editable from here." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href}>
            <Panel className="h-full transition-colors hover:border-brand-2/50">
              <p className="text-xs text-muted">{s.label}</p>
              <p className="mt-1 text-xl font-bold">{s.value}</p>
            </Panel>
          </Link>
        ))}
      </div>
      <h2 className="mb-3 mt-10 font-semibold">Latest messages</h2>
      <Panel className="divide-y divide-border p-0">
        {recent.length === 0 && <p className="p-5 text-sm text-muted">No messages yet.</p>}
        {recent.map((m) => (
          <Link key={m.id} href={`/admin/inbox#m${m.id}`} className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-surface-2">
            <span className="min-w-0 truncate">
              <span className="font-medium">{m.name}</span> <span className="text-muted">— {m.projectType}</span>
            </span>
            <span className="flex shrink-0 items-center gap-2">
              {m.status === "new" && <Pill tone="brand">new</Pill>}
              <span className="text-xs text-muted">{m.createdAt.toISOString().slice(0, 10)}</span>
            </span>
          </Link>
        ))}
      </Panel>
    </>
  );
}

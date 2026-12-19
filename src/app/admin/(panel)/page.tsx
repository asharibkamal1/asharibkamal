import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { requireAdmin } from "@/modules/admin/auth";
import { PageHeader, Panel, Pill } from "@/modules/admin/ui";
import { adminHref } from "@/modules/admin/paths";
import { capUsage } from "@/modules/ops/caps";
import { readMaintenance } from "@/modules/settings/repo";
import { sql } from "drizzle-orm";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requireAdmin();
  const db = await getDb();
  const [posts, drafts, projects, products, newMessages, subscribers, recent, caps, errors24h, unsent, maintenance] = await Promise.all([
    db.$count(schema.posts),
    db.$count(schema.posts, eq(schema.posts.draft, true)),
    db.$count(schema.projects),
    db.$count(schema.products),
    db.$count(schema.contactMessages, eq(schema.contactMessages.status, "new")),
    db.$count(schema.subscribers),
    db.select().from(schema.contactMessages).orderBy(desc(schema.contactMessages.createdAt)).limit(5),
    capUsage(),
    db.$count(schema.errorLogs, sql`${schema.errorLogs.createdAt} > now() - interval '24 hours'`),
    db.$count(schema.subscribers, eq(schema.subscribers.kitOk, false)),
    readMaintenance(),
  ]);
  const warnings = [
    maintenance.mode !== "off" && { text: maintenance.mode === "closed" ? "The site is CLOSED to visitors (maintenance mode)." : "Read-only mode is on — forms are paused.", href: adminHref("/settings") },
    errors24h > 0 && { text: `${errors24h} server error${errors24h === 1 ? "" : "s"} in the last 24 hours.`, href: adminHref("/errors") },
    unsent > 0 && { text: `${unsent} newsletter signup${unsent === 1 ? "" : "s"} didn't reach Kit.`, href: adminHref("/inbox?tab=subscribers") },
    ...caps.filter((c) => c.used >= c.limit).map((c) => ({ text: `Daily cap reached today: ${c.label}.`, href: adminHref("/errors") })),
  ].filter(Boolean) as { text: string; href: string }[];

  const stats = [
    { label: "New messages", value: newMessages, href: adminHref("/inbox") },
    { label: "Newsletter signups (via site)", value: subscribers, href: adminHref("/inbox?tab=subscribers") },
    { label: "Blog posts", value: `${posts - drafts} live · ${drafts} drafts`, href: adminHref("/posts") },
    { label: "Projects / products", value: `${projects} / ${products}`, href: adminHref("/projects") },
  ];

  return (
    <>
      <PageHeader title="Dashboard" description="Everything on asharibkamal.com, editable from here." />
      {warnings.length > 0 && (
        <div className="mb-6 space-y-2">
          {warnings.map((w) => (
            <Link key={w.text} href={w.href} className="block rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-sm hover:bg-amber-500/15">
              ⚠ {w.text}
            </Link>
          ))}
        </div>
      )}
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
      <h2 className="mb-3 mt-10 font-semibold">Today&apos;s usage of paid services</h2>
      <Panel className="grid gap-4 sm:grid-cols-2">
        {caps.map((c) => (
          <div key={c.name}>
            <div className="flex justify-between text-sm">
              <span>{c.label}</span>
              <span className="text-muted">
                {c.used} / {c.limit}
              </span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
              <div className={`h-full ${c.used >= c.limit ? "bg-red-500" : "bg-gradient-brand"}`} style={{ width: `${Math.min(100, (c.used / c.limit) * 100)}%` }} />
            </div>
          </div>
        ))}
        <p className="text-xs text-muted sm:col-span-2">Caps reset at midnight UTC (5 am Pakistan time). Change them with DAILY_CAP_* in the server .env.</p>
      </Panel>
      <h2 className="mb-3 mt-10 font-semibold">Latest messages</h2>
      <Panel className="divide-y divide-border p-0">
        {recent.length === 0 && <p className="p-5 text-sm text-muted">No messages yet.</p>}
        {recent.map((m) => (
          <Link key={m.id} href={`${adminHref()}/inbox#m${m.id}`} className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-surface-2">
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

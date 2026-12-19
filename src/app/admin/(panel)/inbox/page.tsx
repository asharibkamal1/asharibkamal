import Link from "next/link";
import { desc, eq, ne } from "drizzle-orm";
import { Archive, Check, Mail, RotateCcw, Trash2 } from "lucide-react";
import { getDb, schema } from "@/db";
import { deleteMessage, deleteSubscriberRecord, retryKitSignups, setMessageStatus } from "@/modules/admin/admin-actions";
import { requireAdmin } from "@/modules/admin/auth";
import { SubmitButton } from "@/modules/admin/form-controls";
import { PageHeader, Panel, Pill } from "@/modules/admin/ui";
import { cn } from "@/shared/ui/primitives";
import { adminHref } from "@/modules/admin/paths";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Inbox" };

const tabs = [
  { id: "messages", label: "Messages" },
  { id: "archived", label: "Archived" },
  { id: "subscribers", label: "Newsletter signups" },
];

const fmt = (d: Date) => d.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" });

export default async function InboxPage({ searchParams }: PageProps<"/admin/inbox">) {
  await requireAdmin();
  const { tab: rawTab } = await searchParams;
  const tab = tabs.some((t) => t.id === rawTab) ? (rawTab as string) : "messages";
  const db = await getDb();

  return (
    <>
      <PageHeader
        title="Inbox"
        description="Everything sent through the contact form and newsletter forms. Messages are kept even if an email fails to send."
      />
      <div className="mb-6 flex gap-1 border-b border-border">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`${adminHref()}/inbox?tab=${t.id}`}
            className={cn("-mb-px border-b-2 px-3 py-2 text-sm", tab === t.id ? "border-brand-2 font-medium" : "border-transparent text-muted hover:text-foreground")}
          >
            {t.label}
          </Link>
        ))}
      </div>
      {tab === "subscribers" ? <Subscribers db={db} /> : <Messages db={db} archived={tab === "archived"} />}
    </>
  );
}

type Db = Awaited<ReturnType<typeof getDb>>;

async function Messages({ db, archived }: { db: Db; archived: boolean }) {
  const rows = await db
    .select()
    .from(schema.contactMessages)
    .where(archived ? eq(schema.contactMessages.status, "archived") : ne(schema.contactMessages.status, "archived"))
    .orderBy(desc(schema.contactMessages.createdAt))
    .limit(200);
  if (rows.length === 0) return <p className="text-sm text-muted">No messages here.</p>;
  return (
    <div className="space-y-4">
      {rows.map((m) => (
        <Panel key={m.id} id={`m${m.id}`} className={cn(m.status === "new" && "border-brand-2/50")}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-semibold">
                {m.name}{" "}
                <a href={`mailto:${m.email}`} className="text-sm font-normal text-brand-2 hover:underline">
                  {m.email}
                </a>
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {fmt(m.createdAt)} · {m.projectType}
                {m.budget ? ` · ${m.budget}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {m.status === "new" && <Pill tone="brand">new</Pill>}
              {!m.emailSent && <Pill tone="amber">email not delivered</Pill>}
            </div>
          </div>
          <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed">{m.message}</p>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-border pt-4">
            <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: your ${m.projectType} enquiry`)}`} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-surface-2">
              <Mail className="size-3.5" /> Reply
            </a>
            {m.status === "new" && (
              <form action={setMessageStatus.bind(null, m.id, "read")}>
                <SubmitButton small variant="outline">
                  <Check className="size-3.5" /> Mark read
                </SubmitButton>
              </form>
            )}
            {m.status !== "archived" ? (
              <form action={setMessageStatus.bind(null, m.id, "archived")}>
                <SubmitButton small variant="outline">
                  <Archive className="size-3.5" /> Archive
                </SubmitButton>
              </form>
            ) : (
              <form action={setMessageStatus.bind(null, m.id, "read")}>
                <SubmitButton small variant="outline">
                  <RotateCcw className="size-3.5" /> Move to inbox
                </SubmitButton>
              </form>
            )}
            <form action={deleteMessage.bind(null, m.id)} className="ml-auto">
              <SubmitButton small variant="danger" confirm="Delete this message permanently?">
                <Trash2 className="size-3.5" />
              </SubmitButton>
            </form>
          </div>
        </Panel>
      ))}
    </div>
  );
}

async function Subscribers({ db }: { db: Db }) {
  const rows = await db.select().from(schema.subscribers).orderBy(desc(schema.subscribers.createdAt)).limit(500);
  const notSent = await db.$count(schema.subscribers, eq(schema.subscribers.kitOk, false));
  return (
    <>
      <p className="mb-4 text-sm text-muted">
        Signups made on this site. Your full list (and confirmations, unsubscribes) lives in Kit — this is a backup log.
      </p>
      {notSent > 0 && (
        <Panel className="mb-4 flex flex-wrap items-center justify-between gap-3 border-amber-500/40">
          <p className="text-sm">
            <strong>{notSent}</strong> signup{notSent === 1 ? "" : "s"} didn&apos;t reach Kit (Kit was down, not configured, or the daily cap was hit).
          </p>
          <form action={retryKitSignups}>
            <SubmitButton small>Retry sending to Kit</SubmitButton>
          </form>
        </Panel>
      )}
      <Panel className="overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Email</th>
              <th className="px-4 py-3 font-medium">Form</th>
              <th className="px-4 py-3 font-medium">Sent to Kit</th>
              <th className="px-4 py-3 font-medium">Date</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  No signups yet.
                </td>
              </tr>
            )}
            {rows.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-2.5">{s.email}</td>
                <td className="px-4 py-2.5 text-muted">{s.source}</td>
                <td className="px-4 py-2.5">{s.kitOk ? <Pill tone="green">yes</Pill> : <Pill tone="amber">failed</Pill>}</td>
                <td className="px-4 py-2.5 text-muted">{fmt(s.createdAt)}</td>
                <td className="px-4 py-2.5 text-right">
                  <form action={deleteSubscriberRecord.bind(null, s.id)}>
                    <SubmitButton small variant="danger" confirm="Remove this entry from the log? (It stays in Kit.)">
                      <Trash2 className="size-3.5" />
                    </SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}

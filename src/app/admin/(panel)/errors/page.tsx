import { desc } from "drizzle-orm";
import { Trash2 } from "lucide-react";
import { getDb, schema } from "@/db";
import { clearErrorLog, removeSuppression } from "@/modules/admin/admin-actions";
import { requireAdmin } from "@/modules/admin/auth";
import { SubmitButton } from "@/modules/admin/form-controls";
import { PageHeader, Panel, Pill } from "@/modules/admin/ui";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Errors" };

export default async function ErrorsPage() {
  await requireAdmin();
  const db = await getDb();
  const [errors, suppressions] = await Promise.all([
    db.select().from(schema.errorLogs).orderBy(desc(schema.errorLogs.createdAt)).limit(200),
    db.select().from(schema.emailSuppressions).orderBy(desc(schema.emailSuppressions.createdAt)).limit(200),
  ]);

  return (
    <>
      <PageHeader title="Errors" description="Every server error, newest first (last 200). Visitors only ever see a friendly page with the reference code." />
      {errors.length > 0 && (
        <form action={clearErrorLog} className="mb-4">
          <SubmitButton variant="danger" small confirm="Delete all error entries?">
            <Trash2 className="size-4" /> Clear log
          </SubmitButton>
        </form>
      )}
      <div className="space-y-3">
        {errors.length === 0 && (
          <Panel>
            <p className="text-sm text-muted">No errors logged. 🎉</p>
          </Panel>
        )}
        {errors.map((e) => (
          <Panel key={e.id} className="p-4">
            <details>
              <summary className="cursor-pointer list-none">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span>{e.createdAt.toISOString().replace("T", " ").slice(0, 19)} UTC</span>
                  <Pill tone="amber">{e.source}</Pill>
                  {e.method && <Pill>{e.method}</Pill>}
                  {e.user && <Pill tone={e.user.startsWith("admin") ? "brand" : "muted"}>{e.user}</Pill>}
                  {e.digest && <span className="font-mono">ref {e.digest}</span>}
                </div>
                <p className="mt-1.5 break-words font-medium">{e.message}</p>
                {e.url && <p className="mt-0.5 break-all font-mono text-xs text-muted">{e.url}</p>}
              </summary>
              {e.ip && <p className="mt-3 text-xs text-muted">IP: {e.ip}</p>}
              {e.stack && <pre className="mt-3 max-h-96 overflow-auto rounded-lg bg-surface-2 p-3 text-xs leading-relaxed">{e.stack}</pre>}
            </details>
          </Panel>
        ))}
      </div>

      <h2 className="mb-1 mt-12 font-semibold">Blocked email addresses</h2>
      <p className="mb-4 text-sm text-muted">
        Addresses that bounced or marked an email as spam (reported by Resend). The site never emails them again. Remove one only if you know the address works now.
      </p>
      <Panel className="divide-y divide-border p-0">
        {suppressions.length === 0 && <p className="p-5 text-sm text-muted">None.</p>}
        {suppressions.map((s) => (
          <div key={s.email} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-sm">
            <span>
              <span className="font-medium">{s.email}</span> <span className="text-muted">— {s.reason}, {s.createdAt.toISOString().slice(0, 10)}</span>
            </span>
            <form action={removeSuppression}>
              <input type="hidden" name="email" value={s.email} />
              <SubmitButton variant="outline" small confirm={`Allow emails to ${s.email} again?`}>
                Unblock
              </SubmitButton>
            </form>
          </div>
        ))}
      </Panel>
    </>
  );
}

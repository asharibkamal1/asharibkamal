import { LogOut } from "lucide-react";
import { getDb, schema } from "@/db";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/modules/admin/auth";
import { signOutEverywhere } from "@/modules/admin/auth-actions";
import { AnnouncementForm } from "@/modules/admin/announcement-form";
import { SubmitButton } from "@/modules/admin/form-controls";
import { PageHeader, Panel } from "@/modules/admin/ui";
import { MaintenanceForm } from "@/modules/admin/maintenance-form";
import { readMaintenance, type Announcement } from "@/modules/settings/repo";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await requireAdmin();
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "announcement"));
  const announcement = (row?.value ?? { text: "", href: "", cta: "", enabled: false }) as Announcement;
  const sessions = await db.$count(schema.adminSessions, eq(schema.adminSessions.stage, "active"));
  const maintenance = await readMaintenance();

  return (
    <>
      <PageHeader title="Settings" />
      <Panel>
        <h2 className="font-semibold">Announcement bar</h2>
        <p className="mb-5 mt-1 text-sm text-muted">The one-line banner above the header on every page.</p>
        <AnnouncementForm value={announcement} />
      </Panel>
      <Panel className="mt-6">
        <h2 className="font-semibold">Maintenance mode</h2>
        <p className="mb-5 mt-1 text-sm text-muted">Close the site or pause its forms while you work on it. The admin always stays available.</p>
        <MaintenanceForm value={maintenance} />
      </Panel>
      <Panel className="mt-6">
        <h2 className="font-semibold">Security</h2>
        <p className="mt-1 text-sm text-muted">
          Signed in as <strong>{session.email}</strong>. Active sessions: {sessions}. Sessions last 30 days. If you lost a device,
          sign out everywhere — you can sign back in with a new email link and your authenticator code.
        </p>
        <form action={signOutEverywhere} className="mt-4">
          <SubmitButton variant="danger" confirm="Sign out of the admin on every device?">
            <LogOut className="size-4" /> Sign out everywhere
          </SubmitButton>
        </form>
      </Panel>
    </>
  );
}

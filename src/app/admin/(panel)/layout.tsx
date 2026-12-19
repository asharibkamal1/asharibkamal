import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/modules/admin/auth";
import { signOut } from "@/modules/admin/auth-actions";
import { AdminNav } from "@/modules/admin/admin-nav";
import { adminHref } from "@/modules/admin/paths";

// Admin pages are per-request (behind a login), so instant-navigation validation does not apply.
export const instant = false;

/** Signed-in admin shell. Every page and action below also re-checks the session itself. */
export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const session = await requireAdmin();
  return (
    <div className="flex min-h-screen flex-1 flex-col lg:flex-row">
      <aside className="border-b border-border bg-surface lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-2 px-4 py-4">
          <Link href={adminHref()} className="font-bold">
            <span className="text-gradient">AK</span> Admin
          </Link>
          <Link href="/" target="_blank" className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground">
            View site <ExternalLink className="size-3" />
          </Link>
        </div>
        <AdminNav base={adminHref()} />
        <div className="hidden border-t border-border px-4 py-4 text-xs text-muted lg:block">
          <p className="truncate" title={session.email}>
            {session.email}
          </p>
          <form action={signOut} className="mt-2">
            <button className="inline-flex items-center gap-1.5 hover:text-foreground">
              <LogOut className="size-3.5" /> Sign out
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 lg:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { getAnnouncement, getMaintenanceCached } from "@/modules/settings/repo";

/** Site-wide one-liner (edited in /admin/settings). Scrolls away; the header stays sticky. */
export async function AnnouncementBar() {
  const a = await getAnnouncement();
  if (!a || !a.enabled) return null;
  return (
    <div className="bg-gradient-brand text-white">
      <Link
        href={a.href}
        className="mx-auto flex max-w-6xl items-center justify-center gap-2 px-4 py-2 text-center text-xs font-medium sm:text-sm"
      >
        <Sparkles className="hidden size-4 shrink-0 sm:block" />
        <span>{a.text}</span>
        <span className="hidden items-center gap-1 font-semibold underline-offset-4 hover:underline sm:inline-flex">
          {a.cta} <ArrowRight className="size-3.5" />
        </span>
      </Link>
    </div>
  );
}

/** Shown on every page while read-only maintenance mode is on (switched in the admin Settings). */
export async function ReadOnlyBanner() {
  const m = await getMaintenanceCached();
  if (m.mode !== "readonly") return null;
  return (
    <div role="status" className="border-b border-amber-500/40 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium sm:text-sm">
      {m.message} Forms are paused for now.
    </div>
  );
}

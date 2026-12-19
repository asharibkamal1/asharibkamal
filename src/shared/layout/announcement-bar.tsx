import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";

/** Site-wide one-liner (configured in siteConfig.announcement). Scrolls away; the header stays sticky. */
export function AnnouncementBar() {
  const a = siteConfig.announcement;
  if (!a) return null;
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

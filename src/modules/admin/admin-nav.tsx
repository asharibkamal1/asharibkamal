"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Bug,
  Briefcase,
  FolderKanban,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  Map,
  MessageSquareQuote,
  Package,
  Route,
  Settings,
} from "lucide-react";
import { cn } from "@/shared/ui/primitives";

const links = [
  { href: "", label: "Dashboard", icon: LayoutDashboard },
  { href: "/inbox", label: "Inbox", icon: Inbox },
  { href: "/posts", label: "Blog posts", icon: BookOpen },
  { href: "/projects", label: "Projects", icon: FolderKanban },
  { href: "/experience", label: "Experience", icon: Briefcase },
  { href: "/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/products", label: "Products", icon: Package },
  { href: "/roadmap-stages", label: "Roadmap stages", icon: Map },
  { href: "/roadmap-items", label: "Roadmap topics", icon: Route },
  { href: "/quiz", label: "Quiz", icon: HelpCircle },
  { href: "/errors", label: "Errors", icon: Bug },
  { href: "/settings", label: "Settings", icon: Settings },
];

/** `base` is the secret admin path (from ADMIN_PATH), e.g. "/manage-k7q2x9". */
export function AdminNav({ base }: { base: string }) {
  // Works whether the browser shows the secret path or the internal /admin path.
  const sub = usePathname().replace(/^\/[^/]+/, "");
  return (
    <nav className="flex gap-1 overflow-x-auto px-2 pb-3 lg:flex-col lg:overflow-visible lg:pb-4">
      {links.map(({ href, label, icon: Icon }) => {
        const active = href === "" ? sub === "" : sub.startsWith(href);
        return (
          <Link
            key={href}
            href={base + href}
            className={cn(
              "inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-surface-2 hover:text-foreground",
              active && "bg-surface-2 font-medium text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

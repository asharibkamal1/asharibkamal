import Link from "next/link";
import { BookOpen, Briefcase, Gift, Mail } from "lucide-react";
import { SiteFooter } from "@/shared/layout/site-footer";
import { SiteHeader } from "@/shared/layout/site-header";
import { ButtonLink, Container } from "@/shared/ui/primitives";

const suggestions = [
  { href: "/blog", label: "Read the blog", icon: BookOpen },
  { href: "/free", label: "Free resources & tools", icon: Gift },
  { href: "/portfolio", label: "See my work", icon: Briefcase },
  { href: "/contact", label: "Get in touch", icon: Mail },
];

// Rendered for unknown URLs, outside the (site) layout, so it adds the header and footer itself.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Container className="flex flex-col items-center py-28 text-center">
          <p className="text-gradient text-7xl font-extrabold">404</p>
          <h1 className="mt-4 text-2xl font-bold">This page doesn&apos;t exist</h1>
          <p className="mt-2 max-w-md text-muted">It may have moved, or the link is wrong. Try one of these instead:</p>
          <div className="mt-8 grid w-full max-w-lg gap-3 sm:grid-cols-2">
            {suggestions.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left text-sm font-medium transition hover:border-brand-2/60"
              >
                <Icon className="size-4 text-brand-2" /> {label}
              </Link>
            ))}
          </div>
          <ButtonLink href="/" className="mt-8">
            Back to home
          </ButtonLink>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}

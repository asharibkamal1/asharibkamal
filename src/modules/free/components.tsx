import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight, BookOpen, Calculator, CircleHelp, Gift, Map, Shapes } from "lucide-react";
import { breadcrumbSchema, JsonLd } from "@/modules/seo";
import { NewsletterCta } from "@/modules/newsletter";
import { Container, Eyebrow } from "@/shared/ui/primitives";
import type { FreeItem } from "./catalog";

const icons: Record<string, typeof Map> = {
  "dotnet-roadmap-2026": Map,
  "side-income-starter-kit": Gift,
  "clean-architecture-guide": BookOpen,
  "dotnet-interview-quiz": CircleHelp,
  "architecture-pattern-picker": Shapes,
  "freelance-rate-calculator": Calculator,
};

export function FreeCard({ item }: { item: FreeItem }) {
  const Icon = icons[item.slug] ?? Gift;
  return (
    <Link
      href={item.href}
      className="group flex flex-col rounded-2xl border border-border bg-surface p-6 transition-all duration-200 hover:-translate-y-1 hover:border-brand-2/50 hover:shadow-xl hover:shadow-brand-2/10"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="bg-gradient-brand inline-flex size-11 items-center justify-center rounded-xl text-white">
          <Icon className="size-5" />
        </span>
        <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold text-muted">{item.kind}</span>
      </div>
      <h3 className="mt-5 text-lg font-bold">{item.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.description}</p>
      <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-2">
        Open <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

/** Shared shell for a single free tool/resource page: hero, content, explainer, newsletter. */
export function FreePageShell({
  eyebrow,
  title,
  intro,
  crumbs,
  children,
  explainer,
}: {
  eyebrow: string;
  title: ReactNode;
  intro: string;
  crumbs: Array<{ name: string; path: string }>;
  children: ReactNode;
  explainer?: ReactNode;
}) {
  return (
    <>
      <section className="hero-glow">
        <Container className="py-14 sm:py-16">
          <Eyebrow>{eyebrow}</Eyebrow>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{intro}</p>
        </Container>
      </section>
      <Container className="max-w-5xl">{children}</Container>
      {explainer && (
        <Container className="max-w-5xl pt-16">
          <div className="prose-brand prose max-w-3xl dark:prose-invert">{explainer}</div>
        </Container>
      )}
      <Container className="pt-16">
        <NewsletterCta source={`free:${crumbs.at(-1)?.path ?? "free"}`} />
      </Container>
      <JsonLd data={breadcrumbSchema(crumbs)} />
    </>
  );
}

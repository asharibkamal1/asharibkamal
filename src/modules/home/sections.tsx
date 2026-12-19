import Link from "next/link";
import { ArrowRight, Briefcase, Check, Gift, Mail, Package, X } from "lucide-react";
import { Container, SectionHeading, cn } from "@/shared/ui/primitives";

// The site's signature idea: the gap between code that runs in a tutorial and code that survives production.
const tutorial = [
  "Works on my machine",
  "All logic in one controller",
  "Secrets in appsettings.json",
  "No tests, no logs, no health checks",
  "Breaks with the first real users",
  "AI output pasted in unreviewed",
];
const production = [
  "Built to be deployed, monitored and changed",
  "Clear layers and boundaries",
  "Secrets in a vault, validation and rate limits",
  "Tests, structured logs and health checks",
  "Handles real data, real load and real failures",
  "AI-assisted, human-reviewed",
];

export function SignatureSection() {
  return (
    <Container className="pt-24" id="production-code">
      <SectionHeading
        eyebrow="The difference"
        title={
          <>
            Tutorial code vs. <span className="text-gradient">production code</span>
          </>
        }
        description="Most tutorials stop when the code runs. I teach what happens after — the habits that keep real systems alive for years, learned on national-scale tax platforms and my own SaaS."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted">Tutorial code</p>
          <ul className="mt-5 space-y-3">
            {tutorial.map((t) => (
              <li key={t} className="flex gap-3 text-muted">
                <X className="mt-0.5 size-5 shrink-0 text-red-500/80" />
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="relative rounded-2xl border border-brand-2/50 bg-surface p-6 shadow-xl shadow-brand-2/10 sm:p-8">
          <span className="bg-gradient-brand absolute -top-3 right-6 rounded-full px-3 py-1 text-xs font-semibold text-white">What I teach</span>
          <p className="text-gradient text-sm font-semibold uppercase tracking-wider">Production code</p>
          <ul className="mt-5 space-y-3">
            {production.map((t) => (
              <li key={t} className="flex gap-3">
                <Check className="mt-0.5 size-5 shrink-0 text-emerald-500" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Container>
  );
}

const help = [
  {
    icon: Mail,
    tag: "Free · weekly",
    title: "The newsletter",
    text: "One practical .NET, AI or freelancing tip every week, plus the Developer Side-Income Starter Kit.",
    href: "/newsletter",
    cta: "Join free",
    highlight: true,
  },
  {
    icon: Gift,
    tag: "Free",
    title: "Roadmap & tools",
    text: "The ASP.NET Core Roadmap 2026, an interview quiz, an architecture picker and a freelance rate calculator.",
    href: "/free",
    cta: "Explore free resources",
  },
  {
    icon: Package,
    tag: "Coming soon",
    title: "Templates & e-books",
    text: "A production-ready .NET Clean Architecture starter kit and a side-income playbook for developers.",
    href: "/products",
    cta: "See products",
  },
  {
    icon: Briefcase,
    tag: "Freelance",
    title: "Work with me",
    text: "ASP.NET Core APIs, SaaS MVPs, legacy .NET modernisation and ERP systems — built to production standards.",
    href: "/hire-me",
    cta: "Start a project",
  },
];

export function HelpCards() {
  return (
    <Container className="pb-24" id="how-i-can-help">
      <SectionHeading eyebrow="How I can help" title="Everything you need to grow as a developer" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {help.map(({ icon: Icon, tag, title, text, href, cta, highlight }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "group flex flex-col rounded-2xl border bg-surface p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-2/10",
              highlight ? "border-brand-2/60" : "border-border hover:border-brand-2/50",
            )}
          >
            <div className="flex items-center justify-between">
              <span className="bg-gradient-brand inline-flex size-11 items-center justify-center rounded-xl text-white">
                <Icon className="size-5" />
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">{tag}</span>
            </div>
            <h3 className="mt-5 text-lg font-bold">{title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{text}</p>
            <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-2">
              {cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        ))}
      </div>
    </Container>
  );
}

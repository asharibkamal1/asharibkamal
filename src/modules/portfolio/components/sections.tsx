import { Building2, Quote, RefreshCw, Rocket, Server } from "lucide-react";
import { Badge, Card, Container, SectionHeading, cn } from "@/shared/ui/primitives";
import { services, skillGroups, stats } from "../data";
import { getExperience, getTestimonials } from "../repo";
import type { Service } from "../types";

export function StatsRow() {
  return (
    <Container>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-surface p-6">
            <dt className="text-sm text-muted">{s.label}</dt>
            <dd className="text-gradient mt-1 text-3xl font-extrabold">{s.value}</dd>
          </div>
        ))}
      </dl>
    </Container>
  );
}

export function SkillsSection() {
  return (
    <Container className="py-20">
      <SectionHeading
        eyebrow="Skills"
        title="The stack I use to ship"
        description="Enterprise .NET at the core, with the architecture, data and DevOps skills to take systems to production."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((g) => (
          <Card key={g.title}>
            <h3 className="font-semibold">{g.title}</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {g.skills.map((s) => (
                <Badge key={s}>{s}</Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </Container>
  );
}

export async function ExperienceTimeline() {
  const experience = await getExperience();
  return (
    <Container className="py-20">
      <SectionHeading eyebrow="Experience" title="Where I've built" description="From intern to leading enterprise delivery on national-scale systems." />
      <ol className="relative space-y-8 border-l border-border pl-8">
        {experience.map((e) => (
          <li key={e.company} className="relative">
            <span
              className={cn(
                "absolute -left-[37px] top-1.5 size-3 rounded-full ring-4 ring-background",
                e.current ? "bg-gradient-brand" : "bg-border",
              )}
              aria-hidden="true"
            />
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold">
                {e.role} <span className="text-muted">· {e.company}</span>
              </h3>
              <span className="text-sm text-muted">{e.period}</span>
            </div>
            <p className="mt-2 max-w-3xl leading-relaxed text-muted">{e.summary}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {e.tech.map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </Container>
  );
}

const serviceIcons: Record<Service["icon"], typeof Server> = {
  server: Server,
  rocket: Rocket,
  refresh: RefreshCw,
  building: Building2,
};

export function ServicesGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {services.map((s) => {
        const Icon = serviceIcons[s.icon];
        return (
          <Card key={s.title} className="hover:border-brand-2/50">
            <span className="bg-gradient-brand inline-flex size-10 items-center justify-center rounded-xl text-white">
              <Icon className="size-5" />
            </span>
            <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{s.description}</p>
          </Card>
        );
      })}
    </div>
  );
}

export async function TestimonialsSection() {
  const testimonials = await getTestimonials();
  if (testimonials.length === 0) return null;
  return (
    <Container className="py-20">
      <SectionHeading eyebrow="Testimonials" title="What people I've worked with say" />
      <div className="grid gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <Card key={t.name}>
            <Quote className="size-6 text-brand-2" />
            <blockquote className="mt-3 leading-relaxed">{t.quote}</blockquote>
            <p className="mt-4 text-sm font-semibold">
              {t.linkedin ? (
                <a href={t.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {t.name}
                </a>
              ) : (
                t.name
              )}
            </p>
            <p className="text-xs text-muted">{t.title}</p>
          </Card>
        ))}
      </div>
    </Container>
  );
}

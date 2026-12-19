import { cacheLife, cacheTag } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { Experience, Project, Testimonial } from "./types";

/** Cache tag for projects, experience and testimonials; admin saves call updateTag(PORTFOLIO_TAG). */
export const PORTFOLIO_TAG = "portfolio";

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  cacheLife("days");
  const db = await getDb();
  const rows = await db.select().from(schema.projects).orderBy(asc(schema.projects.sortOrder), asc(schema.projects.id));
  return rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    kind: r.kind,
    status: r.status,
    tagline: r.tagline,
    description: r.description,
    role: r.role,
    tags: r.tags,
    link: r.link ?? undefined,
    accent: r.accent,
    highlights: r.highlights,
    problem: r.problem ?? undefined,
  }));
}

export async function getProject(slug: string) {
  return (await getProjects()).find((p) => p.slug === slug);
}

export async function getExperience(): Promise<Experience[]> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  cacheLife("days");
  const db = await getDb();
  const rows = await db.select().from(schema.experience).orderBy(asc(schema.experience.sortOrder), asc(schema.experience.id));
  return rows.map((r) => ({ company: r.company, role: r.role, period: r.period, summary: r.summary, tech: r.tech, current: r.current }));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  cacheLife("days");
  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.testimonials)
    .where(eq(schema.testimonials.published, true))
    .orderBy(asc(schema.testimonials.sortOrder), asc(schema.testimonials.id));
  return rows.map((r) => ({ quote: r.quote, name: r.name, title: r.title, linkedin: r.linkedin ?? undefined }));
}

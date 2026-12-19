// ASP.NET Core Developer Roadmap — stored in the database (roadmap_stages / roadmap_items), edited in /admin/roadmap.
import { cacheLife, cacheTag } from "next/cache";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";

/** Cache tag for roadmap and quiz content; admin saves call updateTag(FREE_TAG). */
export const FREE_TAG = "free";

export type RoadmapItem = { id: string; title: string; why: string; link?: { label: string; href: string } };
export type RoadmapStage = { id: string; level: "Beginner" | "Intermediate" | "Advanced"; title: string; summary: string; items: RoadmapItem[] };

export async function getRoadmap(): Promise<RoadmapStage[]> {
  "use cache";
  cacheTag(FREE_TAG);
  cacheLife("days");
  const db = await getDb();
  const [stages, items] = await Promise.all([
    db.select().from(schema.roadmapStages).orderBy(asc(schema.roadmapStages.sortOrder)),
    db.select().from(schema.roadmapItems).orderBy(asc(schema.roadmapItems.sortOrder)),
  ]);
  return stages.map((s) => ({
    id: s.id,
    level: s.level,
    title: s.title,
    summary: s.summary,
    items: items
      .filter((i) => i.stageId === s.id)
      .map((i) => ({
        id: i.id,
        title: i.title,
        why: i.why,
        link: i.linkHref ? { label: i.linkLabel || "Read more", href: i.linkHref } : undefined,
      })),
  }));
}

export const countRoadmapItems = (stages: RoadmapStage[]) => stages.reduce((n, s) => n + s.items.length, 0);

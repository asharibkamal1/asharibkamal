import { cacheLife, cacheTag } from "next/cache";
import { asc, desc } from "drizzle-orm";
import GithubSlugger from "github-slugger";
import { getDb, schema } from "@/db";
import type { CategorySlug } from "./categories";

// Drafts are visible in local development only.
const SHOW_DRAFTS = process.env.NODE_ENV !== "production";

/** Cache tag for everything derived from posts; admin saves call updateTag(POSTS_TAG). */
export const POSTS_TAG = "posts";

export type TocItem = { id: string; text: string; level: 2 | 3 };

export type Post = {
  id: number;
  slug: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD
  updated?: string;
  category: CategorySlug;
  tags: string[];
  featured: boolean;
  draft: boolean;
  content: string;
  readingMinutes: number;
  toc: TocItem[];
};

function readingMinutes(content: string) {
  const words = content.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** Build the table of contents from ## and ### headings, using the same slugs as rehype-slug. */
function extractToc(content: string): TocItem[] {
  const slugger = new GithubSlugger();
  const withoutCode = content.replace(/```[\s\S]*?```/g, "");
  const items: TocItem[] = [];
  for (const match of withoutCode.matchAll(/^(#{2,3})\s+(.+?)\s*#*$/gm)) {
    const text = match[2].replace(/[`*_]/g, "").replace(/\[(.+?)\]\(.+?\)/g, "$1");
    items.push({ id: slugger.slug(text), text, level: match[1].length as 2 | 3 });
  }
  return items;
}

/** All visible posts, newest first. Cached until an admin edit invalidates the "posts" tag. */
export async function getAllPosts(): Promise<Post[]> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("days");

  const db = await getDb();
  const rows = await db
    .select()
    .from(schema.posts)
    .orderBy(desc(schema.posts.publishedOn), asc(schema.posts.id));

  return rows
    .filter((r) => SHOW_DRAFTS || !r.draft)
    .map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      description: r.description,
      date: r.publishedOn,
      updated: r.updatedOn ?? undefined,
      category: r.category as CategorySlug,
      tags: r.tags,
      featured: r.featured,
      draft: r.draft,
      content: r.content,
      readingMinutes: readingMinutes(r.content),
      toc: extractToc(r.content),
    }));
}

export async function getPost(slug: string) {
  return (await getAllPosts()).find((p) => p.slug === slug);
}

export async function getPostsByCategory(category: string) {
  return (await getAllPosts()).filter((p) => p.category === category);
}

/** Same category first, then shared tags. */
export async function getRelatedPosts(post: Post, limit = 3) {
  return (await getAllPosts())
    .filter((p) => p.slug !== post.slug)
    .map((p) => ({
      post: p,
      score: (p.category === post.category ? 2 : 0) + p.tags.filter((t) => post.tags.includes(t)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.post);
}

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * Params for /blog/[slug]. Cache Components requires at least one entry, so while every
 * post is still a draft we prerender a single placeholder that resolves to a 404.
 */
export async function postStaticParams() {
  const posts = await getAllPosts();
  return posts.length > 0 ? posts.map((p) => ({ slug: p.slug })) : [{ slug: "coming-soon" }];
}

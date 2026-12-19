import "server-only";
import type { PgColumn, PgTable } from "drizzle-orm/pg-core";
import { schema } from "@/db";
import { categories } from "@/modules/blog/categories";
import { POSTS_TAG } from "@/modules/blog/posts";
import { FREE_TAG } from "@/modules/free/roadmap";
import { PORTFOLIO_TAG } from "@/modules/portfolio/repo";
import { PRODUCTS_TAG } from "@/modules/products/data";
import type { FieldSpec } from "./fields";

// Every editable content type, described once. The admin's list, edit, save and delete screens are
// generated from these definitions (see app/admin/(panel)/[resource]).

export type Resource = {
  key: string;
  title: string;
  singular: string;
  description: string;
  table: PgTable;
  /** "serial": numeric id assigned by the database. "text": a slug-like id typed on create, fixed after. */
  idKind: "serial" | "text";
  idColumn: PgColumn;
  orderBy: PgColumn[];
  /** Cache tag refreshed after every change, so the public pages update immediately. */
  tag: string;
  fields: FieldSpec[];
  /** Columns shown in the list (field names). The first is the link to the editor. */
  columns: string[];
  /** Public URL for a row, shown as a "View" link. */
  publicUrl?: (row: Record<string, unknown>) => string;
};

const sortField: FieldSpec = {
  name: "sortOrder",
  label: "Sort order",
  type: "number",
  hint: "Lower numbers appear first.",
  defaultValue: 0,
};
const slugHint = "Lowercase words joined by dashes, e.g. clean-architecture-guide. It's the page URL — avoid changing it after publishing.";
const accentHint = "Tailwind gradient classes for the card, e.g. from-blue-500 to-violet-500.";

export const resources: Resource[] = [
  {
    key: "posts",
    title: "Blog posts",
    singular: "post",
    description: "Articles on /blog. Drafts are hidden from the public site.",
    table: schema.posts,
    idKind: "serial",
    idColumn: schema.posts.id,
    orderBy: [schema.posts.publishedOn],
    tag: POSTS_TAG,
    columns: ["title", "category", "publishedOn", "draft", "featured"],
    publicUrl: (r) => `/blog/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true, span: 2 },
      { name: "slug", label: "Slug", type: "slug", required: true, hint: slugHint },
      { name: "category", label: "Category", type: "select", required: true, options: categories.map((c) => ({ value: c.slug, label: c.name })) },
      { name: "description", label: "Description", type: "textarea", required: true, rows: 2, span: 2, hint: "Shown in search results and cards. Aim for 140–160 characters." },
      { name: "tags", label: "Tags", type: "list", hint: "Comma-separated, e.g. ASP.NET Core, Architecture" },
      { name: "publishedOn", label: "Published on", type: "date", required: true, defaultValue: "today" },
      { name: "updatedOn", label: "Updated on", type: "date", hint: "Optional. Set when you meaningfully update an article." },
      { name: "draft", label: "Draft (hidden from the site)", type: "checkbox", defaultValue: true },
      { name: "featured", label: "Featured", type: "checkbox" },
      { name: "content", label: "Content (Markdown / MDX)", type: "markdown", rows: 28, span: 2, hint: "Use ## for sections (they build the table of contents). Code blocks: ```csharp … ```. Save, then use Preview." },
    ],
  },
  {
    key: "projects",
    title: "Projects",
    singular: "project",
    description: "Portfolio cards and case-study pages on /portfolio.",
    table: schema.projects,
    idKind: "serial",
    idColumn: schema.projects.id,
    orderBy: [schema.projects.sortOrder],
    tag: PORTFOLIO_TAG,
    columns: ["title", "kind", "status", "sortOrder"],
    publicUrl: (r) => `/portfolio/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "slug", required: true, hint: slugHint },
      { name: "kind", label: "Kind", type: "select", required: true, options: [{ value: "product", label: "My product" }, { value: "case-study", label: "Enterprise work (case study)" }] },
      { name: "status", label: "Status label", type: "text", required: true, hint: "e.g. Live, In development, Production" },
      { name: "tagline", label: "Tagline", type: "text", required: true, span: 2 },
      { name: "description", label: "Description", type: "textarea", required: true, rows: 4, span: 2 },
      { name: "role", label: "My role", type: "text", required: true },
      { name: "link", label: "Live link", type: "url" },
      { name: "tags", label: "Tech tags", type: "list", span: 2 },
      { name: "problem", label: "The problem", type: "textarea", rows: 3, span: 2 },
      { name: "highlights", label: "Highlights", type: "lines", rows: 5, span: 2, hint: "One per line." },
      { name: "accent", label: "Accent gradient", type: "text", defaultValue: "from-blue-500 to-violet-500", hint: accentHint },
      sortField,
    ],
  },
  {
    key: "experience",
    title: "Experience",
    singular: "role",
    description: "The work timeline on /about and the home page.",
    table: schema.experience,
    idKind: "serial",
    idColumn: schema.experience.id,
    orderBy: [schema.experience.sortOrder],
    tag: PORTFOLIO_TAG,
    columns: ["company", "role", "period", "sortOrder"],
    fields: [
      { name: "company", label: "Company", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "period", label: "Period", type: "text", required: true, hint: "e.g. 2023 — Present" },
      { name: "current", label: "Current role", type: "checkbox" },
      { name: "summary", label: "Summary", type: "textarea", required: true, rows: 4, span: 2, hint: "No internal or confidential details." },
      { name: "tech", label: "Tech", type: "list", span: 2 },
      sortField,
    ],
  },
  {
    key: "testimonials",
    title: "Testimonials",
    singular: "testimonial",
    description: "Real quotes only (e.g. copied from LinkedIn recommendations). The section stays hidden while there are none.",
    table: schema.testimonials,
    idKind: "serial",
    idColumn: schema.testimonials.id,
    orderBy: [schema.testimonials.sortOrder],
    tag: PORTFOLIO_TAG,
    columns: ["name", "title", "published", "sortOrder"],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "title", label: "Title / company", type: "text", required: true },
      { name: "quote", label: "Quote", type: "textarea", required: true, rows: 5, span: 2 },
      { name: "linkedin", label: "LinkedIn URL", type: "url" },
      { name: "published", label: "Published", type: "checkbox", defaultValue: true },
      sortField,
    ],
  },
  {
    key: "products",
    title: "Products",
    singular: "product",
    description: "Digital products on /products. Paste the Lemon Squeezy checkout link and set status to Available to start selling.",
    table: schema.products,
    idKind: "serial",
    idColumn: schema.products.id,
    orderBy: [schema.products.sortOrder],
    tag: PRODUCTS_TAG,
    columns: ["title", "kind", "status", "price"],
    publicUrl: (r) => `/products/${r.slug}`,
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "slug", required: true, hint: slugHint },
      { name: "kind", label: "Kind", type: "select", required: true, options: ["E-book", "Template", "Course", "Toolkit"].map((v) => ({ value: v, label: v })) },
      { name: "status", label: "Status", type: "select", required: true, options: [{ value: "coming-soon", label: "Coming soon (waitlist)" }, { value: "available", label: "Available (buy button)" }] },
      { name: "price", label: "Price (USD)", type: "number", required: true },
      { name: "checkoutUrl", label: "Checkout URL", type: "url", hint: "Lemon Squeezy checkout link." },
      { name: "tagline", label: "Tagline", type: "text", required: true, span: 2 },
      { name: "description", label: "Description", type: "textarea", required: true, rows: 4, span: 2 },
      { name: "includes", label: "What's included", type: "lines", rows: 5, hint: "One per line." },
      { name: "forWho", label: "Who it's for", type: "lines", rows: 5, hint: "One per line." },
      { name: "faqs", label: "FAQs", type: "faqs", rows: 6, span: 2, hint: "One per line: Question :: Answer" },
      { name: "accent", label: "Accent gradient", type: "text", defaultValue: "from-blue-500 to-violet-600", hint: accentHint },
      sortField,
    ],
  },
  {
    key: "roadmap-stages",
    title: "Roadmap stages",
    singular: "stage",
    description: "Sections of the interactive ASP.NET Core roadmap (/free/dotnet-roadmap-2026).",
    table: schema.roadmapStages,
    idKind: "text",
    idColumn: schema.roadmapStages.id,
    orderBy: [schema.roadmapStages.sortOrder],
    tag: FREE_TAG,
    columns: ["title", "level", "id", "sortOrder"],
    fields: [
      { name: "id", label: "ID", type: "slug", required: true, idField: true, hint: "Short and permanent, e.g. web-apis." },
      { name: "level", label: "Level", type: "select", required: true, options: ["Beginner", "Intermediate", "Advanced"].map((v) => ({ value: v, label: v })) },
      { name: "title", label: "Title", type: "text", required: true, span: 2 },
      { name: "summary", label: "Summary", type: "textarea", required: true, rows: 2, span: 2 },
      sortField,
    ],
  },
  {
    key: "roadmap-items",
    title: "Roadmap topics",
    singular: "topic",
    description: "Checklist topics inside each roadmap stage.",
    table: schema.roadmapItems,
    idKind: "text",
    idColumn: schema.roadmapItems.id,
    orderBy: [schema.roadmapItems.stageId, schema.roadmapItems.sortOrder],
    tag: FREE_TAG,
    columns: ["title", "stageId", "id", "sortOrder"],
    fields: [
      { name: "id", label: "ID", type: "slug", required: true, idField: true, hint: "Permanent — visitors' saved progress uses it." },
      { name: "stageId", label: "Stage", type: "select", required: true, optionsFrom: "roadmap-stages" },
      { name: "title", label: "Title", type: "text", required: true, span: 2 },
      { name: "why", label: "Why it matters", type: "textarea", required: true, rows: 3, span: 2 },
      { name: "linkLabel", label: "Link label", type: "text", hint: "e.g. Microsoft Learn" },
      { name: "linkHref", label: "Link URL", type: "url" },
      sortField,
    ],
  },
  {
    key: "quiz",
    title: "Quiz questions",
    singular: "question",
    description: "Questions in the .NET interview quiz (/tools/dotnet-interview-quiz). Options are shuffled for visitors.",
    table: schema.quizQuestions,
    idKind: "text",
    idColumn: schema.quizQuestions.id,
    orderBy: [schema.quizQuestions.sortOrder],
    tag: FREE_TAG,
    columns: ["question", "topic", "published", "sortOrder"],
    fields: [
      { name: "id", label: "ID", type: "slug", required: true, idField: true, hint: "e.g. async-void" },
      { name: "topic", label: "Topic", type: "text", required: true, hint: "e.g. C#, ASP.NET Core, EF Core" },
      { name: "question", label: "Question", type: "textarea", required: true, rows: 2, span: 2 },
      { name: "options", label: "Options", type: "lines", required: true, rows: 4, span: 2, hint: "One per line (2–6)." },
      { name: "answer", label: "Correct option number", type: "answer", required: true, hint: "1 = the first line above." },
      { name: "published", label: "Published", type: "checkbox", defaultValue: true },
      { name: "explanation", label: "Explanation", type: "textarea", required: true, rows: 3, span: 2 },
      sortField,
    ],
  },
];

export function getResource(key: string) {
  return resources.find((r) => r.key === key);
}

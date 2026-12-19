// Applies SQL migrations, then seeds an EMPTY database from db/seed.json (never overwrites existing content).
// Needs DATABASE_URL (locally: start "npm run db:dev" first; .env.local is loaded automatically).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try { process.loadEnvFile(path.join(root, ".env.local")); } catch {}
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const migrationsFolder = path.join(root, "db", "migrations");

const { default: pg } = await import("pg");
const { drizzle } = await import("drizzle-orm/node-postgres");
const { migrate } = await import("drizzle-orm/node-postgres/migrator");
const pool = new pg.Pool({ connectionString: url, max: 2 });
const db = drizzle(pool);
await migrate(db, { migrationsFolder });
const close = () => pool.end();
console.log("migrations applied");

// --- Seed (only when there is no content yet) ---
const { sql } = await import("drizzle-orm");
const count = await db.execute(sql`select count(*)::int as n from posts`);
const existing = (count.rows ?? count)[0]?.n ?? 0;

if (existing > 0) {
  console.log(`seed skipped: database already has ${existing} posts`);
} else {
  const seed = JSON.parse(fs.readFileSync(path.join(root, "db", "seed.json"), "utf8"));
  // Insert in dependency order with parameterised SQL so the script needs no TypeScript schema.
  const tables = {
    posts: { table: "posts", cols: { slug: "slug", title: "title", description: "description", content: "content", category: "category", tags: "tags", featured: "featured", draft: "draft", publishedOn: "published_on", updatedOn: "updated_on" } },
    projects: { table: "projects", cols: { slug: "slug", title: "title", kind: "kind", status: "status", tagline: "tagline", description: "description", role: "role", tags: "tags", link: "link", accent: "accent", highlights: "highlights", problem: "problem", sortOrder: "sort_order" } },
    experience: { table: "experience", cols: { company: "company", role: "role", period: "period", summary: "summary", tech: "tech", current: "current", sortOrder: "sort_order" } },
    testimonials: { table: "testimonials", cols: { quote: "quote", name: "name", title: "title", linkedin: "linkedin", sortOrder: "sort_order" } },
    products: { table: "products", cols: { slug: "slug", title: "title", kind: "kind", status: "status", price: "price", tagline: "tagline", description: "description", includes: "includes", forWho: "for_who", checkoutUrl: "checkout_url", accent: "accent", faqs: "faqs", sortOrder: "sort_order" } },
    roadmapStages: { table: "roadmap_stages", cols: { id: "id", level: "level", title: "title", summary: "summary", sortOrder: "sort_order" } },
    roadmapItems: { table: "roadmap_items", cols: { id: "id", stageId: "stage_id", title: "title", why: "why", linkLabel: "link_label", linkHref: "link_href", sortOrder: "sort_order" } },
    quizQuestions: { table: "quiz_questions", cols: { id: "id", topic: "topic", question: "question", options: "options", answer: "answer", explanation: "explanation", published: "published", sortOrder: "sort_order" } },
    settings: { table: "settings", cols: { key: "key", value: "value" } },
  };
  for (const [key, { table, cols }] of Object.entries(tables)) {
    for (const row of seed[key] ?? []) {
      const entries = Object.entries(cols);
      const values = entries.map(([prop]) => {
        const v = row[prop];
        if (prop === "faqs" || prop === "value") return sql`${JSON.stringify(v ?? (prop === "faqs" ? [] : {}))}::jsonb`;
        if (Array.isArray(v)) return sql`${sql.param(v)}::text[]`;
        return sql`${v ?? null}`;
      });
      await db.execute(
        sql`insert into ${sql.identifier(table)} (${sql.join(entries.map(([, c]) => sql.identifier(c)), sql`, `)}) values (${sql.join(values, sql`, `)})`,
      );
    }
    console.log(`seeded ${table}: ${(seed[key] ?? []).length}`);
  }
}
await close();

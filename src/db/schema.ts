// Database schema (PostgreSQL, via Drizzle ORM). Generate migrations with: npm run db:generate
import { bigint, boolean, date, index, integer, jsonb, pgTable, primaryKey, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

// ---------- Content ----------

export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description").notNull(),
    /** MDX body. */
    content: text("content").notNull().default(""),
    category: text("category").notNull(),
    tags: text("tags").array().notNull().default([]),
    featured: boolean("featured").notNull().default(false),
    draft: boolean("draft").notNull().default(true),
    publishedOn: date("published_on").notNull(),
    updatedOn: date("updated_on"),
    ...timestamps,
  },
  (t) => [uniqueIndex("posts_slug_idx").on(t.slug)],
);

export const projects = pgTable(
  "projects",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    kind: text("kind").notNull().$type<"product" | "case-study">(),
    status: text("status").notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    role: text("role").notNull(),
    tags: text("tags").array().notNull().default([]),
    link: text("link"),
    accent: text("accent").notNull().default("from-blue-500 to-violet-500"),
    highlights: text("highlights").array().notNull().default([]),
    problem: text("problem"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("projects_slug_idx").on(t.slug)],
);

export const experience = pgTable("experience", {
  id: serial("id").primaryKey(),
  company: text("company").notNull(),
  role: text("role").notNull(),
  period: text("period").notNull(),
  summary: text("summary").notNull(),
  tech: text("tech").array().notNull().default([]),
  current: boolean("current").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const testimonials = pgTable("testimonials", {
  id: serial("id").primaryKey(),
  quote: text("quote").notNull(),
  name: text("name").notNull(),
  title: text("title").notNull(),
  linkedin: text("linkedin"),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export type Faq = { q: string; a: string };

export const products = pgTable(
  "products",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    kind: text("kind").notNull().$type<"E-book" | "Template" | "Course" | "Toolkit">(),
    status: text("status").notNull().$type<"available" | "coming-soon">(),
    price: integer("price").notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    includes: text("includes").array().notNull().default([]),
    forWho: text("for_who").array().notNull().default([]),
    checkoutUrl: text("checkout_url"),
    accent: text("accent").notNull().default("from-blue-500 to-violet-600"),
    faqs: jsonb("faqs").$type<Faq[]>().notNull().default([]),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("products_slug_idx").on(t.slug)],
);

export const roadmapStages = pgTable("roadmap_stages", {
  id: text("id").primaryKey(),
  level: text("level").notNull().$type<"Beginner" | "Intermediate" | "Advanced">(),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const roadmapItems = pgTable(
  "roadmap_items",
  {
    /** Stable id — visitors' saved progress refers to it, so don't change it once published. */
    id: text("id").primaryKey(),
    stageId: text("stage_id")
      .notNull()
      .references(() => roadmapStages.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    why: text("why").notNull(),
    linkLabel: text("link_label"),
    linkHref: text("link_href"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [index("roadmap_items_stage_idx").on(t.stageId)],
);

export const quizQuestions = pgTable("quiz_questions", {
  id: text("id").primaryKey(),
  topic: text("topic").notNull(),
  question: text("question").notNull(),
  options: text("options").array().notNull(),
  /** Index into `options` of the correct answer. */
  answer: integer("answer").notNull(),
  explanation: text("explanation").notNull(),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

/** Small site-wide settings (e.g. the announcement bar), stored as JSON by key. */
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Inbox ----------

export const contactMessages = pgTable(
  "contact_messages",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    projectType: text("project_type").notNull(),
    budget: text("budget"),
    message: text("message").notNull(),
    emailSent: boolean("email_sent").notNull().default(false),
    status: text("status").notNull().default("new").$type<"new" | "read" | "archived">(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("contact_messages_created_idx").on(t.createdAt)],
);

export const subscribers = pgTable(
  "subscribers",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    source: text("source").notNull(),
    /** Whether Kit accepted the signup. */
    kitOk: boolean("kit_ok").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("subscribers_email_idx").on(t.email)],
);

// ---------- Admin auth (magic links) ----------

export const loginTokens = pgTable("login_tokens", {
  /** SHA-256 of the token sent by email — the raw token is never stored. */
  tokenHash: text("token_hash").primaryKey(),
  email: text("email").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  /** SHA-256 of the session cookie value. */
  idHash: text("id_hash").primaryKey(),
  email: text("email").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  userAgent: text("user_agent"),
  /** "mfa": email link used, waiting for the two-factor code (short expiry). "active": fully signed in. */
  stage: text("stage").notNull().default("active").$type<"mfa" | "active">(),
  /** Wrong two-factor codes entered in this session; the session is destroyed after 5. */
  failedAttempts: integer("failed_attempts").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Two-factor (authenticator app) settings for the admin. */
export const adminMfa = pgTable("admin_mfa", {
  email: text("email").primaryKey(),
  /** TOTP secret, encrypted with ADMIN_ENCRYPTION_KEY (AES-256-GCM). */
  secretEnc: text("secret_enc").notNull(),
  enabled: boolean("enabled").notNull().default(false),
  /** SHA-256 hashes of unused one-time recovery codes. */
  recoveryHashes: text("recovery_hashes").array().notNull().default([]),
  /** Last accepted 30-second time step — stops the same code being used twice. */
  lastUsedStep: bigint("last_used_step", { mode: "number" }).notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------- Operations ----------

/** Fixed-window counters for rate limits, daily spending caps and alert throttling. */
export const rateCounters = pgTable(
  "rate_counters",
  {
    key: text("key").notNull(),
    windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.key, t.windowStart] })],
);

/** Every server error, readable in the admin. */
export const errorLogs = pgTable(
  "error_logs",
  {
    id: serial("id").primaryKey(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    source: text("source").notNull(),
    method: text("method"),
    url: text("url"),
    user: text("user_label"),
    ip: text("ip"),
    message: text("message").notNull(),
    stack: text("stack"),
    digest: text("digest"),
  },
  (t) => [index("error_logs_created_idx").on(t.createdAt)],
);

/** Addresses that bounced or complained — never emailed again. */
export const emailSuppressions = pgTable("email_suppressions", {
  email: text("email").primaryKey(),
  reason: text("reason").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

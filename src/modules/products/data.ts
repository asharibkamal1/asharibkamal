// Digital products, stored in the database and edited in /admin/products.
// Payments and file delivery are handled by Lemon Squeezy: paste a product's checkout link into
// "Checkout URL" and set its status to "available". "coming-soon" products show a waitlist form.
import { cacheLife, cacheTag } from "next/cache";
import { asc } from "drizzle-orm";
import { getDb, schema } from "@/db";

/** Cache tag for products; admin saves call updateTag(PRODUCTS_TAG). */
export const PRODUCTS_TAG = "products";

export type Product = {
  slug: string;
  title: string;
  kind: "E-book" | "Template" | "Course" | "Toolkit";
  status: "available" | "coming-soon";
  /** Price in USD. Displayed as-is; the real charge is set in Lemon Squeezy. */
  price: number;
  tagline: string;
  description: string;
  /** What the buyer gets. */
  includes: string[];
  /** Who it's for — helps the right people buy and the wrong people skip. */
  forWho: string[];
  checkoutUrl?: string;
  accent: string;
  faqs: { q: string; a: string }[];
};

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("days");
  const db = await getDb();
  const rows = await db.select().from(schema.products).orderBy(asc(schema.products.sortOrder), asc(schema.products.id));
  return rows.map((r) => ({
    slug: r.slug,
    title: r.title,
    kind: r.kind,
    status: r.status,
    price: r.price,
    tagline: r.tagline,
    description: r.description,
    includes: r.includes,
    forWho: r.forWho,
    checkoutUrl: r.checkoutUrl ?? undefined,
    accent: r.accent,
    faqs: r.faqs,
  }));
}

export async function getProduct(slug: string) {
  return (await getProducts()).find((p) => p.slug === slug);
}

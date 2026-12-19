import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { categories, getAllPosts } from "@/modules/blog";
import { getProjects } from "@/modules/portfolio";
import { getProducts } from "@/modules/products";
import { freeResources, freeTools } from "@/modules/free/catalog";

// Google ignores <priority> and only trusts <lastmod> when it's accurate, so dates are given
// only where we know them (articles). Empty categories are noindexed and left out.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => `${siteConfig.url}${path}`;
  const posts = (await getAllPosts()).filter((p) => !p.draft);

  const pages = ["", "/about", "/portfolio", "/hire-me", "/blog", "/free", "/tools", "/products", "/newsletter", "/resources", "/contact", "/privacy", "/terms", "/refund-policy"];
  // Free items that live on their own pages (others point at existing pages already listed).
  const freePages = [...freeResources, ...freeTools].map((f) => f.href).filter((h) => h.startsWith("/free/") || h.startsWith("/tools/"));

  return [
    ...pages.map((p) => ({ url: url(p) })),
    ...posts.map((p) => ({ url: url(`/blog/${p.slug}`), lastModified: p.updated ?? p.date })),
    ...categories
      .filter((c) => posts.some((p) => p.category === c.slug))
      .map((c) => ({ url: url(`/blog/category/${c.slug}`) })),
    ...freePages.map((h) => ({ url: url(h) })),
    ...(await getProjects()).map((p) => ({ url: url(`/portfolio/${p.slug}`) })),
    ...(await getProducts()).map((p) => ({ url: url(`/products/${p.slug}`) })),
  ];
}

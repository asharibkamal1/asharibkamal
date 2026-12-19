import { siteConfig } from "@/config/site";
import { getAllPosts, getCategory } from "@/modules/blog";
import { getProjects } from "@/modules/portfolio";
import { getProducts } from "@/modules/products";
import { freeResources, freeTools } from "@/modules/free/catalog";
import type { SearchItem } from "@/modules/search/types";

// Static search index, built once at build time and fetched by the search dialog when opened.
export async function GET() {
  const pages: SearchItem[] = [
    { type: "page", title: "About", description: "My story, experience and why I built this site", href: "/about" },
    { type: "page", title: "Portfolio", description: "Projects, experience and skills", href: "/portfolio" },
    { type: "page", title: "Hire Me", description: "Freelance .NET and SaaS development", href: "/hire-me" },
    { type: "page", title: "Newsletter", description: "The Build & Earn Letter — weekly", href: "/newsletter" },
    { type: "page", title: "Tools I Use", description: "My development and business stack", href: "/resources" },
    { type: "page", title: "Contact", description: `Email ${siteConfig.email}`, href: "/contact" },
  ];

  const posts: SearchItem[] = (await getAllPosts())
    .filter((p) => !p.draft)
    .map((p) => ({
      type: "post",
      title: p.title,
      description: p.description,
      href: `/blog/${p.slug}`,
      keywords: [...p.tags, getCategory(p.category)?.name ?? ""].join(" "),
    }));

  const projectItems: SearchItem[] = (await getProjects()).map((p) => ({
    type: "project",
    title: p.title,
    description: p.tagline,
    href: `/portfolio/${p.slug}`,
    keywords: p.tags.join(" "),
  }));

  const productItems: SearchItem[] = (await getProducts()).map((p) => ({
    type: "product",
    title: p.title,
    description: p.tagline,
    href: `/products/${p.slug}`,
    keywords: p.kind,
  }));

  const freeItems: SearchItem[] = [...freeResources, ...freeTools]
    .filter((f) => f.href.startsWith("/free/") || f.href.startsWith("/tools/"))
    .map((f) => ({ type: "page", title: f.title, description: f.description, href: f.href, keywords: `free ${f.kind}` }));

  return Response.json([...posts, ...freeItems, ...productItems, ...projectItems, ...pages]);
}

import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

// Default social card (app/opengraph-image.tsx). A page-level `openGraph` object replaces the parent's,
// so the image must be repeated here or shared links lose their preview.
const defaultOgImage = { url: "/opengraph-image", width: 1200, height: 630, alt: siteConfig.title };

/** Build per-page metadata with canonical URL and social cards filled in. */
export function pageMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  absoluteTitle = false,
  noIndex = false,
}: {
  title?: string;
  description?: string;
  path?: string;
  /** Use the title as-is, without the "— Asharib Kamal" suffix (for titles that already contain the name). */
  absoluteTitle?: boolean;
  noIndex?: boolean;
}): Metadata {
  return {
    title: title && absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { title: title ?? siteConfig.title, description, url: path, images: [defaultOgImage] },
    twitter: { card: "summary_large_image", title: title ?? siteConfig.title, description, images: [defaultOgImage.url] },
    ...(noIndex && { robots: { index: false, follow: true } }),
  };
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Escape "<" so content can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function personSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteConfig.name,
    url: siteConfig.url,
    image: `${siteConfig.url}${siteConfig.photo}`,
    jobTitle: siteConfig.role,
    email: `mailto:${siteConfig.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Islamabad", addressCountry: "PK" },
    alumniOf: { "@type": "CollegeOrUniversity", name: "University of Wah" },
    knowsAbout: [".NET", "ASP.NET Core", "C#", "Clean Architecture", "Microservices", "SQL Server", "SaaS", "AI"],
    sameAs: [siteConfig.social.linkedin, siteConfig.social.github],
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
    inLanguage: "en",
  };
}

export function breadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path}`,
    })),
  };
}

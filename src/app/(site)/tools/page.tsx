import { freeTools } from "@/modules/free/catalog";
import { FreeCard } from "@/modules/free/components";
import { NewsletterCta } from "@/modules/newsletter";
import { breadcrumbSchema, JsonLd, pageMetadata } from "@/modules/seo";
import { Container, Eyebrow } from "@/shared/ui/primitives";

export const metadata = pageMetadata({
  title: "Free Tools for .NET Developers & Freelancers",
  description:
    "Free interactive tools: a .NET interview quiz, an architecture pattern picker for your next project, and a freelance hourly rate calculator (PKR to USD).",
  path: "/tools",
});

export default function ToolsPage() {
  return (
    <>
      <section className="hero-glow">
        <Container className="py-16 sm:py-20">
          <Eyebrow>Free tools</Eyebrow>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            Interactive tools for <span className="text-gradient">developers</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Practice for interviews, choose an architecture, and price your freelance work. Everything runs in your browser —
            nothing to install, no sign-up.
          </p>
        </Container>
      </section>
      <Container>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {freeTools.map((item) => (
            <FreeCard key={item.slug} item={item} />
          ))}
        </div>
      </Container>
      <Container className="pt-20">
        <NewsletterCta source="tools-hub" />
      </Container>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }])} />
    </>
  );
}

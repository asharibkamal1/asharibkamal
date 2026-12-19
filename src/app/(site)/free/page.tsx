import { freeResources, freeTools } from "@/modules/free/catalog";
import { FreeCard } from "@/modules/free/components";
import { NewsletterCta } from "@/modules/newsletter";
import { breadcrumbSchema, JsonLd, pageMetadata } from "@/modules/seo";
import { Container, Eyebrow, SectionHeading } from "@/shared/ui/primitives";

export const metadata = pageMetadata({
  title: "Free .NET Resources, Roadmap & Tools",
  description:
    "Free resources for .NET developers: an interactive ASP.NET Core roadmap for 2026, an interview quiz, an architecture picker and a freelance rate calculator.",
  path: "/free",
});

export default function FreePage() {
  return (
    <>
      <section className="hero-glow">
        <Container className="py-16 sm:py-20">
          <Eyebrow>100% free</Eyebrow>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
            Free resources to <span className="text-gradient">level up faster</span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            Roadmaps, guides and interactive tools from years of shipping production .NET systems. No sign-up needed —
            except for the starter kit, which arrives by email.
          </p>
        </Container>
      </section>

      <Container>
        <SectionHeading eyebrow="Resources" title="Roadmaps, guides & starter kits" className="mb-6" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {freeResources.map((item) => (
            <FreeCard key={item.slug} item={item} />
          ))}
        </div>
      </Container>

      <Container className="pt-16" id="tools">
        <SectionHeading eyebrow="Interactive tools" title="Tools you can use right now" className="mb-6" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {freeTools.map((item) => (
            <FreeCard key={item.slug} item={item} />
          ))}
        </div>
      </Container>

      <Container className="pt-20">
        <NewsletterCta source="free-hub" />
      </Container>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Free", path: "/free" }])} />
    </>
  );
}

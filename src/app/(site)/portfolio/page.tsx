import {
  ExperienceTimeline,
  ProfileHero,
  getProjects,
  ProjectsGrid,
  SkillsSection,
  StatsRow,
  TestimonialsSection,
} from "@/modules/portfolio";
import { breadcrumbSchema, JsonLd, pageMetadata } from "@/modules/seo";
import { Container, SectionHeading } from "@/shared/ui/primitives";

export const metadata = pageMetadata({
  title: "Portfolio — .NET Projects & Case Studies",
  description:
    "Portfolio of Asharib Kamal: SaaS products like AppraisalKaro and enterprise .NET case studies from FBR tax systems, insurance and ERP platforms.",
  path: "/portfolio",
});

export default async function PortfolioPage() {
  const projects = await getProjects();
  return (
    <>
      <ProfileHero
        heading={
          <>
            Senior <span className="text-gradient">.NET Engineer</span> building enterprise systems & SaaS products
          </>
        }
        intro="5+ years designing and delivering enterprise-grade .NET applications for government tax systems, insurance and industrial ERP — secure, scalable and maintainable solutions that handle real-world complexity."
      />
      <StatsRow />

      <Container className="py-24" id="projects">
        <SectionHeading
          eyebrow="Projects"
          title="Products & case studies"
          description="My own products, and the enterprise systems I've helped build. Client work is described without confidential details."
        />
        <ProjectsGrid projects={projects} />
      </Container>

      <ExperienceTimeline />
      <SkillsSection />
      <TestimonialsSection />

      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Portfolio", path: "/portfolio" }])} />
    </>
  );
}

import Link from "next/link";
import { countRoadmapItems, getRoadmap } from "@/modules/free/roadmap";
import { RoadmapChecklist } from "@/modules/free/roadmap-checklist";
import { FreePageShell } from "@/modules/free/components";
import { pageMetadata } from "@/modules/seo";

export async function generateMetadata() {
  const roadmapItemCount = countRoadmapItems(await getRoadmap());
  return pageMetadata({
  title: "ASP.NET Core Developer Roadmap 2026 (Interactive)",
  absoluteTitle: true,
  description: `An interactive ASP.NET Core developer roadmap for 2026: ${roadmapItemCount} topics from C# basics to Docker and AI, with official docs for each step and progress tracking.`,
  path: "/free/dotnet-roadmap-2026",
  });
}

export default async function RoadmapPage() {
  const roadmap = await getRoadmap();
  const roadmapItemCount = countRoadmapItems(roadmap);
  return (
    <FreePageShell
      eyebrow="Free roadmap · 2026"
      title={
        <>
          ASP.NET Core Developer <span className="text-gradient">Roadmap 2026</span>
        </>
      }
      intro={`The ${roadmapItemCount} topics I'd learn, in order, to become a production-ready .NET developer — from C# fundamentals to deployment and AI. Tick topics off as you go; your progress is saved in this browser.`}
      crumbs={[
        { name: "Home", path: "/" },
        { name: "Free", path: "/free" },
        { name: "ASP.NET Core Roadmap 2026", path: "/free/dotnet-roadmap-2026" },
      ]}
      explainer={
        <>
          <h2>How to use this roadmap</h2>
          <p>
            Work through the stages in order, but don&apos;t wait to be &ldquo;done&rdquo; before building. After stage 2 you can
            already ship a small API — and real projects teach faster than tutorials. Revisit the later stages as your work
            demands them.
          </p>
          <h2>Why this order?</h2>
          <p>
            It follows how real .NET jobs are structured: language first, then HTTP APIs, then data, then the security,
            architecture and testing skills that separate junior from senior engineers. Deployment and AI come last because
            they multiply skills you already have.
          </p>
          <h2>Test yourself</h2>
          <p>
            When you&apos;ve covered the first four stages, try the{" "}
            <Link href="/tools/dotnet-interview-quiz">.NET Interview Quiz</Link>. Planning a new project? The{" "}
            <Link href="/tools/architecture-pattern-picker">Architecture Pattern Picker</Link> helps you choose a structure.
          </p>
        </>
      }
    >
      <RoadmapChecklist stages={roadmap} total={roadmapItemCount} />
    </FreePageShell>
  );
}

// Everything free on the site: resources (/free) and interactive tools (/tools).
// Used by the hub pages, the home page, sitemap and search.

export type FreeItem = {
  slug: string;
  href: string;
  kind: "Roadmap" | "Tool" | "Guide" | "Starter kit";
  title: string;
  description: string;
  /** Short SEO title for the item's own page. */
  seoTitle?: string;
};

export const freeTools: FreeItem[] = [
  {
    slug: "dotnet-interview-quiz",
    href: "/tools/dotnet-interview-quiz",
    kind: "Tool",
    title: ".NET Interview Quiz",
    description: "15 real interview questions on C#, ASP.NET Core, EF Core and architecture — with an explanation for every answer.",
    seoTitle: ".NET Interview Questions Quiz (C#, ASP.NET Core, EF Core)",
  },
  {
    slug: "architecture-pattern-picker",
    href: "/tools/architecture-pattern-picker",
    kind: "Tool",
    title: "Architecture Pattern Picker",
    description: "Answer 5 questions about your project and get a recommendation: layered, Clean Architecture, vertical slices, modular monolith or microservices.",
    seoTitle: "Software Architecture Picker for .NET Projects",
  },
  {
    slug: "freelance-rate-calculator",
    href: "/tools/freelance-rate-calculator",
    kind: "Tool",
    title: "Freelance Rate Calculator",
    description: "Work out the hourly rate in USD you need to reach your monthly income in PKR — after platform fees, transfer fees and tax.",
    seoTitle: "Freelance Hourly Rate Calculator (PKR to USD)",
  },
];

export const freeResources: FreeItem[] = [
  {
    slug: "dotnet-roadmap-2026",
    href: "/free/dotnet-roadmap-2026",
    kind: "Roadmap",
    title: "ASP.NET Core Developer Roadmap 2026",
    description: "An interactive checklist of everything to learn — from C# basics to Docker and AI — with official docs for each step. Track your progress as you go.",
    seoTitle: "ASP.NET Core Developer Roadmap 2026 (Interactive Checklist)",
  },
  {
    slug: "side-income-starter-kit",
    href: "/newsletter",
    kind: "Starter kit",
    title: "Developer Side-Income Starter Kit",
    description: "12 proven ways developers earn online, how to pick yours, and a 30-day plan — free when you join the newsletter.",
  },
  {
    slug: "clean-architecture-guide",
    href: "/blog/clean-architecture-aspnet-core-practical-guide",
    kind: "Guide",
    title: "Clean Architecture in ASP.NET Core",
    description: "The four layers, what goes where, and the mistakes I see in production codebases — with code.",
  },
];

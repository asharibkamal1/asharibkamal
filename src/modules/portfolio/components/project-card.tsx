import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Badge, cn } from "@/shared/ui/primitives";
import type { Project } from "../types";

// Kept free of data-access imports so client components (ProjectsGrid) can use it.
export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/portfolio/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface transition-all duration-200 hover:-translate-y-1 hover:border-brand-2/50 hover:shadow-xl hover:shadow-brand-2/10"
    >
      <div className={cn("relative flex h-40 items-end bg-gradient-to-br p-5", project.accent)}>
        <div className="grid-pattern absolute inset-0 opacity-30" aria-hidden="true" />
        <span className="relative text-2xl font-extrabold leading-tight text-white drop-shadow">{project.title}</span>
        <span className="absolute right-4 top-4 rounded-full bg-black/25 px-2.5 py-0.5 text-xs font-medium text-white backdrop-blur">
          {project.status}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-medium uppercase tracking-wider text-brand-2">{project.role}</p>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{project.tagline}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((t) => (
              <Badge key={t}>{t}</Badge>
            ))}
          </div>
          <ArrowUpRight className="size-5 shrink-0 text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
        </div>
      </div>
    </Link>
  );
}

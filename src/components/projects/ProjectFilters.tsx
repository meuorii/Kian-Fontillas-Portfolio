"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProjectCover from "./ProjectCover";
import type { ProjectCategory, PublicProject } from "@/types/public-project";

const filters: { label: string; category: ProjectCategory | null }[] = [
  { label: "All", category: null },
  { label: "Web Applications", category: "Web Application" },
  { label: "Mobile Applications", category: "Mobile Application" },
];

export default function ProjectFilters({ projects }: { projects: readonly PublicProject[] }) {
  const [selected, setSelected] = useState<ProjectCategory | null>(null);
  const visible = selected ? projects.filter((project) => project.category === selected) : projects;
  return (
    <>
      <div aria-label="Filter projects" className="flex flex-wrap gap-x-5 border-b border-border sm:gap-x-8">
        {filters.map(({ label, category }) => (
          <button key={label} type="button" aria-pressed={selected === category} onClick={() => setSelected(category)}
            className={`relative min-h-12 text-sm font-medium transition-colors hover:text-foreground sm:text-base ${selected === category ? "text-foreground after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-focus" : "text-muted"}`}>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-8 sm:mt-10">
        {visible.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface px-5 py-7 text-muted">
            <p>{selected ? "No projects in this category." : "No projects published yet."}</p>
            {selected && <button type="button" onClick={() => setSelected(null)} className="mt-2 min-h-11 text-sm font-semibold text-foreground underline underline-offset-4">Return to All</button>}
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
            {visible.map((project) => (
              <article key={project.slug} className="group min-w-0">
                <Link href={`/projects/${encodeURIComponent(project.slug)}`} aria-label={`View ${project.title}`} className="block rounded-lg">
                  <ProjectCover image={project.cover} decorative />
                </Link>
                <p className="mt-5 font-mono text-xs text-muted">{project.category}</p>
                <h2 className="mt-2 break-words text-2xl font-semibold tracking-[-0.025em]">{project.title}</h2>
                {project.summary && <p className="mt-2 max-w-[62ch] leading-7 text-muted">{project.summary}</p>}
                <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline">
                  View Project <ArrowUpRight size={16} aria-hidden="true" className="transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  );
}


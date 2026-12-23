"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ScrollEntrance from "@/components/site/ScrollEntrance";
import ProjectCover from "./ProjectCover";
import type { ProjectCategory, PublicProject } from "@/types/public-project";

const filters: { label: string; category: ProjectCategory | null }[] = [
  { label: "All", category: null },
  { label: "Web Applications", category: "Web Application" },
  { label: "Mobile Applications", category: "Mobile Application" },
];

export default function ProjectFilters({ projects }: { projects: readonly PublicProject[] }) {
  const [selected, setSelected] = useState<ProjectCategory | null>(null);
  const [hasFiltered, setHasFiltered] = useState(false);
  function choose(category: ProjectCategory | null) { setHasFiltered(true); setSelected(category); }
  const visible = selected ? projects.filter((project) => project.category === selected) : projects;
  return (
    <>
      <div role="group" aria-label="Filter projects" className="content-enter filter-enter enter-delay-1 flex flex-wrap gap-x-5 border-b border-border sm:gap-x-8">
        {filters.map(({ label, category }) => (
          <button key={label} type="button" aria-pressed={selected === category} onClick={() => choose(category)}
            className={`motion-control relative min-h-12 text-sm font-medium hover:text-foreground sm:text-base ${selected === category ? "text-foreground" : "text-muted"}`}>
            {label}
            <span aria-hidden="true" className="filter-indicator absolute inset-x-0 bottom-0 h-0.5 origin-center bg-focus" />
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-8 sm:mt-10">
        {visible.length === 0 ? (
          <div className="rounded-lg border border-border bg-surface px-5 py-7 text-muted">
            <p>{selected ? "No projects in this category." : "No projects published yet."}</p>
            {selected && <button type="button" onClick={() => choose(null)} className="mt-2 min-h-11 text-sm font-semibold text-foreground underline underline-offset-4">Return to All</button>}
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2">
            {visible.map((project) => (
              <ScrollEntrance key={project.slug} className="project-reveal-card min-w-0" enabled={!hasFiltered}>
                <article className="group min-w-0">
                  <Link href={`/projects/${encodeURIComponent(project.slug)}`} aria-label={`View ${project.title}`} className="block rounded-lg">
                    <ProjectCover image={project.cover} decorative />
                  </Link>
                  <p className="mt-5 font-mono text-xs text-muted">{project.category}</p>
                  <h2 className="mt-2 break-words text-2xl font-semibold tracking-[-0.025em]">{project.title}</h2>
                  {project.summary && <p className="mt-2 max-w-[62ch] leading-7 text-muted">{project.summary}</p>}
                    <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="group motion-control inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline">
                    View Project <ArrowUpRight size={16} aria-hidden="true" className="motion-arrow" />
                  </Link>
                </article>
              </ScrollEntrance>
            ))}
          </div>
        )}
      </div>
    </>
  );
}


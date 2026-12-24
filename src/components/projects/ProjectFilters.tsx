"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ScrollEntrance from "@/components/site/ScrollEntrance";
import TechnologyIcon from "@/components/technology/TechnologyIcon";
import { findTechnology } from "@/data/technology-catalog";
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
      <div role="group" aria-label="Filter projects" className="content-enter filter-enter enter-delay-1 flex flex-wrap gap-x-5 border-y border-border sm:gap-x-8">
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
          <div className="border-y border-border py-7 text-muted">
            <p>{selected ? "No projects in this category." : "No projects published yet."}</p>
            {selected && <button type="button" onClick={() => choose(null)} className="mt-2 min-h-11 text-sm font-semibold text-foreground underline underline-offset-4">Return to All</button>}
          </div>
        ) : (
          <div className={visible.length === 1
            ? "grid gap-7 lg:grid-cols-[minmax(0,1.55fr)_minmax(17rem,0.8fr)] lg:items-center"
            : "grid gap-x-8 gap-y-12 md:grid-cols-2"}>
            {visible.map((project) => (
              <ScrollEntrance key={project.slug} className="project-reveal-card min-w-0" enabled={!hasFiltered}>
                <article className="group min-w-0">
                  <Link href={`/projects/${encodeURIComponent(project.slug)}`} aria-label={`View ${project.title}`} className="block">
                    <ProjectCover image={project.cover} decorative />
                  </Link>
                  <div className={visible.length === 1 ? "pt-1 lg:px-2" : "pt-1"}>
                    <p className="mt-5 font-mono text-xs text-muted">{project.category}</p>
                    <h2 className={`${visible.length === 1 ? "text-3xl sm:text-4xl" : "text-2xl"} mt-2 break-words font-semibold tracking-[-0.025em]`}>{project.title}</h2>
                    {project.summary && <p className="mt-3 max-w-[62ch] leading-7 text-muted">{project.summary}</p>}
                    {!!project.technologies.length && <ul aria-label={`${project.title} technologies`} className="mt-4 flex flex-wrap gap-x-3 gap-y-2">
                      {project.technologies.slice(0, 5).map((technology, index) => {
                        const label = findTechnology(technology)?.label ?? technology;
                        return <li key={`${technology}-${index}`} className="inline-flex min-h-8 max-w-full items-center gap-1.5 text-xs text-muted">
                          <TechnologyIcon name={label} size={18} />
                          <span className="break-words">{label}</span>
                        </li>;
                      })}
                      {project.technologies.length > 5 && <li className="inline-flex min-h-8 items-center text-xs text-muted">+{project.technologies.length - 5} more</li>}
                    </ul>}
                    <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="group motion-control mt-3 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline">
                      View Project <ArrowUpRight size={16} aria-hidden="true" className="motion-arrow" />
                    </Link>
                  </div>
                </article>
              </ScrollEntrance>
            ))}
          </div>
        )}
      </div>
    </>
  );
}


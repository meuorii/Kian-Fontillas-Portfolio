"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ProjectCover from "@/components/projects/ProjectCover";
import type { PublicProject } from "@/types/public-project";

export default function ProjectCarousel({ projects }: { projects: readonly PublicProject[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<"previous" | "next">("next");
  const touchStart = useRef<number | null>(null);
  const currentIndex = projects.length ? index % projects.length : 0;
  const project = projects[currentIndex];
  const move = (offset: number) => {
    if (projects.length > 1) {
      setDirection(offset < 0 ? "previous" : "next");
      setIndex((previous) => (previous + offset + projects.length) % projects.length);
    }
  };
  const previous = projects[(currentIndex - 1 + projects.length) % projects.length];
  const next = projects[(currentIndex + 1) % projects.length];

  return (
    <section aria-labelledby="home-projects-heading" className="border-t border-border py-14 sm:py-20"
      onKeyDown={(event) => {
        if (projects.length > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="public-container flex flex-wrap items-center justify-between gap-3">
        <h2 id="home-projects-heading" className="text-[clamp(1.8rem,3vw,2.5rem)] font-semibold tracking-[-0.035em]">Projects</h2>
        <Link href="/projects" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground">
          View All Projects <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
      {!project ? (
        <div className="public-container mt-6">
          <p className="rounded-lg border border-border bg-surface px-5 py-6 text-base text-muted">No projects published yet.</p>
        </div>
      ) : (
        <div className="mt-8" role="region" aria-roledescription="carousel" aria-label="Project previews">
          <div className={projects.length > 1 ? "grid grid-cols-1 gap-3 overflow-hidden px-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,74%)_minmax(0,1fr)] sm:px-0" : "public-container"}
            onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
            onTouchEnd={(event) => {
              if (touchStart.current === null) return;
              const distance = touchStart.current - event.changedTouches[0].clientX;
              if (Math.abs(distance) > 45) move(distance > 0 ? 1 : -1);
              touchStart.current = null;
            }}>
            {projects.length > 1 && <button type="button" aria-label="Previous project preview" onClick={() => move(-1)} className="group hidden min-w-0 items-center justify-end overflow-hidden opacity-60 transition-opacity hover:opacity-100 sm:flex">
              <div className="w-[74vw] shrink-0"><ProjectCover image={previous.cover} decorative sizes="74vw" /></div>
            </button>}
            <div key={project.slug} className={`${projects.length > 1 ? "min-w-0" : "mx-auto w-full max-w-[900px]"} ${projects.length > 1 ? `preview-enter-${direction}` : ""}`}>
              <ProjectCover image={project.cover} sizes="(max-width: 639px) 100vw, 74vw" />
            </div>
            {projects.length > 1 && <button type="button" aria-label="Next project preview" onClick={() => move(1)} className="group hidden min-w-0 items-center justify-start overflow-hidden opacity-60 transition-opacity hover:opacity-100 sm:flex">
              <div className="w-[74vw] shrink-0"><ProjectCover image={next.cover} decorative sizes="74vw" /></div>
            </button>}
          </div>
          <div className={projects.length > 1 ? "mx-auto mt-5 w-full px-5 sm:w-[74%] sm:px-0" : "public-container mt-5"}>
            <div aria-live="polite" className="flex flex-wrap items-start justify-between gap-5">
              <div className="min-w-0">
                <p className="font-mono text-xs text-muted">{project.category}</p>
                <h3 className="mt-1 break-words text-2xl font-semibold tracking-[-0.025em]">{project.title}</h3>
                {project.summary && <p className="mt-2 max-w-[62ch] text-muted">{project.summary}</p>}
                <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline">
                  View Project <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            {projects.length > 1 && <div className="mt-4 flex flex-wrap items-center gap-2">
              <button type="button" aria-label="Previous project" onClick={() => move(-1)} className="grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowLeft size={18} aria-hidden="true" /></button>
              <button type="button" aria-label="Next project" onClick={() => move(1)} className="grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowRight size={18} aria-hidden="true" /></button>
              <div className="ml-2 flex flex-wrap items-center">
                {projects.map((item, position) => <button key={item.slug} type="button" aria-label={`Show project ${position + 1}`} aria-current={position === currentIndex ? "true" : undefined} onClick={() => { setDirection(position < currentIndex ? "previous" : "next"); setIndex(position); }} className="grid size-8 place-items-center">
                  <span className={`h-2 rounded-full ${position === currentIndex ? "w-5 bg-focus" : "w-2 bg-muted"}`} />
                </button>)}
              </div>
            </div>}
          </div>
        </div>
      )}
    </section>
  );
}


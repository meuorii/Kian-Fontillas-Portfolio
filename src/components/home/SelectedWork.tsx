"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import ScrollEntrance from "@/components/site/ScrollEntrance";
import ProjectCover from "@/components/projects/ProjectCover";
import type { PublicProject } from "@/types/public-project";

type Direction = "previous" | "next";
type Destination = { to: number; direction: Direction };
type SlideState = { index: number; moving: Destination | null };
type Machine = SlideState & { pending: Destination | null };

export default function ProjectCarousel({ projects }: { projects: readonly PublicProject[] }) {
  return <Carousel key={JSON.stringify(projects.map((project) => project.slug))} projects={projects} />;
}

function Carousel({ projects }: { projects: readonly PublicProject[] }) {
  const [slide, setSlide] = useState<SlideState>({ index: 0, moving: null });
  const machine = useRef<Machine>({ index: 0, moving: null, pending: null });
  const timer = useRef<number | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const count = projects.length;

  function clearTimer() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }
  function publish() {
    setSlide({ index: machine.current.index, moving: machine.current.moving });
  }
  function start(destination: Destination) {
    const current = machine.current;
    if (destination.to === current.index || destination.to >= count) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.index = destination.to;
      publish();
      return;
    }
    current.moving = destination;
    publish();
    // Also finish if an animation event is lost, for example when the tab is hidden.
    timer.current = window.setTimeout(finish, 460);
  }
  function finish() {
    clearTimer();
    const current = machine.current;
    if (!current.moving) return;
    current.index = current.moving.to;
    current.moving = null;
    const pending = current.pending;
    current.pending = null;
    publish();
    if (pending) start(pending);
  }
  function navigate(destination: Destination) {
    if (count < 2 || destination.to < 0 || destination.to >= count) return;
    if (machine.current.moving) machine.current.pending = destination;
    else start(destination);
  }
  function step(offset: -1 | 1) {
    if (count < 2) return;
    const current = machine.current;
    const base = current.pending?.to ?? current.moving?.to ?? current.index;
    navigate({ to: (base + offset + count) % count, direction: offset < 0 ? "previous" : "next" });
  }

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
      const current = machine.current;
      current.index = (current.pending?.to ?? current.moving?.to ?? current.index) % Math.max(count, 1);
      current.moving = null;
      current.pending = null;
      setSlide({ index: current.index, moving: null });
    };
    media.addEventListener("change", reduce);
    return () => {
      media.removeEventListener("change", reduce);
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = null;
      touch.current = null;
    };
  }, [count]);

  const index = slide.index % Math.max(count, 1);
  const project = projects[index];
  const moving = count > 1 && slide.moving && slide.moving.to < count ? slide.moving : null;
  const previousIndex = (index - 1 + count) % count;
  const nextIndex = (index + 1) % count;
  const leftIndex = moving?.direction === "previous" ? moving.to : previousIndex;
  const rightIndex = moving?.direction === "next" ? moving.to : nextIndex;

  return (
    <section aria-labelledby="home-projects-heading" className="border-t border-border py-14 sm:py-20">
      <ScrollEntrance grouped initialDelay={80}>
        <div data-scroll-group="1" className="scroll-group public-container flex flex-wrap items-center justify-between gap-3">
          <h2 id="home-projects-heading" className="text-[clamp(1.8rem,3vw,2.5rem)] font-semibold tracking-[-0.035em]">Projects</h2>
          <Link href="/projects" className="group motion-control inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground">
            View All Projects <ArrowUpRight size={16} aria-hidden="true" className="motion-arrow" />
          </Link>
        </div>
        {!project ? (
          <div data-scroll-group="2" className="scroll-group public-container mt-6">
            <p className="rounded-lg border border-border bg-surface px-5 py-6 text-base text-muted">No projects published yet.</p>
          </div>
        ) : (
          <div className="mt-8" role="region" aria-roledescription={count > 1 ? "carousel" : undefined} aria-label="Project previews"
            onKeyDown={(event) => {
              if (event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))) return;
              if (count > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
                event.preventDefault();
                step(event.key === "ArrowLeft" ? -1 : 1);
              }
            }}>
            {count > 1 ? (
              <div data-scroll-group="2" className="scroll-group carousel-stage relative mx-5 sm:mx-0"
                onTouchStart={(event) => {
                  if (event.touches.length !== 1 || (event.target instanceof Element && event.target.closest("button, a"))) { touch.current = null; return; }
                  touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
                }}
                onTouchCancel={() => { touch.current = null; }}
                onTouchEnd={(event) => {
                  const start = touch.current;
                  touch.current = null;
                  if (!start || !event.changedTouches.length) return;
                  const dx = start.x - event.changedTouches[0].clientX;
                  const dy = start.y - event.changedTouches[0].clientY;
                  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx > 0 ? 1 : -1);
                }}>
                <div key={moving ? index + "-" + moving.to + "-" + moving.direction : "rest-" + index}
                  className="carousel-track" data-direction={moving?.direction} aria-hidden="true"
                  onAnimationEnd={(event) => { if (event.target === event.currentTarget && moving) finish(); }}>
                  {[leftIndex, index, rightIndex].map((position, slot) => (
                    <div key={slot} className={`carousel-slide ${slot === 1 ? "" : "carousel-slide-side"}`}>
                      <ProjectCover image={projects[position].cover} decorative sizes="(max-width: 639px) 100vw, 74vw" />
                    </div>
                  ))}
                </div>
                <button type="button" aria-label="Previous project" onClick={() => navigate({ to: previousIndex, direction: "previous" })}
                  className="absolute inset-y-0 left-0 hidden w-[calc(13%-6px)] rounded-md sm:block" />
                <button type="button" aria-label="Next project" onClick={() => navigate({ to: nextIndex, direction: "next" })}
                  className="absolute inset-y-0 right-0 hidden w-[calc(13%-6px)] rounded-md sm:block" />
                <span className="sr-only">{project.cover?.alt}</span>
              </div>
            ) : <div data-scroll-group="2" className="scroll-group public-container"><div className="mx-auto max-w-[900px]"><ProjectCover image={project.cover} sizes="(max-width: 767px) 100vw, 900px" /></div></div>}
            <div data-scroll-group="3" className={count > 1 ? "scroll-group mx-auto mt-5 w-full px-5 sm:w-[74%] sm:px-0" : "scroll-group public-container mt-5"}>
              <span role="status" aria-live="polite" className="sr-only">{project.title}</span>
              <div className="min-w-0">
                <p className="font-mono text-xs text-muted">{project.category}</p>
                <h3 className="mt-1 break-words text-2xl font-semibold tracking-[-0.025em]">{project.title}</h3>
                {project.summary && <p className="mt-2 max-w-[62ch] text-muted">{project.summary}</p>}
                <Link href={`/projects/${encodeURIComponent(project.slug)}`} className="group motion-control mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold hover:underline">
                  View Project <ArrowUpRight size={16} aria-hidden="true" className="motion-arrow" />
                </Link>
              </div>
              {count > 1 && <div className="mt-4 flex flex-wrap items-center gap-2">
                <button type="button" aria-label="Previous project" onClick={() => step(-1)} className="motion-control grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowLeft size={18} aria-hidden="true" /></button>
                <button type="button" aria-label="Next project" onClick={() => step(1)} className="motion-control grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowRight size={18} aria-hidden="true" /></button>
                <div className="ml-2 flex flex-wrap items-center" aria-label="Choose a project" role="group">
                  {projects.map((item, position) => <button key={item.slug} type="button" aria-label={`Show project ${position + 1}`} aria-current={position === index ? "true" : undefined}
                    onClick={() => { const base = machine.current.pending?.to ?? machine.current.moving?.to ?? index; navigate({ to: position, direction: position < base ? "previous" : "next" }); }}
                    className="motion-control grid size-11 place-items-center rounded-md">
                    <span className={`h-2 rounded-full transition-[width,background-color] duration-[var(--motion-base)] ${position === index ? "w-5 bg-focus" : "w-2 bg-muted"}`} />
                  </button>)}
                </div>
              </div>}
            </div>
          </div>
        )}
      </ScrollEntrance>
    </section>
  );
}


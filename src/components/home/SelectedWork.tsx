"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import ProjectCover from "@/components/projects/ProjectCover";
import ScrollEntrance from "@/components/site/ScrollEntrance";
import type { PublicProject } from "@/types/public-project";

const AUTOPLAY_INTERVAL = 2400;
const TRANSITION_DURATION = 620;
type Direction = "next" | "previous";
type StartTransition = (direction: Direction, destination?: number) => void;

function mod(value: number, count: number) {
  return ((value % count) + count) % count;
}

export default function SelectedWork({ projects }: { projects: PublicProject[] }) {
  const [activePosition, setActivePosition] = useState(0);
  const [direction, setDirection] = useState<Direction | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [touchOpen, setTouchOpen] = useState(false);
  const [cardStep, setCardStep] = useState(0);
  const activeRef = useRef(0);
  const movingRef = useRef(false);
  const rebasingRef = useRef(false);
  const directionRef = useRef<Direction | null>(null);
  const destinationRef = useRef<number | null>(null);
  const transitionIdRef = useRef(0);
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rebaseFrameOne = useRef<number | null>(null);
  const rebaseFrameTwo = useRef<number | null>(null);
  const restoreSlideFocus = useRef(false);
  const startRef = useRef<StartTransition | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const card = stage.querySelector<HTMLElement>(".home-project-slide");
      if (!card) return;
      const gap = Number.parseFloat(getComputedStyle(stage).getPropertyValue("--home-card-gap")) || 0;
      setCardStep(card.offsetWidth + gap);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [projects.length]);

  useLayoutEffect(() => {
    if (!restoreSlideFocus.current) return;
    restoreSlideFocus.current = false;
    stageRef.current?.querySelector<HTMLElement>('[data-role="active"]')?.focus({ preventScroll: true });
  }, [activePosition]);

  const finish = useCallback((transitionId: number) => {
    if (!movingRef.current || transitionId !== transitionIdRef.current || !directionRef.current) return;
    if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
    fallbackTimer.current = null;
    const outgoing = stageRef.current?.querySelector<HTMLElement>('[data-role="outgoing"]');
    restoreSlideFocus.current = !!outgoing?.contains(document.activeElement);
    const nextPosition = activeRef.current + (directionRef.current === "next" ? 1 : -1);
    activeRef.current = nextPosition;
    setActivePosition(nextPosition);
    movingRef.current = false;
    directionRef.current = null;

    const destination = destinationRef.current;
    if (destination !== null && destination !== mod(nextPosition, projects.length)) {
      rebasingRef.current = true;
      movingRef.current = true;
      setDirection(null);
      const rebaseId = ++transitionIdRef.current;
      rebaseFrameOne.current = requestAnimationFrame(() => {
        rebaseFrameTwo.current = requestAnimationFrame(() => {
          if (!rebasingRef.current || transitionIdRef.current !== rebaseId) return;
          const target = destinationRef.current;
          if (target === null || target === mod(activeRef.current, projects.length)) {
            rebasingRef.current = false;
            movingRef.current = false;
            destinationRef.current = null;
            return;
          }
          const forward = mod(target - mod(activeRef.current, projects.length), projects.length);
          const backward = mod(mod(activeRef.current, projects.length) - target, projects.length);
          rebasingRef.current = false;
          movingRef.current = false;
          startRef.current?.(forward <= backward ? "next" : "previous", target);
        });
      });
      return;
    }

    setDirection(null);
    destinationRef.current = null;
    setTouchOpen(false);
  }, [projects.length]);

  const start = useCallback((next: Direction, destination?: number) => {
    if (projects.length < 2 || movingRef.current || rebasingRef.current) return;
    if (destination !== undefined) destinationRef.current = mod(destination, projects.length);
    if (reducedMotion) {
      activeRef.current = destinationRef.current ?? activeRef.current + (next === "next" ? 1 : -1);
      setActivePosition(activeRef.current);
      destinationRef.current = null;
      setTouchOpen(false);
      return;
    }
    movingRef.current = true;
    directionRef.current = next;
    setDirection(next);
    const transitionId = ++transitionIdRef.current;
    fallbackTimer.current = setTimeout(() => finish(transitionId), TRANSITION_DURATION + 220);
  }, [finish, projects.length, reducedMotion]);

  useEffect(() => { startRef.current = start; }, [start]);
  useEffect(() => () => {
    if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
    if (rebaseFrameOne.current !== null) cancelAnimationFrame(rebaseFrameOne.current);
    if (rebaseFrameTwo.current !== null) cancelAnimationFrame(rebaseFrameTwo.current);
  }, []);
  useEffect(() => {
    if (!reducedMotion) return;
    if (rebasingRef.current) {
      if (rebaseFrameOne.current !== null) cancelAnimationFrame(rebaseFrameOne.current);
      if (rebaseFrameTwo.current !== null) cancelAnimationFrame(rebaseFrameTwo.current);
      const destination = destinationRef.current;
      if (destination !== null) {
        activeRef.current = destination;
        setActivePosition(destination);
      }
      destinationRef.current = null;
      rebasingRef.current = false;
      movingRef.current = false;
      setDirection(null);
    } else if (movingRef.current) finish(transitionIdRef.current);
  }, [finish, reducedMotion]);

  useEffect(() => {
    if (projects.length < 2 || reducedMotion) return;
    const timer = setInterval(() => startRef.current?.("next"), AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [projects.length, reducedMotion]);

  const navigateTo = (index: number) => {
    if (projects.length < 2 || movingRef.current || rebasingRef.current) return;
    const current = mod(activeRef.current, projects.length);
    const target = mod(index, projects.length);
    const forward = mod(target - current, projects.length);
    const backward = mod(current - target, projects.length);
    if (forward === 0) return;
    startRef.current?.(forward <= backward ? "next" : "previous", target);
  };

  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") return;
    touchStart.current = { x: event.clientX, y: event.clientY };
  };
  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    const origin = touchStart.current;
    touchStart.current = null;
    if (!origin) return;
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) start(dx < 0 ? "next" : "previous");
    else if (!movingRef.current && !rebasingRef.current) setTouchOpen(true);
  };

  const count = projects.length;
  const currentIndex = count ? mod(activePosition, count) : 0;
  const renderedTransitionId = transitionIdRef.current;
  const occurrences = count === 1 ? [activePosition] : Array.from({ length: 5 }, (_, slot) => activePosition + slot - 2);

  return (
    <section aria-labelledby="projects-heading" className="border-t border-border py-14 sm:py-20">
      <ScrollEntrance grouped initialDelay={80}>
        <div className="scroll-group public-container">
          <div className="mb-7 flex items-end justify-between gap-4 sm:mb-9">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">Selected work</p>
              <h2 id="projects-heading" className="text-3xl font-semibold tracking-tight sm:text-4xl">Projects</h2>
            </div>
            <Link href="/projects" className="motion-control inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-muted hover:text-foreground">
              View All Projects <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {count === 0 ? (
            <p className="border-y border-border py-10 text-sm text-muted">No projects published yet.</p>
          ) : (
            <>
              <div
                ref={stageRef}
                className="home-project-stage"
                role="region"
                aria-roledescription="carousel"
                aria-label="Project previews"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={() => { touchStart.current = null; }}
              >
                <div className="home-project-track" data-direction={direction ?? "idle"} data-animating={direction ? "true" : "false"}>
                  {occurrences.map((occurrence) => {
                    const projectIndex = mod(occurrence, count);
                    const project = projects[projectIndex];
                    const position = occurrence - activePosition;
                    const movement = direction === "next" ? -1 : direction === "previous" ? 1 : 0;
                    const visualPosition = position + movement;
                    const isCurrent = position === 0;
                    const isIncoming = direction === "next" ? position === 1 : direction === "previous" && position === -1;
                    const isOutgoing = !!direction && isCurrent;
                    const role = isOutgoing ? "outgoing" : isCurrent ? "active" : isIncoming ? "incoming" : "preview";
                    return (
                      <article
                        key={`project-occurrence-${occurrence}`}
                        className="home-project-slide"
                        data-position={visualPosition}
                        data-role={role}
                        data-touch-open={isCurrent && touchOpen ? "true" : "false"}
                        style={{ "--card-shift": `${visualPosition * cardStep}px` } as CSSProperties}
                        aria-roledescription="slide"
                        aria-label={`Project ${projectIndex + 1} of ${count}: ${project.title}`}
                        aria-hidden={!isCurrent}
                        inert={!isCurrent}
                        tabIndex={isCurrent ? 0 : -1}
                        onTransitionEnd={(event) => { if (event.target === event.currentTarget && event.propertyName === "transform" && isIncoming) finish(renderedTransitionId); }}
                      >
                        <ProjectCover
                          image={project.cover}
                          decorative
                          sizes="(max-width: 639px) 76vw, (max-width: 1023px) 62vw, 58vw"
                          shadow="default"
                          children={(
                            <div className="project-carousel-overlay absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/90 via-black/30 to-transparent p-4 text-white sm:p-6">
                              <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/75 sm:text-xs">{project.category}</p>
                              <h3 className="text-lg font-semibold leading-tight sm:text-2xl">{project.title}</h3>
                              <p className="mt-1.5 line-clamp-2 max-w-xl text-xs leading-relaxed text-white/85 sm:mt-2 sm:text-sm">{project.summary}</p>
                              <Link href={`/projects/${encodeURIComponent(project.slug)}`} tabIndex={isCurrent ? 0 : -1} className="motion-control mt-2 inline-flex min-h-9 w-fit items-center gap-1.5 text-xs font-semibold text-white underline decoration-white/55 underline-offset-4 hover:decoration-white sm:text-sm">
                                View project <ArrowUpRight size={16} aria-hidden="true" />
                              </Link>
                            </div>
                          )}
                        />
                      </article>
                    );
                  })}
                </div>
              </div>
              {count > 1 && <div className="home-project-indicators" role="group" aria-label="Choose a project">
                {projects.map((project, index) => <button
                  key={project.slug}
                  type="button"
                  aria-label={`Show project ${index + 1}: ${project.title}`}
                  aria-current={index === currentIndex ? "true" : undefined}
                  onClick={() => navigateTo(index)}
                  className="home-project-indicator"
                ><span aria-hidden="true" /></button>)}
              </div>}
            </>
          )}
        </div>
      </ScrollEntrance>
    </section>
  );
}

"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

function viewportIntersectionRatio(target: HTMLElement) {
  const bounds = target.getBoundingClientRect();
  if (bounds.width <= 0 || bounds.height <= 0) return 0;
  const width = Math.max(0, Math.min(bounds.right, window.innerWidth) - Math.max(bounds.left, 0));
  const height = Math.max(0, Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 0));
  return (width * height) / (bounds.width * bounds.height);
}

export default function ScrollEntrance({ children, className = "", grouped = false, enabled = true, initialDelay = 0, threshold = 0, trackVisibility = false }: {
  children: ReactNode;
  className?: string;
  grouped?: boolean;
  enabled?: boolean;
  initialDelay?: 0 | 80 | 160 | 240;
  threshold?: number;
  trackVisibility?: boolean;
}) {
  const pathname = usePathname();
  const publicRoute = pathname === "/" || pathname === "/projects" || pathname?.startsWith("/projects/") === true;
  const shouldReveal = enabled && publicRoute;
  const element = useRef<HTMLDivElement>(null);
  const revealNow = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const target = element.current;
    if (!shouldReveal || !target) return;
    if (!("IntersectionObserver" in window) || typeof window.matchMedia !== "function") {
      if (trackVisibility) target.dataset.inViewport = "true";
      return () => { delete target.dataset.inViewport; };
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches && !trackVisibility) {
      return () => { delete target.dataset.inViewport; };
    }

    let observer: IntersectionObserver | null = null;
    let stopped = false;
    let hasRevealed = reduced.matches || target.contains(document.activeElement);
    const clear = (keepVisible = false) => {
      stopped = true;
      observer?.disconnect();
      delete target.dataset.reveal;
      if (trackVisibility) {
        if (keepVisible) target.dataset.inViewport = "true";
        else delete target.dataset.inViewport;
      }
      revealNow.current = null;
    };
    const onPreference = (event: MediaQueryListEvent) => {
      if (!event.matches) return;
      if (trackVisibility) {
        hasRevealed = true;
        delete target.dataset.reveal;
      } else clear(true);
    };
    const reveal = () => {
      if (stopped || hasRevealed) return;
      hasRevealed = true;
      target.dataset.reveal = "revealed";
      if (!trackVisibility) {
        stopped = true;
        observer?.disconnect();
      }
    };

    try {
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const meaningfullyVisible = entry.isIntersecting && entry.intersectionRatio > 0 && entry.intersectionRatio >= threshold;
          if (trackVisibility) target.dataset.inViewport = meaningfullyVisible ? "true" : "false";
          if (meaningfullyVisible) reveal();
        }
      }, { root: null, threshold, rootMargin: "0px" });

      const initialRatio = viewportIntersectionRatio(target);
      const initiallyVisible = initialRatio > 0 && initialRatio >= threshold;
      if (trackVisibility) target.dataset.inViewport = initiallyVisible ? "true" : "false";
      if (hasRevealed) {
        // Focused or reduced-motion content starts visible without an entrance.
      } else if (initiallyVisible) {
        hasRevealed = true;
        target.dataset.reveal = "initial";
      } else {
        target.dataset.reveal = "ready";
      }
      if (trackVisibility || !hasRevealed) observer.observe(target);
      const checkRestoredPosition = () => {
        if (stopped) return;
        const bounds = target.getBoundingClientRect();
        if (!trackVisibility && threshold === 0 && bounds.bottom <= 0) {
          clear();
          return;
        }
        const ratio = viewportIntersectionRatio(target);
        const meaningfullyVisible = ratio > 0 && ratio >= threshold;
        if (trackVisibility) target.dataset.inViewport = meaningfullyVisible ? "true" : "false";
        if (meaningfullyVisible) reveal();
      };
      if (!stopped && target.dataset.reveal === "ready") {
        window.addEventListener("pageshow", checkRestoredPosition);
        window.addEventListener("popstate", checkRestoredPosition);
        window.addEventListener("hashchange", checkRestoredPosition);
      }
      revealNow.current = () => {
        if (trackVisibility) {
          hasRevealed = true;
          delete target.dataset.reveal;
          target.dataset.inViewport = viewportIntersectionRatio(target) >= threshold ? "true" : "false";
        } else clear(true);
      };
      reduced.addEventListener("change", onPreference);
      return () => {
        window.removeEventListener("pageshow", checkRestoredPosition);
        window.removeEventListener("popstate", checkRestoredPosition);
        window.removeEventListener("hashchange", checkRestoredPosition);
        reduced.removeEventListener("change", onPreference);
        clear();
      };
    } catch {
      clear();
    }
  }, [shouldReveal, threshold, trackVisibility]);

  return (
    <div ref={element}
      className={"scroll-entrance " + (grouped ? "scroll-entrance-grouped " : "") + className}
      data-initial-delay={initialDelay}
      data-track-visibility={trackVisibility ? "true" : undefined}
      onFocusCapture={() => revealNow.current?.()}>
      {children}
    </div>
  );
}

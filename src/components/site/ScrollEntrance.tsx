"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export default function ScrollEntrance({ children, className = "", grouped = false, enabled = true, initialDelay = 0 }: {
  children: ReactNode;
  className?: string;
  grouped?: boolean;
  enabled?: boolean;
  initialDelay?: 0 | 80 | 160 | 240;
}) {
  const pathname = usePathname();
  const publicRoute = pathname === "/" || pathname === "/projects" || pathname?.startsWith("/projects/") === true;
  const shouldReveal = enabled && publicRoute;
  const element = useRef<HTMLDivElement>(null);
  const revealNow = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const target = element.current;
    if (!shouldReveal || !target || !("IntersectionObserver" in window) || typeof window.matchMedia !== "function") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || target.contains(document.activeElement)) return;

    let observer: IntersectionObserver | null = null;
    let stopped = false;
    const clear = () => {
      stopped = true;
      observer?.disconnect();
      delete target.dataset.reveal;
      revealNow.current = null;
    };
    const onPreference = (event: MediaQueryListEvent) => {
      if (event.matches) clear();
    };
    const reveal = () => {
      if (stopped) return;
      stopped = true;
      observer?.disconnect();
      target.dataset.reveal = "revealed";
    };

    try {
      const bounds = target.getBoundingClientRect();
      const height = window.innerHeight;
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) reveal();
      }, { root: null, threshold: 0, rootMargin: "0px" });

      if (bounds.top < height && bounds.bottom > 0) {
        target.dataset.reveal = "initial";
      } else {
        observer.observe(target);
        target.dataset.reveal = "ready";
      }
      const checkRestoredPosition = () => {
        if (stopped) return;
        const current = target.getBoundingClientRect();
        if (current.bottom <= 0) clear();
        else if (current.top < window.innerHeight) reveal();
      };
      if (!stopped && target.dataset.reveal === "ready") {
        window.addEventListener("pageshow", checkRestoredPosition);
        window.addEventListener("popstate", checkRestoredPosition);
        window.addEventListener("hashchange", checkRestoredPosition);
      }
      revealNow.current = clear;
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
  }, [shouldReveal]);

  return (
    <div ref={element}
      className={"scroll-entrance " + (grouped ? "scroll-entrance-grouped " : "") + className}
      data-initial-delay={initialDelay}
      onFocusCapture={() => revealNow.current?.()}>
      {children}
    </div>
  );
}

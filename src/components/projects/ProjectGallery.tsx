"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Pause, Play } from "lucide-react";
import ProjectCover from "./ProjectCover";
import type { ProjectImage } from "@/types/public-project";

type GalleryState = {
  shown: number;
  requested: number;
  previous: number | null;
  direction: "forward" | "backward";
  failed: boolean;
  requestId: number;
};
type PlaybackMode = "auto" | "paused" | "playing";

const initialGallery: GalleryState = { shown: 0, requested: 0, previous: null, direction: "forward", failed: false, requestId: 0 };

export default function ProjectGallery({ images }: { images: readonly ProjectImage[] }) {
  const listKey = JSON.stringify(images.map(({ src, alt, caption, width, height }) => [src, alt, caption, width, height]));
  const [gallery, setGallery] = useState<GalleryState>(initialGallery);
  const [playbackMode, setPlaybackMode] = useState<PlaybackMode>("auto");
  const [reducedMotion, setReducedMotion] = useState(true);
  const [documentVisible, setDocumentVisible] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const shownRef = useRef(0);
  const requestedRef = useRef(0);
  const requestIdRef = useRef(0);
  const userRequestIdRef = useRef<number | null>(null);
  const mountedRef = useRef(false);
  const listKeyRef = useRef(listKey);
  const reducedMotionRef = useRef(true);
  const failedAutomaticRef = useRef(new Set<number>());
  const advanceRef = useRef<() => void>(() => {});
  const thumbnailStripRef = useRef<HTMLDivElement>(null);
  const thumbnailRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  const count = images.length;
  const shown = count ? gallery.shown % count : 0;
  const requested = count ? gallery.requested % count : 0;
  const wantsPlayback = count > 1 && (playbackMode === "playing" || (playbackMode === "auto" && !reducedMotion));
  const timerEnabled = wantsPlayback && documentVisible;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotionRef.current = media.matches;
      setReducedMotion(media.matches);
      if (media.matches) setGallery((current) => current.previous === null ? current : { ...current, previous: null });
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const update = () => setDocumentVisible(document.visibilityState === "visible");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  useEffect(() => {
    if (listKeyRef.current === listKey) return;
    listKeyRef.current = listKey;
    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    userRequestIdRef.current = null;
    shownRef.current = 0;
    requestedRef.current = 0;
    failedAutomaticRef.current.clear();
    thumbnailRefs.current = [];
    setGallery({ ...initialGallery, requestId });
    setAnnouncement("");
  }, [listKey]);

  function requestScreenshot(index: number, userInitiated: boolean, direction: "forward" | "backward", automatic = false) {
    if (!count) return;
    const next = (index + count) % count;
    if (!automatic) failedAutomaticRef.current.delete(next);
    if (next === requestedRef.current && next !== shownRef.current) {
      if (userInitiated) userRequestIdRef.current = requestIdRef.current;
      return;
    }

    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    userRequestIdRef.current = userInitiated && next !== shownRef.current ? requestId : null;
    requestedRef.current = next;
    setGallery((current) => ({ ...current, requested: next, previous: null, direction, failed: false, requestId }));
    if (userInitiated && next === shownRef.current) setAnnouncement(`Screenshot ${next + 1} of ${count} selected.`);
  }

  function advanceAutomatically() {
    if (count < 2 || requestedRef.current !== shownRef.current) return;
    const start = requestedRef.current;
    for (let offset = 1; offset < count; offset += 1) {
      const next = (start + offset) % count;
      if (!failedAutomaticRef.current.has(next)) {
        requestScreenshot(next, false, "forward", true);
        return;
      }
    }
  }

  useEffect(() => {
    advanceRef.current = advanceAutomatically;
  });

  useEffect(() => {
    if (!timerEnabled || count < 2) return;
    const timer = window.setInterval(() => advanceRef.current(), 5000);
    return () => window.clearInterval(timer);
  }, [timerEnabled, count, listKey]);

  useEffect(() => {
    if (!count) return;
    const strip = thumbnailStripRef.current;
    const thumbnail = thumbnailRefs.current[shown];
    if (!strip || !thumbnail) return;
    const stripRect = strip.getBoundingClientRect();
    const thumbnailRect = thumbnail.getBoundingClientRect();
    const visibleLeft = stripRect.left + strip.clientLeft;
    const visibleRight = visibleLeft + strip.clientWidth;
    const delta = thumbnailRect.left < visibleLeft
      ? thumbnailRect.left - visibleLeft
      : thumbnailRect.right > visibleRight ? thumbnailRect.right - visibleRight : 0;
    if (delta) strip.scrollBy({ left: delta, behavior: reducedMotion ? "auto" : "smooth" });
  }, [shown, listKey, reducedMotion, count]);

  function loaded(index: number, requestId: number) {
    if (!mountedRef.current || requestId !== requestIdRef.current || index !== requestedRef.current || index === shownRef.current) return;
    const previous = shownRef.current;
    shownRef.current = index;
    if (userRequestIdRef.current === requestId) {
      userRequestIdRef.current = null;
      setAnnouncement(`Screenshot ${index + 1} of ${count} selected.`);
    }
    setGallery((current) => ({
      ...current,
      shown: index,
      requested: index,
      previous: reducedMotionRef.current ? null : previous,
      failed: false,
    }));
  }

  function failed(index: number, requestId: number) {
    if (!mountedRef.current || requestId !== requestIdRef.current || index !== requestedRef.current) return;
    failedAutomaticRef.current.add(index);
    if (userRequestIdRef.current === requestId) userRequestIdRef.current = null;
    requestIdRef.current += 1;
    const nextRequestId = requestIdRef.current;
    requestedRef.current = shownRef.current;
    setGallery((current) => ({ ...current, requested: shownRef.current, previous: null, failed: true, requestId: nextRequestId }));
  }

  function finishTransition(requestId: number) {
    if (!mountedRef.current || requestId !== requestIdRef.current) return;
    setGallery((current) => current.previous === null ? current : { ...current, previous: null });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (!(event.target instanceof HTMLElement)) return;
    if (event.target.isContentEditable || event.target.closest("input, textarea, select, [contenteditable='true'], a")) return;
    const button = event.target.closest("button");
    if (button && !button.hasAttribute("data-gallery-control")) return;
    if (count < 2 || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    event.preventDefault();
    const direction = event.key === "ArrowRight" ? "forward" : "backward";
    const offset = direction === "forward" ? 1 : -1;
    requestScreenshot(requestedRef.current + offset, true, direction);
  }

  if (!count) return null;

  const currentRequestId = gallery.requestId;
  const pending = requested !== shown;
  const displayed = images[shown];

  return (
    <section aria-labelledby="screenshots-heading" className="mt-12" onKeyDown={handleKeyDown}>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 id="screenshots-heading" className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">Screenshots</h2>
        {count > 1 && <button
          type="button"
          data-gallery-control
          aria-label={wantsPlayback ? "Pause screenshot slideshow" : "Play screenshot slideshow"}
          aria-pressed={wantsPlayback}
          onClick={() => {
            if (wantsPlayback) setPlaybackMode("paused");
            else {
              failedAutomaticRef.current.clear();
              setPlaybackMode("playing");
            }
          }}
          className="motion-control inline-flex min-h-11 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium text-muted hover:bg-secondary hover:text-foreground"
        >
          {wantsPlayback ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {wantsPlayback ? "Pause" : "Play"}
        </button>}
      </div>
      <div className="gallery-stage">
        {gallery.previous !== null && <div
          key={`outgoing-${gallery.previous}-${currentRequestId}`}
          aria-hidden="true"
          data-direction={gallery.direction}
          className="gallery-layer gallery-exit"
          onAnimationEnd={(event) => { if (event.target === event.currentTarget) finishTransition(currentRequestId); }}
        >
          <ProjectCover image={images[gallery.previous]} sizes="(max-width: 767px) 100vw, 80vw" shadow="subtle" />
        </div>}
        <div
          key={`shown-${shown}`}
          data-direction={gallery.direction}
          className={gallery.previous !== null ? "gallery-layer gallery-enter" : "gallery-layer"}
          onAnimationEnd={(event) => { if (event.target === event.currentTarget && gallery.previous !== null) finishTransition(currentRequestId); }}
        >
          <ProjectCover image={displayed} sizes="(max-width: 767px) 100vw, 80vw" shadow="subtle" />
        </div>
        {pending && <div key={`pending-${requested}-${currentRequestId}`} aria-hidden="true" className="gallery-layer gallery-pending">
          <ProjectCover
            image={images[requested]}
            sizes="(max-width: 767px) 100vw, 80vw"
            shadow="subtle"
            onLoad={() => loaded(requested, currentRequestId)}
            onError={() => failed(requested, currentRequestId)}
          />
        </div>}
      </div>
      <span className="sr-only" aria-live="off">Screenshot {shown + 1} of {count}</span>
      <span role="status" aria-live="polite" className="sr-only">{announcement}</span>
      {gallery.failed && <p role="status" aria-live="polite" className="mt-3 text-sm text-muted">Could not load that screenshot. Please try again.</p>}
      {displayed.caption && <p className="mt-3 text-sm text-muted">{displayed.caption}</p>}
      {count > 1 && <div
        ref={thumbnailStripRef}
        role="group"
        aria-label="Choose a screenshot"
        className="gallery-thumbnails mt-4 flex w-full flex-nowrap gap-2 overflow-x-auto overscroll-x-contain pb-2 touch-pan-x"
      >
        {images.map((image, position) => <button
          key={image.src + "-" + position}
          ref={(element) => { thumbnailRefs.current[position] = element; }}
          type="button"
          data-gallery-control
          aria-label={`Show screenshot ${position + 1}${image.alt ? `: ${image.alt}` : ""}`}
          aria-pressed={shown === position}
          onClick={() => requestScreenshot(position, true, position < shown ? "backward" : "forward")}
          className={`motion-control relative min-h-11 w-16 shrink-0 rounded-md border-2 sm:w-20 ${shown === position ? "border-focus" : "border-transparent hover:border-border"}`}
        >
          <ProjectCover image={image} decorative sizes="80px" shadow="none" />
        </button>)}
      </div>}
    </section>
  );
}

"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ProjectCover from "./ProjectCover";
import type { ProjectImage } from "@/types/public-project";

type GalleryState = {
  shown: number;
  requested: number;
  previous: number | null;
  failed: boolean;
};

export default function ProjectGallery({ images }: { images: readonly ProjectImage[] }) {
  const [gallery, setGallery] = useState<GalleryState>({ shown: 0, requested: 0, previous: null, failed: false });
  if (!images.length) return null;

  const shown = gallery.shown % images.length;
  const requested = gallery.requested % images.length;
  const previous = gallery.previous === null ? null : gallery.previous % images.length;
  const layers = [...new Set([previous, shown, requested].filter((index): index is number => index !== null))];
  const select = (index: number) => setGallery((current) => ({
    ...current, requested: index, previous: null, failed: false,
  }));
  const move = (offset: number) => setGallery((current) => ({
    ...current, requested: (current.requested + offset + images.length) % images.length, previous: null, failed: false,
  }));

  function loaded(index: number) {
    setGallery((current) => {
      if (current.requested !== index || current.shown === index) return current;
      return { shown: index, requested: index, previous: current.shown, failed: false };
    });
  }
  function failed(index: number) {
    setGallery((current) => current.requested !== index ? current : {
      ...current, requested: current.shown, previous: null, failed: true,
    });
  }

  return (
    <section aria-labelledby="screenshots-heading" className="mt-12" onKeyDown={(event) => {
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName))) return;
      if (images.length > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
      <h2 id="screenshots-heading" className="mb-5 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">Screenshots</h2>
      <div className="gallery-stage">
        {layers.map((position) => {
          const pending = position === requested && position !== shown;
          const visible = position === shown;
          return (
            <div key={position} aria-hidden={!visible} className={"gallery-layer " + (pending ? "gallery-pending" : visible && previous !== null ? "gallery-appear" : "")}>
              <ProjectCover image={images[position]} sizes="(max-width: 767px) 100vw, 80vw" shadow="subtle"
                onLoad={pending ? () => loaded(position) : undefined}
                onError={pending ? () => failed(position) : undefined} />
            </div>
          );
        })}
      </div>
      <span role="status" className={gallery.failed ? "mt-3 block text-sm text-muted" : "sr-only"}>
        {gallery.failed ? "Could not load that screenshot. Please try again." : requested !== shown ? "Loading screenshot." : "Screenshot " + (shown + 1) + " of " + images.length}
      </span>
      {images[shown].caption && <p className="mt-3 text-sm text-muted">{images[shown].caption}</p>}
      {images.length > 1 && <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)} className="motion-control grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowLeft size={18} aria-hidden="true" /></button>
        <button type="button" aria-label="Next screenshot" onClick={() => move(1)} className="motion-control grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowRight size={18} aria-hidden="true" /></button>
        <div className="flex flex-wrap gap-2 sm:ml-3">
          {images.map((image, position) => <button key={image.src + "-" + position} type="button" aria-label={"Show screenshot " + (position + 1) + ": " + image.alt} aria-pressed={requested === position} onClick={() => select(position)} className={"motion-control relative min-h-11 w-16 overflow-hidden rounded-md border-2 sm:w-20 " + (requested === position ? "border-focus ring-1 ring-focus" : "border-border hover:border-muted")}>
            <ProjectCover image={image} decorative sizes="80px" shadow="none" />
          </button>)}
        </div>
      </div>}
    </section>
  );
}

"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import ProjectCover from "./ProjectCover";
import type { ProjectImage } from "@/types/public-project";

export default function ProjectGallery({ images }: { images: readonly ProjectImage[] }) {
  const [index, setIndex] = useState(0);
  if (!images.length) return null;
  const active = index % images.length;
  const move = (offset: number) => setIndex((current) => (current + offset + images.length) % images.length);
  return (
    <section aria-labelledby="screenshots-heading" className="mt-12" onKeyDown={(event) => {
      if (images.length > 1 && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
      <h2 id="screenshots-heading" className="mb-5 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">Screenshots</h2>
      <div aria-live="polite"><ProjectCover image={images[active]} sizes="(max-width: 767px) 100vw, 80vw" /></div>
      {images.length > 1 && <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" aria-label="Previous screenshot" onClick={() => move(-1)} className="grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowLeft size={18} aria-hidden="true" /></button>
        <button type="button" aria-label="Next screenshot" onClick={() => move(1)} className="grid size-11 place-items-center rounded-md border border-border hover:bg-secondary"><ArrowRight size={18} aria-hidden="true" /></button>
        <div className="flex flex-wrap gap-2 sm:ml-3">
          {images.map((image, position) => <button key={`${image.src}-${position}`} type="button" aria-label={`Show screenshot ${position + 1}: ${image.alt}`} aria-pressed={active === position} onClick={() => setIndex(position)} className={`relative w-16 overflow-hidden rounded-md border-2 sm:w-20 ${active === position ? "border-focus ring-1 ring-focus" : "border-border"}`}>
            <ProjectCover image={image} decorative sizes="80px" />
          </button>)}
        </div>
      </div>}
    </section>
  );
}


"use client";

import Image from "next/image";
import { UserRound } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import ScrollEntrance from "@/components/site/ScrollEntrance";

const ABOUT_PHOTO_SRC = "/about.jpg";

const toolIcons = [
  { id: "ts", label: "TypeScript" },
  { id: "js", label: "JavaScript" },
  { id: "react", label: "React" },
  { id: "nextjs", label: "Next.js" },
  { id: "tailwind", label: "Tailwind CSS" },
  { id: "html", label: "HTML" },
  { id: "css", label: "CSS" },
  { id: "py", label: "Python" },
  { id: "django", label: "Django" },
  { id: "flask", label: "Flask" },
  { id: "mongodb", label: "MongoDB" },
  { id: "postgres", label: "PostgreSQL" },
  { id: "nodejs", label: "Node.js" },
  { id: "php", label: "PHP" },
  { id: "java", label: "Java" },
  { id: "cs", label: "C#" },
  { id: "dotnet", label: ".NET" },
  { id: "rust", label: "Rust" },
] as const;

function AboutPortrait() {
  const [unavailable, setUnavailable] = useState(false);
  return (
    <div className="about-photo-shadow relative aspect-square w-full rounded-xl">
      <div className="absolute inset-0 overflow-hidden rounded-xl">
        {unavailable ? (
          <div aria-hidden="true" className="flex size-full items-center justify-center text-muted/50">
            <UserRound size={56} strokeWidth={1.1} />
          </div>
        ) : (
          <Image
            src={ABOUT_PHOTO_SRC}
            alt="Candid portrait of Kian Fontillas"
            fill
            sizes="(max-width: 767px) min(78vw, 320px), (max-width: 1023px) min(42vw, 390px), (max-width: 1279px) 440px, 480px"
            className="object-cover object-[50%_38%] grayscale"
            onError={() => setUnavailable(true)}
          />
        )}
      </div>
    </div>
  );
}

function ToolIcon({ id, label, theme, duplicate }: {
  id: string;
  label: string;
  theme: "dark" | "light";
  duplicate: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const url = `https://skillicons.dev/icons?i=${id}&theme=${theme}`;
  return (
    <li className="tools-icon-slot">
      {failed ? (
        <>
          <span aria-hidden="true" className="tools-icon-image shrink-0" />
          {!duplicate && <span className="sr-only">{label}</span>}
        </>
      ) : (
        <Image
          src={url}
          alt={duplicate ? "" : label}
          aria-hidden={duplicate || undefined}
          width={64}
          height={64}
          unoptimized
          onError={() => setFailed(true)}
          className="tools-icon-shadow tools-icon-image shrink-0 object-contain"
        />
      )}
    </li>
  );
}

function ToolSequence({ theme, duplicate }: { theme: "dark" | "light"; duplicate: boolean }) {
  return (
    <ul className="tools-carousel-sequence" aria-label={duplicate ? undefined : "Technology tools"} aria-hidden={duplicate || undefined} inert={duplicate}>
      {toolIcons.map((tool) => <ToolIcon key={`${tool.id}-${duplicate ? "copy" : "main"}`} {...tool} theme={theme} duplicate={duplicate} />)}
    </ul>
  );
}

export default function AboutTools() {
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const [dragging, setDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ pointerId: number; startX: number; scrollLeft: number } | null>(null);

  useEffect(() => {
    const syncTheme = () => setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  const startDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    const viewport = event.currentTarget;
    dragRef.current = { pointerId: event.pointerId, startX: event.clientX, scrollLeft: viewport.scrollLeft };
    viewport.setPointerCapture(event.pointerId);
    setDragging(true);
  };
  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.currentTarget.scrollLeft = drag.scrollLeft - (event.clientX - drag.startX);
    event.preventDefault();
  };
  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    dragRef.current = null;
    setDragging(false);
  };
  const browseWithKeyboard = (event: KeyboardEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    viewport.scrollBy({ left: (event.key === "ArrowRight" ? 1 : -1) * Math.max(120, viewport.clientWidth * 0.65), behavior: "auto" });
  };

  return (
    <section id="about" aria-labelledby="about-heading" className="public-section-space">
      <ScrollEntrance grouped threshold={0.4}>
        <div className="scroll-group public-container">
          <div className="grid items-center gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-12 lg:gap-20">
            <div className="w-full max-w-[320px] md:max-w-[390px] lg:max-w-[440px] xl:max-w-[480px]">
              <AboutPortrait />
            </div>
            <div className="min-w-0">
              <h2 id="about-heading" className="text-[clamp(1.8rem,3vw,2.5rem)] font-semibold tracking-[-0.03em]">About me</h2>
              <p className="mt-6 max-w-[58ch] text-lg leading-8 text-muted lg:text-xl lg:leading-9">
                I’m a software developer who likes making software easier to use. I work across interfaces, APIs, and databases, and I enjoy connecting those parts into a product that feels clear and reliable. I pay close attention to how people move through a task, what information they need, and whether the next step makes sense.
              </p>
            </div>
          </div>
        </div>
      </ScrollEntrance>

      <ScrollEntrance grouped threshold={0.4} trackVisibility>
        <div className="scroll-group public-container public-subsection-space-top">
          <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">Tools I use</h3>
            <p className="text-sm text-muted">Swipe or drag to browse</p>
          </div>
          <div
            ref={viewportRef}
            className={`tools-carousel-viewport mt-6 ${dragging ? "is-dragging" : ""}`}
            role="region"
            aria-label="Technology icons. Use the left and right arrow keys to browse."
            tabIndex={0}
            onKeyDown={browseWithKeyboard}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
          >
            <div className="tools-carousel-track">
              <ToolSequence theme={theme} duplicate={false} />
              <ToolSequence theme={theme} duplicate />
            </div>
          </div>
        </div>
      </ScrollEntrance>
    </section>
  );
}

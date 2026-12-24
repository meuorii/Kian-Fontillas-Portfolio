import Image from "next/image";
import type { ReactNode } from "react";
import type { ProjectImage } from "@/types/public-project";

export default function ProjectCover({ image, decorative = false, sizes = "(max-width: 767px) 100vw, 50vw", onLoad, onError, shadow = "default", children }: {
  image?: ProjectImage;
  decorative?: boolean;
  sizes?: string;
  onLoad?: () => void;
  onError?: () => void;
  shadow?: "default" | "subtle" | "none";
  children?: ReactNode;
}) {
  const aspectRatio = image && typeof image.width === "number" && typeof image.height === "number"
    && Number.isFinite(image.width) && Number.isFinite(image.height) && image.width > 0 && image.height > 0
    ? image.width / image.height : 16 / 10;
  const maxWidth = `${Math.min(100, (aspectRatio / (16 / 10)) * 100)}%`;
  const shadowClass = shadow === "none" ? "" : shadow === "subtle" ? "project-image-shadow-subtle" : "project-image-shadow";

  return (
    <div className="relative flex aspect-[16/10] items-center justify-center">
      {image ? (
        <div
          className={`project-image-viewport relative h-auto w-full shrink-0 ${shadowClass}`}
          style={{ aspectRatio, maxWidth }}
        >
          <div className="project-image-viewport absolute inset-0 overflow-hidden">
            <Image src={image.src} alt={decorative ? "" : image.alt} fill sizes={sizes} onLoad={onLoad} onError={onError}
              className="object-contain" />
            {children}
          </div>
        </div>
      ) : <div className="project-image-viewport relative flex size-full items-center justify-center overflow-hidden text-sm text-muted">
        Cover unavailable
        {children}
      </div>}
    </div>
  );
}


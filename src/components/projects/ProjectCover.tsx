import Image from "next/image";
import type { ProjectImage } from "@/types/public-project";

export default function ProjectCover({ image, decorative = false, sizes = "(max-width: 767px) 100vw, 50vw", onLoad, onError }: {
  image?: ProjectImage;
  decorative?: boolean;
  sizes?: string;
  onLoad?: () => void;
  onError?: () => void;
}) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-secondary">
      {image ? (
        <Image src={image.src} alt={decorative ? "" : image.alt} fill sizes={sizes} onLoad={onLoad} onError={onError}
          className="object-contain transition-transform duration-[var(--motion-base)] ease-[var(--ease-motion)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[.99]" />
      ) : <div className="flex size-full items-center justify-center text-sm text-muted">Cover unavailable</div>}
    </div>
  );
}


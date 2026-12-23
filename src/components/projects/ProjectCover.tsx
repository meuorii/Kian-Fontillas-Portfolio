import Image from "next/image";
import type { ProjectImage } from "@/types/public-project";

export default function ProjectCover({ image, decorative = false, sizes = "(max-width: 767px) 100vw, 50vw" }: {
  image?: ProjectImage;
  decorative?: boolean;
  sizes?: string;
}) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-secondary">
      {image ? (
        <Image src={image.src} alt={decorative ? "" : image.alt} fill sizes={sizes}
          unoptimized={image.src.startsWith("https://")}
          className="object-contain transition-transform duration-200 [@media(hover:hover)]:group-hover:scale-[1.02]" />
      ) : <div className="flex size-full items-center justify-center text-sm text-muted">Cover unavailable</div>}
    </div>
  );
}


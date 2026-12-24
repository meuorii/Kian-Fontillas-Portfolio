"use client";

import Image from "next/image";
import { useState } from "react";
import { findTechnology, technologyIconUrl } from "@/data/technology-catalog";

export default function TechnologyIcon({ name, size = 24 }: { name: string; size?: number }) {
  const technology = findTechnology(name);
  const [failed, setFailed] = useState(false);
  const iconUrl = technology ? technologyIconUrl(technology) : undefined;

  if (!iconUrl || failed) {
    return <span aria-hidden="true" className="inline-grid shrink-0 place-items-center rounded-md border border-border bg-surface font-semibold text-muted" style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size * 0.48)) }}>
      {technology?.label.trim().charAt(0).toUpperCase() || name.trim().charAt(0).toUpperCase() || "?"}
    </span>;
  }

  return <Image
    src={iconUrl}
    alt=""
    aria-hidden="true"
    width={size}
    height={size}
    unoptimized
    onError={() => setFailed(true)}
    className="shrink-0 rounded-md"
  />;
}

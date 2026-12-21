"use client";

import Image from "next/image";
import { photos, type PhotoId } from "@/data/photos";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** Picture filling its (relative) parent. Zooms slowly with a hovered `group/photo`. */
export function Photo({ id, sizes, className, decorative = false, eager = false }: { id: PhotoId; sizes: string; className?: string; decorative?: boolean; eager?: boolean }) {
  const p = photos[id];
  const alt = useT(p.alt);
  return (
    <Image
      src={`/images/photos/${id}.jpg`}
      alt={decorative ? "" : alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      style={{ objectPosition: p.focus }}
      className={cn("object-cover transition-transform duration-[1400ms] ease-[var(--ease-expo)]", className)}
    />
  );
}

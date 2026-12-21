"use client";

import Image from "next/image";
import { useInView } from "@/hooks/useInView";
import { WolfMark } from "@/components/brand/WolfMark";
import { site, siteText } from "@/data/site";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** Founder portrait: an editorial mask reveal and a quiet caption. */
export function Portrait({ alt, className }: { alt: string; className?: string }) {
  const { role } = useT(siteText);
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.2 });
  const src = site.founder.portrait;
  return (
    <figure ref={ref} className={cn("relative", className)}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line bg-sunken">
        <div className="absolute inset-0 transition-[clip-path] duration-[1600ms] ease-[var(--ease-quart)]" style={{ clipPath: inView ? "inset(0 0 0 0)" : "inset(12% 12% 12% 12% round 28px)" }}>
          {src ? (
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(min-width: 1024px) 42vw, 100vw"
              className={cn("object-cover object-[50%_30%] transition-transform duration-[1800ms] ease-[var(--ease-expo)]", inView ? "scale-100" : "scale-110")}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <WolfMark size={80} crest className="text-fg/10" />
            </div>
          )}
        </div>
      </div>
      <figcaption className="relative mt-5 flex items-baseline justify-between gap-4">
        <span className="font-display text-xl tracking-[-0.01em]">{site.founder.name}</span>
        <span className="label text-right">{role}</span>
      </figcaption>
    </figure>
  );
}

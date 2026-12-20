"use client";

import Image from "next/image";
import { useInView } from "@/hooks/useInView";
import { WolfMark } from "@/components/brand/WolfMark";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";

/** Founder portrait: a soft gradient halo behind, an editorial mask reveal, a quiet caption. */
export function Portrait({ className }: { className?: string }) {
  const [ref, inView] = useInView<HTMLElement>({ threshold: 0.2 });
  const src = site.founder.portrait;
  return (
    <figure ref={ref} className={cn("relative", className)}>
      <div
        aria-hidden
        className="absolute -inset-[3%] -z-0 rounded-[2.5rem] opacity-90 blur-2xl sm:-inset-[8%]"
        style={{ background: "radial-gradient(55% 50% at 30% 30%, var(--g-3), transparent 70%), radial-gradient(55% 55% at 75% 70%, var(--g-4), transparent 70%), radial-gradient(40% 40% at 60% 20%, var(--g-5), transparent 70%)", animation: "drift 18s ease-in-out infinite" }}
      />
      <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line bg-sunken">
        <div className="absolute inset-0 transition-[clip-path] duration-[1600ms] ease-[var(--ease-quart)]" style={{ clipPath: inView ? "inset(0 0 0 0)" : "inset(12% 12% 12% 12% round 28px)" }}>
          {src ? (
            <Image
              src={src}
              alt={`Portrait of ${site.founder.name}`}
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
        <span className="label">{site.founder.role}</span>
      </figcaption>
    </figure>
  );
}

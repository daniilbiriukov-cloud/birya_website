"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { processSteps } from "@/data/process";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

/** Horizontal (desktop) / vertical (mobile) process diagram whose progress line fills on scroll. */
export function ProcessTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setReached(processSteps.length);
      return;
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        "[data-progress]",
        { scaleX: 0, scaleY: 0 },
        {
          scaleX: 1,
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            end: "bottom 55%",
            scrub: 0.6,
            onUpdate: (st) => setReached(Math.round(st.progress * processSteps.length)),
          },
        },
      );
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="relative">
      {/* rails */}
      <div aria-hidden className="absolute left-[11px] top-2 bottom-2 w-px bg-line md:left-0 md:right-0 md:top-[11px] md:bottom-auto md:h-px md:w-auto">
        <div data-progress className="h-full w-full origin-top bg-fg md:origin-left" />
      </div>
      <ol className="relative grid grid-cols-1 gap-10 md:grid-cols-6 md:gap-6">
        {processSteps.map((s, i) => {
          const on = i < reached;
          return (
            <li key={s.n} className="relative pl-10 md:pl-0 md:pt-12">
              <span
                aria-hidden
                className={cn(
                  "absolute left-0 top-0 flex size-[23px] items-center justify-center rounded-full border bg-bg transition-colors duration-500",
                  on ? "border-fg" : "border-line-strong",
                )}
              >
                <span className={cn("size-1.5 rounded-full transition-colors duration-500", on ? "bg-fg" : "bg-line-strong")} />
              </span>
              <p className="eyebrow">{s.n}</p>
              <h3 className={cn("mt-2 font-display text-2xl tracking-[-0.02em] transition-colors duration-500", on ? "text-fg" : "text-fg/50")}>
                {s.title}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{s.text}</p>
              <p className="mt-4 border-t border-line pt-3 text-[0.8125rem] leading-relaxed text-fg2">
                <span className="text-muted">You get: </span>
                {s.output}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

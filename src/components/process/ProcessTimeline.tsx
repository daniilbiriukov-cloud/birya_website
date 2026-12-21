"use client";

import { useEffect, useRef, useState } from "react";
import { processSteps } from "@/data/process";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const YOU_GET = { en: "You get: ", sl: "Dobite: ", ru: "Вы получаете: " };

/** Horizontal (desktop) / vertical (mobile) process diagram whose progress line fills on scroll. */
export function ProcessTimeline() {
  const steps = useT(processSteps);
  const youGet = useT(YOU_GET);
  const ref = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setReached(steps.length);
      return;
    }
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the diagram enters the lower quarter, 1 when its end passes the middle.
      const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height + vh * 0.2)));
      railRef.current?.style.setProperty("--p", p.toFixed(4));
      setReached(Math.round(p * steps.length));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [steps.length]);

  return (
    <div ref={ref} className="relative">
      {/* rails */}
      <div aria-hidden className="absolute left-[11px] top-2 bottom-2 w-px bg-line lg:left-0 lg:right-0 lg:top-[11px] lg:bottom-auto lg:h-px lg:w-auto">
        <div
          ref={railRef}
          className="h-full w-full origin-top bg-accent transition-transform duration-500 ease-out [transform:scaleY(var(--p,0))] motion-reduce:[transform:none] lg:origin-left lg:[transform:scaleX(var(--p,0))]"
        />
      </div>
      <ol className="relative grid grid-cols-1 gap-10 lg:grid-cols-6 lg:gap-5 xl:gap-6">
        {steps.map((s, i) => {
          const on = i < reached;
          return (
            <li key={i} className="relative pl-10 lg:pl-0 lg:pt-12">
              <span
                aria-hidden
                className={cn(
                  "absolute left-0 top-0 flex size-[23px] items-center justify-center rounded-full border bg-bg transition-colors duration-500",
                  on ? "border-accent" : "border-line-strong",
                )}
              >
                <span className={cn("size-1.5 rounded-full transition-colors duration-500", on ? "bg-accent" : "bg-line-strong")} />
              </span>
              <p className="eyebrow">{String(i + 1).padStart(2, "0")}</p>
              <h3 className={cn("mt-2 font-display text-2xl lg:text-[1.3rem] xl:text-2xl tracking-[-0.02em] transition-colors duration-500", on ? "text-fg" : "text-fg/60")}>
                {s.title}
              </h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{s.text}</p>
              <p className="mt-4 border-t border-line pt-3 text-[0.8125rem] leading-relaxed text-fg2">
                <span className="text-muted">{youGet}</span>
                {s.output}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

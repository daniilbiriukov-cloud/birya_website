"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** One shared observer marks elements as arrived; the motion itself is CSS (see "Reveal on scroll" in globals.css). */
let observer: IntersectionObserver | null = null;
function watch(el: HTMLElement) {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        // Also settle anything already scrolled past, e.g. after jumping to an anchor.
        if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
        (e.target as HTMLElement).dataset.in = "";
        observer?.unobserve(e.target);
      }
    },
    { rootMargin: "0px 0px -9% 0px" },
  );
  observer.observe(el);
  return () => observer?.unobserve(el);
}

function useArrival() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => (ref.current ? watch(ref.current) : undefined), []);
  return ref;
}

type RevealProps = {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  /** Seconds. */
  delay?: number;
  y?: number;
  /** Stagger direct children (seconds between them) instead of moving the wrapper. */
  stagger?: number;
  id?: string;
};

/** Fades and lifts content in when it enters the screen. */
export function Reveal({ children, as: Tag = "div", className, delay = 0, y = 26, stagger, id }: RevealProps) {
  const ref = useArrival();
  return (
    <Tag ref={ref} id={id} className={className} data-reveal={stagger ? "children" : "self"} style={{ "--delay": `${delay}s`, "--rise": `${y}px`, "--step": `${stagger ?? 0}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}

/** Masked line-by-line headline. Pass lines explicitly for precise editorial breaks. */
export function RevealLines({ lines, as: Tag = "h2", className, lineClassName, delay = 0, id }: { lines: ReactNode[]; as?: ElementType; className?: string; lineClassName?: string; delay?: number; id?: string }) {
  const ref = useArrival();
  return (
    <Tag ref={ref} id={id} className={className} data-lines="" style={{ "--delay": `${delay}s` } as CSSProperties}>
      {lines.map((line, i) => (
        <span key={i} className="-mx-[0.08em] -mb-[0.2em] block overflow-hidden px-[0.08em] pb-[0.2em]">
          <span data-line="" className={cn("block origin-left", lineClassName)} style={{ "--i": i } as CSSProperties}>
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}

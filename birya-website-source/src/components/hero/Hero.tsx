"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { GradientBackground } from "@/components/shaders/GradientBackground";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { gsap } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { smoothScrollTo } from "@/components/layout/SmoothScroll";
import { site } from "@/data/site";

const lineStyle = (i: number) => ({ "--i": i }) as React.CSSProperties;

const LINES: React.ReactNode[] = ["Engineering", "intelligence into", "business."];

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to("[data-hero-content]", {
        yPercent: -10,
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const toSolutions = (e: React.MouseEvent) => {
    const target = document.getElementById("solutions");
    if (!target) return;
    e.preventDefault();
    smoothScrollTo(target);
  };

  return (
    <section ref={rootRef} className="relative isolate flex h-[100svh] min-h-[660px] items-end overflow-hidden" aria-labelledby="hero-title">
      <GradientBackground eager />
      {/* soft hand-off into the page */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 bg-gradient-to-b from-transparent to-bg" />

      <div className="shell relative z-[3] pb-[clamp(3rem,9vh,6.5rem)] pt-36" data-hero-content>
        <div className="mb-[clamp(2rem,6vh,4.5rem)] flex flex-wrap items-center justify-between gap-4" data-hero-fade style={lineStyle(0)}>
          <p className="text-[0.875rem] text-fg2">
            <span className="font-medium text-fg">BIRYA®</span>
            <span className="mx-2 text-subtle">—</span>
            Independent technology engineering & AI consultancy
          </p>
          <p className="flex items-center gap-2 text-[0.875rem] text-fg2">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-positive/50" />
              <span className="relative inline-flex size-2 rounded-full bg-positive" />
            </span>
            {site.availability}
          </p>
        </div>

        <h1 id="hero-title" className="display-xl max-w-[12.5ch]">
          <span className="sr-only">Engineering intelligence into business.</span>
          {LINES.map((line, i) => (
            <span key={i} className="-mb-[0.1em] block overflow-hidden pb-[0.1em]" aria-hidden>
              <span className="hero-line block" style={lineStyle(i)}>
                {line}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
          <p className="lede max-w-[46ch] md:col-span-6 lg:col-span-5" data-hero-fade style={lineStyle(1)}>
            {site.intro}
          </p>
          <div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end lg:col-span-7" data-hero-fade style={lineStyle(2)}>
            <span onClickCapture={toSolutions}>
              <MagneticButton href="/#solutions">
                Explore our solutions <ArrowDown size={16} />
              </MagneticButton>
            </span>
            <MagneticButton href="/contact" variant="ghost">
              Start a conversation <ArrowUpRight size={16} />
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}

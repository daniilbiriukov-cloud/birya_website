"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Mark } from "@/components/ui/Mark";
import { smoothScrollTo } from "@/components/layout/SmoothScroll";
import { siteText } from "@/data/site";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { useLang, useT } from "@/i18n/client";
import type { Localized } from "@/i18n/config";
import { GearEmblem, WolfEmblem } from "./Emblems";

const order = (i: number) => ({ "--i": i }) as React.CSSProperties;

const LINES: Localized<React.ReactNode[]> = {
  en: [
    <>Engineering <GearEmblem /></>,
    <><Mark>intelligence</Mark> into</>,
    <><WolfEmblem /> business.</>,
  ],
  sl: [
    <>Vgrajujemo <GearEmblem /></>,
    <><Mark>inteligenco</Mark> v</>,
    <><WolfEmblem /> poslovanje.</>,
  ],
  ru: [
    <>Встраиваем <GearEmblem /></>,
    <Mark key="m">интеллект</Mark>,
    <><WolfEmblem /> в бизнес.</>,
  ],
};
const EXPLORE = { en: "See what we do", sl: "Poglejte, kaj počnemo", ru: "Что мы делаем" };

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const t = useT(siteText);
  const explore = useT(EXPLORE);
  const lines = LINES[useLang()];

  // The headline drifts up and dims as you leave, handing over to the next section.
  useEffect(() => {
    const content = contentRef.current;
    const root = rootRef.current;
    if (!content || !root || prefersReducedMotion()) return;
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / root.offsetHeight));
      content.style.transform = p ? `translate3d(0, ${(-p * 9).toFixed(2)}%, 0)` : "";
      content.style.opacity = p ? (1 - p * 0.9).toFixed(3) : "";
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <section ref={rootRef} className="relative flex h-[100svh] min-h-[640px]" aria-labelledby="hero-title">
      <div ref={contentRef} className="shell flex flex-1 flex-col items-center justify-center pb-10 pt-24 text-center">
        <h1 id="hero-title" className="font-display text-[clamp(2.9rem,min(8.6vw,16svh),10rem)] font-medium leading-[1.09] tracking-[-0.045em]">
          <span className="sr-only">{t.tagline}</span>
          {lines.map((line, i) => (
            <span key={i} className="-mx-[0.08em] -mb-[0.2em] block overflow-hidden px-[0.08em] pb-[0.2em]" aria-hidden>
              <span className="hero-line block" style={order(i)}>
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p className="mt-[clamp(1.75rem,4.5svh,3rem)] max-w-[46ch] text-balance text-[clamp(1.0625rem,1.45vw,1.3125rem)] leading-[1.55] text-fg" data-hero-fade style={order(1)}>
          {t.intro}
        </p>
        <div className="mt-[clamp(1.75rem,4svh,2.5rem)] flex flex-wrap items-center justify-center gap-3" data-hero-fade style={order(2)}>
          <Button
            href="/#solutions"
            icon="down"
            onClick={(e) => {
              const target = document.getElementById("solutions");
              if (!target) return;
              e.preventDefault();
              smoothScrollTo(target);
            }}
          >
            {explore}
          </Button>
          <Button href="/contact" variant="ghost">
            {t.talk}
          </Button>
        </div>
      </div>
    </section>
  );
}

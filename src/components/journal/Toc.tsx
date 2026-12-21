"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/articles";
import { smoothScrollTo } from "@/components/layout/SmoothScroll";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const TEXT = { en: "Contents", sl: "Vsebina", ru: "Содержание" };

/** Table of contents with active-section tracking. */
export function Toc({ headings }: { headings: Heading[] }) {
  const title = useT(TEXT);
  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);
  useEffect(() => {
    const els = headings.filter((h) => h.level === 2).map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
    // The last heading that has passed the upper third of the screen is the one being read.
    const update = () => setActive((els.findLast((el) => el.getBoundingClientRect().top < window.innerHeight * 0.33) ?? els[0])?.id ?? null);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [headings]);

  return (
    <nav aria-label={title}>
      <p className="mb-4 text-[0.875rem] font-semibold">{title}</p>
      <ol className="space-y-1 border-l border-line">
        {headings
          .filter((h) => h.level === 2)
          .map((h, i) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                onClick={(e) => {
                  const el = document.getElementById(h.id);
                  if (!el) return;
                  e.preventDefault();
                  smoothScrollTo(el);
                  history.replaceState(null, "", `#${h.id}`);
                }}
                className={cn(
                  "-ml-px flex gap-3 border-l py-1.5 pl-4 text-[0.8125rem] leading-snug transition-colors",
                  active === h.id ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg",
                )}
              >
                <span className={cn("text-[0.75rem] tabular-nums", active === h.id ? "text-accent" : "text-subtle")}>{String(i + 1).padStart(2, "0")}</span>
                {h.text}
              </a>
            </li>
          ))}
      </ol>
    </nav>
  );
}

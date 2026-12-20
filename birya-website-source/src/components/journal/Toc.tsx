"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/articles";
import { smoothScrollTo } from "@/components/layout/SmoothScroll";
import { cn } from "@/lib/utils";

/** Table of contents with active-section tracking. */
export function Toc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState<string | null>(headings[0]?.id ?? null);
  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [headings]);

  return (
    <nav aria-label="Table of contents">
      <p className="mb-4 text-[0.875rem] font-semibold">Contents</p>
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
                  active === h.id ? "border-fg text-fg" : "border-transparent text-muted hover:text-fg",
                )}
              >
                <span className="text-[0.75rem] tabular-nums text-subtle">{String(i + 1).padStart(2, "0")}</span>
                {h.text}
              </a>
            </li>
          ))}
      </ol>
    </nav>
  );
}

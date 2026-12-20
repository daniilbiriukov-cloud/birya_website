"use client";

import { useState } from "react";
import { techCategories, techLevels, type TechLevel } from "@/data/technologies";
import { cn } from "@/lib/utils";

const LEVEL_DOTS: Record<TechLevel, number> = { applied: 3, working: 2, exploring: 1 };

/** Interactive technology ecosystem with honest practice levels. */
export function TechEcosystem() {
  const [filter, setFilter] = useState<TechLevel | null>(null);
  const [focus, setFocus] = useState<{ name: string; note: string; level: TechLevel; cat: string } | null>(null);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by practice level">
          {(Object.keys(techLevels) as TechLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              aria-pressed={filter === lvl}
              onClick={() => setFilter((f) => (f === lvl ? null : lvl))}
              className={cn(
                "flex items-center gap-2 rounded-lg border px-3 py-1.5 text-[0.8125rem] transition-colors",
                filter === lvl ? "border-fg/40 bg-sunken font-medium text-fg" : "border-line text-fg2 hover:border-line-strong hover:text-fg",
              )}
            >
              <Dots n={LEVEL_DOTS[lvl]} />
              {techLevels[lvl].label}
            </button>
          ))}
        </div>
        <p className="max-w-sm text-[0.8125rem] leading-relaxed text-muted">
          Levels describe the founder&apos;s current hands-on practice — not production-scale delivery claims.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {techCategories.map((cat) => (
          <section key={cat.id} className="relative rounded-xl border border-line bg-elevated p-5" aria-labelledby={`tc-${cat.id}`}>
            <div className="mb-6 flex items-baseline justify-between">
              <h3 id={`tc-${cat.id}`} className="text-[1.0625rem] font-semibold tracking-[-0.01em]">
                {cat.name}
              </h3>
              <span className="text-[0.75rem] text-subtle">{cat.code}</span>
            </div>
            <ul className="space-y-1">
              {cat.items.map((t) => {
                const dim = filter && filter !== t.level;
                return (
                  <li key={t.name}>
                    <button
                      type="button"
                      onMouseEnter={() => setFocus({ ...t, cat: cat.code })}
                      onFocus={() => setFocus({ ...t, cat: cat.code })}
                      onMouseLeave={() => setFocus(null)}
                      onBlur={() => setFocus(null)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-[0.875rem] text-fg2 transition-all duration-300",
                        dim ? "opacity-25" : "opacity-100 hover:bg-sunken hover:text-fg",
                        focus?.name === t.name && focus.cat === cat.code && "bg-sunken text-fg",
                      )}
                    >
                      <span>{t.name}</span>
                      <Dots n={LEVEL_DOTS[t.level]} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-3 flex min-h-[3.25rem] items-center gap-4 rounded-xl border border-line bg-elevated px-5 py-3 text-[0.875rem]" aria-live="polite">
        {focus ? (
          <>
            <span className="text-muted">{focus.cat}</span>
            <span className="font-medium text-fg">{focus.name}</span>
            <span className="hidden text-muted sm:inline">— {focus.note}</span>
            <span className="ml-auto hidden text-muted md:inline">{techLevels[focus.level].label}</span>
          </>
        ) : (
          <span className="text-muted">Hover or focus a tool to see how I use it.</span>
        )}
      </div>
    </div>
  );
}

function Dots({ n }: { n: number }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("size-1.5 rounded-full", i < n ? "bg-fg/70" : "bg-line-strong")} />
      ))}
    </span>
  );
}

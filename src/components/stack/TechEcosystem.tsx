"use client";

import { useState } from "react";
import { TECH_LEVELS, type TechCategory, type TechLevel } from "@/data/technologies";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

const LEVEL_DOTS: Record<TechLevel, number> = { applied: 3, working: 2, exploring: 1 };
const TEXT = {
  en: {
    applied: "Applied professionally", working: "Working knowledge", exploring: "Exploring", filter: "Filter by practice level",
    note: "The levels describe my current hands-on practice, not production-scale delivery claims.", hint: "Point at a tool to see how I use it.",
  },
  sl: {
    applied: "Poklicna raba", working: "Delovno znanje", exploring: "Raziskujem", filter: "Filter po ravni znanja",
    note: "Ravni opisujejo mojo trenutno praktično rabo, ne obljub o velikih produkcijskih projektih.", hint: "Pokažite na orodje in videli boste, kako ga uporabljam.",
  },
  ru: {
    applied: "В профессиональной работе", working: "Рабочие знания", exploring: "Исследую", filter: "Фильтр по уровню",
    note: "Уровни описывают мою текущую практику, а не обещания крупных промышленных внедрений.", hint: "Наведите на инструмент, чтобы увидеть, как я его использую.",
  },
};

/** Interactive technology ecosystem with honest practice levels. */
export function TechEcosystem({ categories }: { categories: TechCategory[] }) {
  const t = useT(TEXT);
  const [filter, setFilter] = useState<TechLevel | null>(null);
  const [focus, setFocus] = useState<{ name: string; note: string; level: TechLevel; cat: string } | null>(null);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.filter}>
          {TECH_LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              aria-pressed={filter === lvl}
              onClick={() => setFilter((f) => (f === lvl ? null : lvl))}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[0.8125rem] transition-colors duration-300",
                filter === lvl ? "border-accent-fill bg-accent-fill font-medium text-on-accent" : "border-line-strong bg-bg/50 text-fg2 hover:border-accent hover:text-fg",
              )}
            >
              <Dots n={LEVEL_DOTS[lvl]} on={filter === lvl} />
              {t[lvl]}
            </button>
          ))}
        </div>
        <p className="max-w-sm text-[0.8125rem] leading-relaxed text-muted">{t.note}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {categories.map((cat) => (
          <section key={cat.id} className="relative rounded-2xl border border-line bg-elevated p-5" aria-labelledby={`tc-${cat.id}`}>
            <h3 id={`tc-${cat.id}`} className="mb-5 text-[1.0625rem] font-semibold leading-snug tracking-[-0.01em]">
              {cat.name}
            </h3>
            <ul className="space-y-1">
              {cat.items.map((item) => {
                const dim = filter && filter !== item.level;
                return (
                  <li key={item.name}>
                    <button
                      type="button"
                      onMouseEnter={() => setFocus({ ...item, cat: cat.id })}
                      onFocus={() => setFocus({ ...item, cat: cat.id })}
                      onMouseLeave={() => setFocus(null)}
                      onBlur={() => setFocus(null)}
                      className={cn(
                        "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-[0.875rem] text-fg2 transition-all duration-300",
                        dim ? "opacity-25" : "opacity-100 hover:bg-sunken hover:text-fg",
                        focus?.name === item.name && focus.cat === cat.id && "bg-sunken text-fg",
                      )}
                    >
                      <span>{item.name}</span>
                      <Dots n={LEVEL_DOTS[item.level]} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      <div className="mt-3 flex min-h-[3.25rem] items-center gap-4 rounded-2xl border border-line bg-elevated px-5 py-3 text-[0.875rem]" aria-live="polite">
        {focus ? (
          <>
            <span className="font-medium text-fg">{focus.name}</span>
            <span className="hidden text-muted sm:inline">{focus.note}</span>
            <span className="ml-auto hidden text-muted md:inline">{t[focus.level]}</span>
          </>
        ) : (
          <span className="text-muted">{t.hint}</span>
        )}
      </div>
    </div>
  );
}

function Dots({ n, on = false }: { n: number; on?: boolean }) {
  return (
    <span className="flex gap-1" aria-hidden>
      {[0, 1, 2].map((i) => (
        <span key={i} className={cn("size-1.5 rounded-full", on ? (i < n ? "bg-on-accent" : "bg-on-accent/35") : i < n ? "bg-accent" : "bg-line-strong")} />
      ))}
    </span>
  );
}

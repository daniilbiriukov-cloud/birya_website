"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Plus } from "lucide-react";
import { solutions } from "@/data/solutions";
import { projects } from "@/data/projects";
import { SolutionVisual } from "./SolutionVisual";
import { Chip } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Editorial service rows. Each opens into: problem → why it matters → what we deliver →
 * a practical example → an illustration, with technologies kept as secondary detail.
 */
export function SolutionsExplorer({ defaultOpen = 0 }: { defaultOpen?: number | null }) {
  const [open, setOpen] = useState<number | null>(defaultOpen);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const sync = () => {
      const i = solutions.findIndex((s) => `#${s.id}` === window.location.hash);
      if (i >= 0) setOpen(i);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  return (
    <div className="border-t border-line">
      {solutions.map((s, i) => {
        const isOpen = open === i;
        const study = projects.find((p) => p.slug === s.caseStudy);
        return (
          <div key={s.id} id={s.id} className="scroll-mt-28 border-b border-line">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`svc-${s.id}`}
                onClick={() => setOpen(isOpen ? null : i)}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className="group/row grid w-full grid-cols-[2.5rem_1fr_auto] items-start gap-4 py-7 text-left md:grid-cols-[4rem_minmax(0,5fr)_minmax(0,5fr)_auto] md:items-center md:gap-8 md:py-9"
              >
                <span className={cn("eyebrow pt-2 transition-colors md:pt-0", (isOpen || hover === i) && "text-fg")}>{s.number}</span>
                <span className="font-display text-[clamp(1.45rem,2.6vw,2.25rem)] font-medium leading-[1.1] tracking-[-0.025em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/row:translate-x-1">
                  {s.title}
                </span>
                <span className="hidden text-[0.98rem] leading-relaxed text-muted md:block">{s.summary}</span>
                <span
                  className={cn(
                    "mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 ease-[var(--ease-expo)] md:mt-0",
                    isOpen ? "rotate-45 border-fg bg-fg text-bg" : "border-line-strong text-fg group-hover/row:border-fg",
                  )}
                  aria-hidden
                >
                  <Plus size={16} />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={`svc-${s.id}`}
                  role="region"
                  aria-label={s.title}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.6, ease }}
                  className="overflow-hidden"
                >
                  <div className="grid grid-cols-1 gap-10 pb-12 md:grid-cols-[4rem_1fr] md:gap-8">
                    <div className="hidden md:block" />
                    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                      <div className="lg:col-span-7">
                        <p className="text-[1.125rem] leading-relaxed text-fg md:hidden">{s.summary}</p>
                        <dl className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                          <div>
                            <dt className="label mb-2">The problem</dt>
                            <dd className="text-[0.98rem] leading-relaxed text-fg2">{s.problem}</dd>
                          </div>
                          <div>
                            <dt className="label mb-2">Why it matters</dt>
                            <dd className="text-[0.98rem] leading-relaxed text-fg2">{s.why}</dd>
                          </div>
                          <div className="sm:col-span-2">
                            <dt className="label mb-3">What BIRYA delivers</dt>
                            <dd>
                              <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                {s.deliver.map((d) => (
                                  <li key={d} className="rounded-xl border border-line bg-elevated p-4 text-[0.9375rem] leading-snug text-fg">
                                    {d}
                                  </li>
                                ))}
                              </ul>
                            </dd>
                          </div>
                        </dl>
                        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
                          <span className="label">Technologies</span>
                          <div className="flex flex-wrap gap-1.5">
                            {s.technologies.map((t) => (
                              <Chip key={t}>{t}</Chip>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="lg:col-span-5">
                        <figure className="overflow-hidden rounded-2xl border border-line bg-elevated">
                          <div className="relative bg-sunken/50 px-4 pt-4">
                            <SolutionVisual id={s.id} className="h-auto w-full" />
                          </div>
                          <figcaption className="border-t border-line p-5">
                            <p className="label mb-1.5">A practical example</p>
                            <p className="font-medium text-fg">{s.example.title}</p>
                            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-muted">{s.example.text}</p>
                          </figcaption>
                        </figure>
                        {study && (
                          <Link href={`/work/${study.slug}`} className="group/cs mt-4 flex items-center justify-between gap-4 rounded-2xl border border-line px-5 py-4 transition-colors hover:border-fg/30 hover:bg-elevated">
                            <span>
                              <span className="label block">Related case study</span>
                              <span className="mt-0.5 block font-medium">{study.title}</span>
                            </span>
                            <ArrowUpRight size={18} className="shrink-0 text-muted transition-all duration-300 group-hover/cs:-translate-y-0.5 group-hover/cs:translate-x-0.5 group-hover/cs:text-fg" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { experiments, labNotes } from "@/data/lab";
import { LabStatusBadge } from "@/components/lab/LabStatusBadge";
import { ExperimentPreview } from "@/components/lab/ExperimentPreview";
import { Stage } from "@/components/case-studies/WorkList";
import { GradientBackground } from "@/components/shaders/GradientBackground";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "BIRYA LAB — Experimental Engineering & R&D",
  description: "BIRYA LAB is the experimental environment for AI agents, ERP intelligence, API architecture, data scenarios, workflow simulation and generative systems.",
  alternates: { canonical: "/lab" },
};

// Asymmetric rhythm: wide / narrow, narrow / wide, wide / narrow.
const SPANS = ["md:col-span-7", "md:col-span-5", "md:col-span-5", "md:col-span-7", "md:col-span-7", "md:col-span-5"];

const PRINCIPLES = [
  { title: "Runs in your browser", text: "Every experiment is interactive. Nothing to install, no account, no data leaves the page." },
  { title: "Honest about its status", text: "Each one is labelled — experimental, prototype, in development or completed. None is sold as finished." },
  { title: "Built to be understood", text: "Plain labels and real business situations, so the idea is clear before the technology." },
];

export default function LabPage() {
  return (
    <>
      {/* Intro — the gradient, tuned slightly cooler for the Lab */}
      <section className="relative isolate flex min-h-[86svh] items-end overflow-hidden pb-16 pt-36 md:pb-24">
        <GradientBackground eager hue={0.32} scale={1.15} />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-40 bg-gradient-to-b from-transparent to-bg" />
        <div className="shell relative z-[3] w-full">
          <div className="mb-12 flex flex-wrap items-center justify-between gap-4 text-[0.875rem] text-fg2" data-hero-fade>
            <span className="inline-flex items-center gap-2.5">
              <span className="size-1.5 rounded-full bg-fg" /> BIRYA Lab® — research &amp; development
            </span>
            <span className="text-muted">Six experiments · all run in your browser</span>
          </div>
          <RevealLines as="h1" immediate lines={["Exploring the boundaries", "of intelligent systems."]} className="display-xl !text-[clamp(2.5rem,6.1vw,6.5rem)]" />
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-12 md:items-end">
            <Reveal className="lede max-w-xl md:col-span-7" delay={0.2}>
              <p>A playground for ideas we are curious about — AI agents, ERP, integrations, data and generative design. Built to explore, made to be tried.</p>
            </Reveal>
            <Reveal className="flex flex-wrap gap-3 md:col-span-5 md:justify-end" delay={0.3}>
              <MagneticButton href="#experiments">Explore the experiments</MagneticButton>
              <MagneticButton href="/lab/journal" variant="ghost">
                Read the lab notes
              </MagneticButton>
            </Reveal>
          </div>
        </div>
      </section>

      {/* What the Lab is */}
      <section className="py-24 md:py-32">
        <div className="shell">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <p className="eyebrow self-start md:col-span-3 md:pt-3">Where ideas become experiments</p>
            <Reveal className="md:col-span-9">
              <p className="max-w-[32ch] font-display text-[clamp(1.6rem,2.9vw,2.6rem)] font-medium leading-[1.2] tracking-[-0.025em]">
                BIRYA Lab is where we try things before they are ready for a client.{" "}
                <span className="text-muted">Some become services. Some stay sketches. All of them teach us something.</span>
              </p>
            </Reveal>
          </div>
          <ul className="mt-16 grid grid-cols-1 gap-10 border-t border-line pt-10 md:mt-20 md:grid-cols-3 md:gap-8">
            {PRINCIPLES.map((p, i) => (
              <Reveal as="li" key={p.title} delay={i * 0.06}>
                <p className="eyebrow mb-4">0{i + 1}</p>
                <h3 className="text-[1.25rem] font-semibold tracking-[-0.015em]">{p.title}</h3>
                <p className="mt-2.5 max-w-sm leading-relaxed text-fg2">{p.text}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Experiments */}
      <section id="experiments" className="scroll-mt-20 border-t border-line py-24 md:py-32" aria-labelledby="experiments-title">
        <div className="shell">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-5">Experiments · 06</p>
              <h2 id="experiments-title" className="display-lg max-w-[16ch]">
                Pick one and start playing.
              </h2>
            </div>
            <div className="flex flex-wrap gap-2" aria-label="Status legend">
              {(["EXPERIMENTAL", "PROTOTYPE", "IN DEVELOPMENT", "COMPLETED"] as const).map((s) => (
                <LabStatusBadge key={s} status={s} />
              ))}
            </div>
          </div>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-16 md:grid-cols-12 md:gap-y-20">
            {experiments.map((e, i) => (
              <Reveal as="li" key={e.slug} delay={(i % 2) * 0.08} className={cn(SPANS[i], i % 2 === 1 && "md:mt-16")}>
                <Link href={`/lab/${e.slug}`} className="group/x block">
                  <Stage variant={i} className={cn("aspect-[16/11]", SPANS[i] === "md:col-span-7" && "md:aspect-[16/10]")}>
                    <div className="absolute inset-0 flex items-center justify-center p-[8%]">
                      <div className="w-full max-w-[22rem] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/x:-translate-y-1.5 group-hover/x:scale-[1.02] lg:[zoom:1.12]">
                        <ExperimentPreview demo={e.demo} />
                      </div>
                    </div>
                    <span className="absolute right-4 top-4">
                      <LabStatusBadge status={e.status} />
                    </span>
                  </Stage>
                  <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-[auto_1fr]">
                    <span className="eyebrow pt-2">{e.id.replace("LAB ", "Lab ")}</span>
                    <div>
                      <h3 className="flex items-start justify-between gap-4 font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-tight tracking-[-0.025em]">
                        {e.title}
                        <ArrowUpRight size={20} className="mt-1.5 shrink-0 text-muted transition-all duration-300 group-hover/x:-translate-y-0.5 group-hover/x:translate-x-0.5 group-hover/x:text-fg" />
                      </h3>
                      <p className="mt-2.5 max-w-md leading-relaxed text-fg2">{e.tagline}</p>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Lab journal */}
      <section className="border-t border-line py-24 md:py-32" aria-labelledby="lab-journal-title">
        <div className="shell grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow mb-5">Lab journal</p>
            <h2 id="lab-journal-title" className="display-md">
              Research notes
            </h2>
            <p className="mt-5 max-w-sm leading-relaxed text-fg2">What we explored, what worked, what didn&apos;t — and what comes next. Longer thinking lives in the main journal.</p>
            <div className="mt-8 flex flex-col items-start gap-3 text-[0.9375rem] font-medium">
              <Link href="/lab/journal" className="group/l inline-flex items-center gap-2">
                <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/l:border-fg">All lab notes</span> <ArrowUpRight size={15} />
              </Link>
              <Link href="/journal" className="group/l inline-flex items-center gap-2 text-fg2">
                <span className="border-b border-transparent pb-0.5 transition-colors group-hover/l:border-fg">BIRYA Journal</span> <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
          <ul className="border-t border-line md:col-span-8">
            {labNotes.slice(0, 4).map((n) => (
              <li key={n.id} className="border-b border-line">
                <Link href={`/lab/journal#${n.id}`} className="group/n grid grid-cols-1 gap-2 py-7 sm:grid-cols-[8.5rem_1fr_auto] sm:items-baseline sm:gap-6">
                  <span className="text-[0.875rem] text-muted">{formatDate(n.date)}</span>
                  <span className="font-display text-[1.375rem] font-medium leading-snug tracking-[-0.02em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/n:translate-x-1">{n.title}</span>
                  <span className="eyebrow">{n.experiment.replace("LAB ", "Lab ")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="relative isolate overflow-hidden border-t border-line">
        <GradientBackground hue={0.32} intensity={0.9} />
        <div className="shell relative z-[2] py-28 md:py-40">
          <RevealLines
            as="p"
            lines={["BIRYA delivers the solutions.", "BIRYA Lab explores what comes next."]}
            className="font-display text-[clamp(2rem,4.2vw,4rem)] font-medium leading-[1.08] tracking-[-0.035em]"
          />
        </div>
      </section>
    </>
  );
}

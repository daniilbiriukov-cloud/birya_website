import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { experiments, getExperiment, labNotes, type LabDemoId } from "@/data/lab";
import { LabDemo } from "@/components/lab/LabDemo";
import { LabStatusBadge } from "@/components/lab/LabStatusBadge";
import { FlowSteps } from "@/components/ui/FlowSteps";
import { Chip } from "@/components/ui/SectionLabel";
import { Reveal, RevealLines } from "@/components/ui/Reveal";

export function generateStaticParams() {
  return experiments.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const e = getExperiment(slug);
  if (!e) return {};
  return { title: `${e.id} · ${e.title} — BIRYA LAB`, description: e.tagline, alternates: { canonical: `/lab/${e.slug}` } };
}

/** One line telling the visitor what to do first. */
const TRY: Record<LabDemoId, string> = {
  agent: "Choose a suggested question or type your own. On the right you can see which tool the assistant picked and exactly what it asked for.",
  api: "Select a system to see what it exchanges, or send a test event and follow it through the landscape.",
  erp: "Browse the customer list, open the API console, or ask a question in plain language and see the query it becomes.",
  data: "Move the sliders to change the assumptions. Every number and chart is recalculated against the unchanged baseline.",
  workflow: "Add, remove or reorder steps, then run the flow and watch each step complete — or wait for a person.",
  generative: "Switch between studies and adjust the controls. Move your pointer across the canvas.",
};

export default async function ExperimentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const e = getExperiment(slug);
  if (!e) notFound();
  const i = experiments.findIndex((x) => x.slug === e.slug);
  const next = experiments[(i + 1) % experiments.length];
  const notes = labNotes.filter((n) => n.experiment === e.id);
  const label = e.id.replace("LAB ", "Lab ");

  return (
    <article>
      <header className="relative overflow-hidden pb-14 pt-32 md:pb-16 md:pt-40">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[10vw] -top-[20vw] size-[60vw] max-h-[860px] max-w-[860px] rounded-full opacity-90 blur-3xl"
          style={{ background: "radial-gradient(closest-side, var(--g-3), transparent), radial-gradient(closest-side at 25% 75%, var(--g-4), transparent)" }}
        />
        <div className="shell relative">
          <nav aria-label="Breadcrumb" className="mb-12 flex items-center gap-2 text-[0.875rem] text-muted">
            <Link href="/lab" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
              <ArrowLeft size={14} /> BIRYA Lab
            </Link>
            <span aria-hidden>/</span>
            <span className="text-fg2">{label}</span>
          </nav>
          <div className="mb-7 flex flex-wrap items-center gap-3">
            <span className="eyebrow text-fg">{label}</span>
            <LabStatusBadge status={e.status} />
          </div>
          <RevealLines as="h1" immediate lines={[e.title]} className="display-xl max-w-[16ch] !text-[clamp(2.6rem,6.4vw,6.2rem)]" />
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
            <p className="lede max-w-2xl md:col-span-8">{e.tagline}</p>
            <div className="flex flex-wrap gap-1.5 md:col-span-4 md:justify-end">
              {e.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          </div>
        </div>
      </header>

      <section className="pb-24 md:pb-32" aria-label="Interactive prototype">
        <div className="shell">
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
            <p className="text-[1.0625rem] font-semibold tracking-[-0.01em]">Try it</p>
            <p className="max-w-2xl text-[0.9375rem] text-fg2">{TRY[e.demo]}</p>
          </div>
          <LabDemo demo={e.demo} />
          <p className="mt-4 text-[0.8125rem] text-muted">This is an experiment, not a production-ready solution. Data is fictional and nothing is sent anywhere.</p>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-28">
        <div className="shell grid grid-cols-1 gap-14 md:grid-cols-2 md:gap-10">
          <Reveal>
            <p className="eyebrow mb-5">What we wanted to learn</p>
            <p className="max-w-[34ch] font-display text-[clamp(1.375rem,2.1vw,1.875rem)] font-medium leading-[1.3] tracking-[-0.02em]">{e.objective}</p>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="eyebrow mb-5">The problem behind it</p>
            <p className="max-w-[40ch] text-[1.125rem] leading-relaxed text-fg2">{e.problem}</p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-line bg-elevated/40 py-24 md:py-28">
        <div className="shell">
          <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
            <div className="md:col-span-5">
              <p className="eyebrow mb-6">How it works</p>
              <ol className="space-y-6">
                {e.approach.map((a, k) => (
                  <li key={a} className="grid grid-cols-[2rem_1fr] gap-3 text-[1.0625rem] leading-relaxed text-fg2">
                    <span className="eyebrow pt-1 text-fg">0{k + 1}</span>
                    {a}
                  </li>
                ))}
              </ol>
            </div>
            <div className="min-w-0 md:col-span-7">
              <p className="eyebrow mb-6">The flow, step by step</p>
              <FlowSteps steps={e.architecture} highlight={[0, e.architecture.length - 1]} />
              <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-2">
                <div>
                  <p className="mb-4 text-[0.9375rem] font-semibold">Notes from building it</p>
                  <ul className="space-y-3.5 text-[0.9375rem] leading-relaxed text-fg2">
                    {e.notes.map((n) => (
                      <li key={n} className="grid grid-cols-[0.875rem_1fr] gap-2">
                        <span className="mt-[0.75em] h-px w-2.5 bg-line-strong" aria-hidden />
                        {n}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="mb-4 text-[0.9375rem] font-semibold">Where it could be useful</p>
                  <ul className="divide-y divide-line border-y border-line text-[0.9375rem] text-fg2">
                    {e.applications.map((a) => (
                      <li key={a} className="py-2.5">
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {notes.length > 0 && (
        <section className="border-t border-line py-20">
          <div className="shell">
            <p className="eyebrow mb-6">From the lab journal</p>
            {notes.map((n) => (
              <Link key={n.id} href={`/lab/journal#${n.id}`} className="group/n flex items-center justify-between gap-6 border-y border-line py-7">
                <span className="font-display text-[clamp(1.375rem,2.2vw,1.875rem)] font-medium tracking-[-0.02em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/n:translate-x-1">
                  {n.title}
                </span>
                <ArrowUpRight className="shrink-0 text-muted transition-colors group-hover/n:text-fg" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav aria-label="Next experiment" className="border-t border-line">
        <Link href={`/lab/${next.slug}`} className="shell group/n flex items-center justify-between gap-6 py-16">
          <span>
            <span className="eyebrow">Next experiment · {next.id.replace("LAB ", "Lab ")}</span>
            <span className="mt-3 block font-display text-[clamp(1.8rem,3.6vw,3.25rem)] font-medium tracking-[-0.03em]">{next.title}</span>
          </span>
          <span className="flex size-14 shrink-0 items-center justify-center rounded-full border border-line-strong transition-colors duration-500 group-hover/n:border-fg group-hover/n:bg-fg group-hover/n:text-bg">
            <ArrowUpRight size={22} className="transition-transform duration-500 group-hover/n:-translate-y-0.5 group-hover/n:translate-x-0.5" />
          </span>
        </Link>
      </nav>
    </article>
  );
}

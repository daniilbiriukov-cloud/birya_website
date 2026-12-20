import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import { getProject, projects } from "@/data/projects";
import { solutions } from "@/data/solutions";
import { CaseStudyDemo } from "@/components/case-studies/CaseStudyDemo";
import { ProjectPreview } from "@/components/case-studies/ProjectPreview";
import { Stage } from "@/components/case-studies/WorkList";
import { McpDiagram } from "@/components/diagrams/McpDiagram";
import { Code } from "@/components/ui/Code";
import { Badge, Chip } from "@/components/ui/SectionLabel";
import { Reveal, RevealLines } from "@/components/ui/Reveal";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) return {};
  return {
    title: `${p.title} — Case study ${p.number}`,
    description: p.short,
    alternates: { canonical: `/work/${p.slug}` },
    openGraph: { title: `${p.title} · BIRYA`, description: p.short },
  };
}

/** One numbered chapter of the case study, with a sticky side label. */
function Chapter({ n, label, title, children, tone = "plain", id }: { n: string; label: string; title?: string; children: React.ReactNode; tone?: "plain" | "soft"; id?: string }) {
  return (
    <section id={id} className={tone === "soft" ? "scroll-mt-20 border-t border-line bg-elevated/40 py-20 md:py-28" : "scroll-mt-20 border-t border-line py-20 md:py-28"}>
      <div className="shell grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-3">
          <p className="eyebrow flex items-center gap-3 md:sticky md:top-28">
            <span className="text-fg">{n}</span>
            <span className="h-px w-5 bg-line-strong" aria-hidden />
            {label}
          </p>
        </div>
        <div className="min-w-0 md:col-span-9">
          {title && <h2 className="display-md mb-8 max-w-[22ch]">{title}</h2>}
          {children}
        </div>
      </div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) notFound();
  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const solution = solutions.find((s) => s.id === p.relatedSolution);

  return (
    <article>
      {/* Hero */}
      <header className="relative overflow-hidden pb-16 pt-32 md:pb-20 md:pt-40">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[12vw] -top-[18vw] size-[58vw] max-h-[820px] max-w-[820px] rounded-full opacity-80 blur-3xl"
          style={{ background: "radial-gradient(closest-side, var(--g-4), transparent), radial-gradient(closest-side at 30% 70%, var(--g-3), transparent)" }}
        />
        <div className="shell relative">
          <nav aria-label="Breadcrumb" className="mb-12 flex items-center gap-2 text-[0.875rem] text-muted">
            <Link href="/work" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
              <ArrowLeft size={14} /> Selected work
            </Link>
            <span aria-hidden>/</span>
            <span className="text-fg2">Case study {p.number}</span>
          </nav>
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <Badge tone="warm">Concept prototype</Badge>
            <span className="text-[0.875rem] text-muted">{p.category}</span>
          </div>
          <RevealLines as="h1" immediate lines={[p.title]} className="display-xl max-w-[16ch] !text-[clamp(2.6rem,6.4vw,6.25rem)]" />
          <Reveal className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12" delay={0.15}>
            <div className="md:col-span-7">
              <p className="lede">{p.short}</p>
              <a href="#demo" className="group/d mt-8 inline-flex items-center gap-2 text-[0.9375rem] font-medium">
                <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/d:border-fg">Jump to the interactive demonstration</span>
                <ArrowDown size={15} className="transition-transform group-hover/d:translate-y-0.5" />
              </a>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 self-start border-t border-line pt-5 text-[0.9375rem] md:col-span-5">
              {[
                ["Case study", p.number],
                ["Year", p.year],
                ["Status", "Independent prototype"],
                ["Capability", solution?.title ?? "—"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[0.8125rem] text-muted">{k}</dt>
                  <dd className="mt-1 text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </header>

      {/* Overview visual */}
      <section className="pb-20 md:pb-28" aria-hidden>
        <div className="shell">
          <Stage variant={i} className="aspect-[16/9] md:aspect-[21/9]">
            <div className="absolute inset-0 flex items-center justify-center p-[5%]">
              <div className="w-full max-w-[30rem] md:[zoom:1.25] xl:[zoom:1.4]">
                <ProjectPreview demo={p.demo} />
              </div>
            </div>
          </Stage>
        </div>
      </section>

      <Chapter n="01" label="Business context">
        <p className="max-w-[34ch] font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.25] tracking-[-0.025em]">{p.context}</p>
      </Chapter>

      <Chapter n="02" label="The challenge" title="What gets in the way">
        <div className="grid grid-cols-1 max-w-4xl gap-6 text-[1.0625rem] leading-relaxed text-fg2 md:grid-cols-2 md:gap-10">
          {p.problem.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </Chapter>

      <Chapter n="03" label="Proposed solution" title="What BIRYA would build" tone="soft">
        <div className="grid grid-cols-1 max-w-4xl gap-6 text-[1.0625rem] leading-relaxed text-fg2 md:grid-cols-2 md:gap-10">
          {p.solution.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </div>
      </Chapter>

      <Chapter n="04" label="How it works" title="Step by step">
        {p.demo === "assistant" && (
          <div className="mb-14">
            <McpDiagram />
          </div>
        )}
        <ol className="border-t border-line">
          {p.architecture.map((a, k) => (
            <Reveal as="li" key={a.name} y={12} className="grid grid-cols-1 gap-2 border-b border-line py-6 md:grid-cols-12 md:gap-8">
              <span className="eyebrow pt-1 md:col-span-1">{String(k + 1).padStart(2, "0")}</span>
              <h3 className="text-[1.125rem] font-semibold tracking-[-0.01em] md:col-span-4">{a.name}</h3>
              <p className="leading-relaxed text-fg2 md:col-span-7">{a.detail}</p>
            </Reveal>
          ))}
        </ol>

        <details className="group/d mt-12 rounded-2xl border border-line bg-elevated">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-[1rem] font-semibold">For technical readers: implementation details</span>
              <span className="mt-0.5 block text-[0.875rem] text-muted">
                {p.implementation.length} key decisions with example code{p.implementation.some((im) => im.snippet) ? ` (${[...new Set(p.implementation.map((im) => im.snippet?.lang).filter(Boolean))].join(", ").toUpperCase()})` : ""}
              </span>
            </span>
            <ChevronDown size={20} className="shrink-0 text-muted transition-transform duration-300 group-open/d:rotate-180" />
          </summary>
          <div className="space-y-14 border-t border-line px-6 py-10">
            {p.implementation.map((im) => (
              <div key={im.heading} className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="lg:col-span-4">
                  <h3 className="text-[1.125rem] font-semibold leading-snug tracking-[-0.01em]">{im.heading}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg2">{im.body}</p>
                </div>
                {im.snippet && (
                  <div className="min-w-0 lg:col-span-8">
                    <Code code={im.snippet.code} lang={im.snippet.lang} title={im.snippet.title} numbers />
                  </div>
                )}
              </div>
            ))}
            <p className="text-[0.8125rem] text-muted">Code shows the intended implementation pattern; in a real project it would be adapted, tested and reviewed.</p>
          </div>
        </details>
      </Chapter>

      <Chapter n="05" label="Technology used" tone="soft">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <p className="mb-5 text-[1.0625rem] leading-relaxed text-fg2">
              The technology serves the outcome — these are the tools this prototype is designed around. In a real project the choice follows the systems you already have.
            </p>
            <div className="flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          </div>
          {solution && (
            <Link href={`/solutions#${solution.id}`} className="group/s self-start rounded-2xl border border-line bg-elevated p-6 transition-colors hover:border-line-strong">
              <p className="text-[0.8125rem] text-muted">Related capability</p>
              <p className="mt-2 flex items-center justify-between gap-4 text-[1.25rem] font-semibold tracking-[-0.015em]">
                {solution.title}
                <ArrowUpRight size={18} className="shrink-0 text-muted transition-all group-hover/s:-translate-y-0.5 group-hover/s:translate-x-0.5 group-hover/s:text-fg" />
              </p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg2">{solution.summary}</p>
            </Link>
          )}
        </div>
      </Chapter>

      <Chapter n="06" label="Expected business value" title="What it should change">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <ul className="space-y-5">
            {p.value.map((v) => (
              <li key={v} className="grid grid-cols-[1.25rem_1fr] gap-3 text-[1.0625rem] leading-relaxed text-fg">
                <span className="mt-[0.8em] h-px w-4 bg-fg/40" aria-hidden />
                {v}
              </li>
            ))}
          </ul>
          <div className="self-start rounded-2xl border border-line bg-elevated p-6">
            <p className="text-[0.9375rem] font-semibold">How we would measure it</p>
            <ul className="mt-4 divide-y divide-line border-y border-line text-[0.9375rem] text-fg2">
              {p.measures.map((m) => (
                <li key={m} className="py-2.5">
                  {m}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[0.8125rem] leading-relaxed text-muted">No results are claimed — this is a prototype. Baselines and targets are agreed with the client before any work starts.</p>
          </div>
        </div>
      </Chapter>

      <section id="demo" className="scroll-mt-16 border-t border-line py-20 md:py-28" aria-labelledby="demo-title">
        <div className="shell">
          <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="text-fg">07</span>
                <span className="h-px w-5 bg-line-strong" aria-hidden />
                Interactive demonstration
              </p>
              <h2 id="demo-title" className="display-md">
                Try it yourself
              </h2>
            </div>
            <p className="text-[0.9375rem] leading-relaxed text-fg2 md:col-span-5">
              A working prototype with fictional data. It runs entirely in your browser and is not connected to any real system.
            </p>
          </div>
          <CaseStudyDemo demo={p.demo} nodes={p.architecture} />
          <p className="mt-6 max-w-3xl text-[0.8125rem] leading-relaxed text-muted">
            {p.title} is an independent BIRYA prototype and proposed solution architecture — not client work. All names, records and figures are fictional.
          </p>
        </div>
      </section>

      {/* Next / previous */}
      <nav aria-label="More case studies" className="border-t border-line">
        <div className="shell grid grid-cols-1 md:grid-cols-2">
          <Link href={`/work/${prev.slug}`} className="group/p border-b border-line py-12 md:border-b-0 md:border-r md:pr-10">
            <span className="eyebrow">← Previous · {prev.number}</span>
            <span className="mt-3 block font-display text-[1.5rem] font-medium tracking-[-0.02em] text-fg2 transition-colors group-hover/p:text-fg">{prev.title}</span>
          </Link>
          <Link href={`/work/${next.slug}`} className="group/n py-12 text-right md:pl-10">
            <span className="eyebrow">Next · {next.number} →</span>
            <span className="mt-3 flex items-center justify-end gap-3 font-display text-[clamp(1.6rem,3vw,2.5rem)] font-medium leading-tight tracking-[-0.03em]">
              {next.title}
              <ArrowUpRight className="shrink-0 transition-transform duration-500 group-hover/n:-translate-y-1 group-hover/n:translate-x-1" />
            </span>
          </Link>
        </div>
      </nav>
    </article>
  );
}

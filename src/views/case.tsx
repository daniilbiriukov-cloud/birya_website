import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import { getProjects } from "@/data/projects";
import { projectPhoto } from "@/data/photos";
import { getSolutions } from "@/data/solutions";
import type { Lang } from "@/i18n/config";
import Link from "@/i18n/Link";
import { pageMeta } from "@/i18n/metadata";
import { getT, setLang } from "@/i18n/server";
import { CaseStudyDemo } from "@/components/case-studies/CaseStudyDemo";
import { ProjectPreview } from "@/components/case-studies/ProjectPreview";
import { Stage } from "@/components/case-studies/WorkList";
import { McpDiagram } from "@/components/diagrams/McpDiagram";
import { Code } from "@/components/ui/Code";
import { Badge, Chip } from "@/components/ui/SectionLabel";
import { Reveal, RevealLines } from "@/components/ui/Reveal";

const TEXT = {
  en: {
    study: "Case study", all: "Selected work", concept: "Concept prototype", jump: "Jump to the interactive demonstration", year: "Year", status: "Status", independent: "Independent prototype", capability: "Capability",
    context: "Business context", challenge: "The challenge", challengeTitle: "What gets in the way", solution: "Proposed solution", solutionTitle: "What BIRYA would build", how: "How it works", howTitle: "Step by step",
    tech: "For technical readers: implementation details", decisions: (n: number) => `${n} key decisions with example code`, code: "Code shows the intended implementation pattern; in a real project it would be adapted, tested and reviewed.",
    used: "Technology used", usedText: "The technology serves the outcome — these are the tools this prototype is designed around. In a real project the choice follows the systems you already have.", related: "Related capability",
    value: "Expected business value", valueTitle: "What it should change", measure: "How we would measure it", honest: "No results are claimed — this is a prototype. Baselines and targets are agreed with the client before any work starts.",
    demo: "Interactive demonstration", demoTitle: "Try it yourself", demoText: "A working prototype with fictional data. It runs entirely in your browser and is not connected to any real system.",
    note: (title: string) => `${title} is an independent BIRYA prototype and proposed solution architecture — not client work. All names, records and figures are fictional.`, prev: "Previous", next: "Next", more: "More case studies",
  },
  sl: {
    study: "Študija", all: "Izbrani projekti", concept: "Konceptni prototip", jump: "Na interaktivni prikaz", year: "Leto", status: "Status", independent: "Samostojen prototip", capability: "Področje",
    context: "Poslovno ozadje", challenge: "Izziv", challengeTitle: "Kje se zatika", solution: "Predlagana rešitev", solutionTitle: "Kaj bi zgradila BIRYA", how: "Kako deluje", howTitle: "Korak za korakom",
    tech: "Za tehnične bralce: podrobnosti izvedbe", decisions: (n: number) => `Ključne odločitve (${n}) s primeri kode`, code: "Koda kaže predvideni vzorec izvedbe; v resničnem projektu bi jo prilagodili, testirali in pregledali.",
    used: "Uporabljena tehnologija", usedText: "Tehnologija služi rezultatu. To so orodja, okoli katerih je prototip zasnovan. V resničnem projektu izbira sledi sistemom, ki jih že imate.", related: "Povezano področje",
    value: "Pričakovana poslovna vrednost", valueTitle: "Kaj naj bi se spremenilo", measure: "Kako bi to merili", honest: "Rezultatov ne navajamo, ker gre za prototip. Izhodišča in cilje uskladimo z naročnikom pred začetkom dela.",
    demo: "Interaktivni prikaz", demoTitle: "Preizkusite sami", demoText: "Delujoč prototip z izmišljenimi podatki. V celoti teče v vašem brskalniku in ni povezan z nobenim resničnim sistemom.",
    note: (title: string) => `${title} je samostojen prototip in predlog arhitekture BIRYA, ne delo za naročnika. Vsa imena, zapisi in številke so izmišljeni.`, prev: "Prejšnja", next: "Naslednja", more: "Več študij",
  },
  ru: {
    study: "Проект", all: "Избранные проекты", concept: "Концепт", jump: "К интерактивному демо", year: "Год", status: "Статус", independent: "Самостоятельный прототип", capability: "Направление",
    context: "Ситуация в бизнесе", challenge: "Сложность", challengeTitle: "Что мешает", solution: "Предлагаемое решение", solutionTitle: "Что построила бы BIRYA", how: "Как это работает", howTitle: "Шаг за шагом",
    tech: "Для технических читателей: детали реализации", decisions: (n: number) => `Ключевые решения (${n}) с примерами кода`, code: "Код показывает задуманный подход; в реальном проекте его адаптируют, протестируют и проверят.",
    used: "Технологии", usedText: "Технология служит результату. Это инструменты, вокруг которых построен прототип. В реальном проекте выбор зависит от систем, которые у вас уже есть.", related: "Направление по теме",
    value: "Ожидаемая польза", valueTitle: "Что это должно изменить", measure: "Как мы бы это измеряли", honest: "Мы не заявляем результатов: это прототип. Исходные показатели и цели согласуются с клиентом до начала работ.",
    demo: "Интерактивное демо", demoTitle: "Попробуйте сами", demoText: "Рабочий прототип с вымышленными данными. Он целиком работает в вашем браузере и не связан ни с одной реальной системой.",
    note: (title: string) => `«${title}» — самостоятельный прототип и предложенная архитектура BIRYA, а не работа для клиента. Все имена, записи и цифры вымышлены.`, prev: "Предыдущий", next: "Следующий", more: "Другие проекты",
  },
};

export function caseMeta(lang: Lang, slug: string): Metadata {
  const p = getProjects(lang).find((x) => x.slug === slug);
  if (!p) return {};
  return pageMeta(lang, `/work/${slug}`, { title: `${p.title} — ${TEXT[lang].study} ${p.number}`, description: p.short, openGraph: { title: `${p.title} · BIRYA` } });
}

/** One numbered chapter of the case study, with a sticky side label. */
function Chapter({ n, label, title, children, id }: { n: string; label: string; title?: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="scroll-mt-20 py-16 md:py-24">
      <div className="shell grid grid-cols-1 gap-8 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-3">
          <p className="eyebrow flex items-center gap-3 md:sticky md:top-28">
            <span className="text-accent">{n}</span>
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

export function CaseView({ lang, slug }: { lang: Lang; slug: string }) {
  setLang(lang);
  const t = getT(TEXT);
  const projects = getProjects(lang);
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  const i = projects.findIndex((x) => x.slug === p.slug);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const solution = getSolutions(lang).find((s) => s.id === p.relatedSolution);

  return (
    <article>
      {/* Hero */}
      <header className="relative pb-16 pt-32 md:pb-20 md:pt-40">
        <div className="shell relative">
          <nav aria-label="Breadcrumb" className="mb-12 flex items-center gap-2 text-[0.875rem] text-muted">
            <Link href="/work" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
              <ArrowLeft size={14} /> {t.all}
            </Link>
            <span aria-hidden>/</span>
            <span className="text-fg2">{t.study} {p.number}</span>
          </nav>
          <div className="mb-8 flex flex-wrap items-center gap-3">
            <Badge tone="warm">{t.concept}</Badge>
            <span className="text-[0.875rem] font-medium text-accent">{p.category}</span>
          </div>
          <RevealLines as="h1" lines={[p.title]} className="display-xl max-w-[16ch] !text-[clamp(2.6rem,6.4vw,6.25rem)]" />
          <Reveal className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-12" delay={0.15}>
            <div className="md:col-span-7">
              <p className="lede">{p.short}</p>
              <a href="#demo" className="group/d mt-8 inline-flex items-center gap-2 text-[0.9375rem] font-medium">
                <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/d:border-accent">{t.jump}</span>
                <ArrowDown size={15} className="transition-transform group-hover/d:translate-y-0.5" />
              </a>
            </div>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 self-start border-t border-line pt-5 text-[0.9375rem] md:col-span-5">
              {[
                [t.study, p.number],
                [t.year, p.year],
                [t.status, t.independent],
                [t.capability, solution?.title ?? "—"],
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
      <section className="pb-16 md:pb-20" aria-hidden>
        <div className="shell">
          <Stage photo={projectPhoto[p.demo]} eager sizes="100vw" className="aspect-[4/5] sm:aspect-[16/10] md:aspect-[21/10]">
            <div className="absolute inset-x-[4%] bottom-[5%] flex justify-end">
              <div className="w-full max-w-[28rem] lg:[zoom:1.2]">
                <ProjectPreview demo={p.demo} />
              </div>
            </div>
          </Stage>
        </div>
      </section>

      <Chapter n="01" label={t.context}>
        <p className="max-w-[34ch] font-display text-[clamp(1.5rem,2.6vw,2.25rem)] font-medium leading-[1.25] tracking-[-0.025em]">{p.context}</p>
      </Chapter>

      <Chapter n="02" label={t.challenge} title={t.challengeTitle}>
        <div className="grid grid-cols-1 max-w-4xl gap-6 text-[1.0625rem] leading-relaxed text-fg2 md:grid-cols-2 md:gap-10">
          {p.problem.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </div>
      </Chapter>

      <Chapter n="03" label={t.solution} title={t.solutionTitle}>
        <div className="grid grid-cols-1 max-w-4xl gap-6 text-[1.0625rem] leading-relaxed text-fg2 md:grid-cols-2 md:gap-10">
          {p.solution.map((x) => (
            <p key={x}>{x}</p>
          ))}
        </div>
      </Chapter>

      <Chapter n="04" label={t.how} title={t.howTitle}>
        {p.demo === "assistant" && (
          <div className="mb-14">
            <McpDiagram />
          </div>
        )}
        <ol className="border-t border-line">
          {p.architecture.map((a, k) => (
            <Reveal as="li" key={a.name} y={12} className="grid grid-cols-1 gap-2 border-b border-line py-6 md:grid-cols-12 md:gap-8">
              <span className="eyebrow pt-1 !text-accent md:col-span-1">{String(k + 1).padStart(2, "0")}</span>
              <h3 className="text-[1.125rem] font-semibold tracking-[-0.01em] md:col-span-4">{a.name}</h3>
              <p className="leading-relaxed text-fg2 md:col-span-7">{a.detail}</p>
            </Reveal>
          ))}
        </ol>

        <details className="group/d mt-12 rounded-2xl border border-line bg-elevated">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-[1rem] font-semibold">{t.tech}</span>
              <span className="mt-0.5 block text-[0.875rem] text-muted">
                {t.decisions(p.implementation.length)}{p.implementation.some((im) => im.snippet) ? ` (${[...new Set(p.implementation.map((im) => im.snippet?.lang).filter(Boolean))].join(", ").toUpperCase()})` : ""}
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
            <p className="text-[0.8125rem] text-muted">{t.code}</p>
          </div>
        </details>
      </Chapter>

      <Chapter n="05" label={t.used}>
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div>
            <p className="mb-5 text-[1.0625rem] leading-relaxed text-fg2">
              {t.usedText}
            </p>
            <div className="flex flex-wrap gap-2">
              {p.stack.map((s) => (
                <Chip key={s}>{s}</Chip>
              ))}
            </div>
          </div>
          {solution && (
            <Link href={`/solutions#${solution.id}`} className="group/s self-start rounded-2xl border border-line bg-elevated p-6 transition-colors hover:border-line-strong">
              <p className="text-[0.8125rem] text-muted">{t.related}</p>
              <p className="mt-2 flex items-center justify-between gap-4 text-[1.25rem] font-semibold tracking-[-0.015em]">
                {solution.title}
                <ArrowUpRight size={18} className="shrink-0 text-muted transition-all group-hover/s:-translate-y-0.5 group-hover/s:translate-x-0.5 group-hover/s:text-accent" />
              </p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg2">{solution.summary}</p>
            </Link>
          )}
        </div>
      </Chapter>

      <Chapter n="06" label={t.value} title={t.valueTitle}>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <ul className="space-y-5">
            {p.value.map((v) => (
              <li key={v} className="grid grid-cols-[1.25rem_1fr] gap-3 text-[1.0625rem] leading-relaxed text-fg">
                <span className="mt-[0.8em] h-[3px] w-4 rounded-full bg-accent" aria-hidden />
                {v}
              </li>
            ))}
          </ul>
          <div className="self-start rounded-2xl border border-line bg-elevated p-6">
            <p className="text-[0.9375rem] font-semibold">{t.measure}</p>
            <ul className="mt-4 divide-y divide-line border-y border-line text-[0.9375rem] text-fg2">
              {p.measures.map((m) => (
                <li key={m} className="py-2.5">
                  {m}
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[0.8125rem] leading-relaxed text-muted">{t.honest}</p>
          </div>
        </div>
      </Chapter>

      <section id="demo" className="scroll-mt-16 py-20 md:py-28" aria-labelledby="demo-title">
        <div className="shell">
          <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <p className="eyebrow mb-5 flex items-center gap-3">
                <span className="text-accent">07</span>
                <span className="h-px w-5 bg-line-strong" aria-hidden />
                {t.demo}
              </p>
              <h2 id="demo-title" className="display-md">
                {t.demoTitle}
              </h2>
            </div>
            <p className="text-[0.9375rem] leading-relaxed text-fg2 md:col-span-5">
              {t.demoText}
            </p>
          </div>
          <CaseStudyDemo demo={p.demo} nodes={p.architecture} />
          <p className="mt-6 max-w-3xl text-[0.8125rem] leading-relaxed text-muted">
            {t.note(p.title)}
          </p>
        </div>
      </section>

      {/* Next / previous */}
      <nav aria-label={t.more} className="border-t border-line">
        <div className="shell grid grid-cols-1 md:grid-cols-2">
          <Link href={`/work/${prev.slug}`} className="group/p border-b border-line py-12 md:border-b-0 md:border-r md:pr-10">
            <span className="eyebrow">← {t.prev} · {prev.number}</span>
            <span className="mt-3 block font-display text-[1.5rem] font-medium tracking-[-0.02em] text-fg2 transition-colors group-hover/p:text-fg">{prev.title}</span>
          </Link>
          <Link href={`/work/${next.slug}`} className="group/n py-12 text-right md:pl-10">
            <span className="eyebrow">{t.next} · {next.number} →</span>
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

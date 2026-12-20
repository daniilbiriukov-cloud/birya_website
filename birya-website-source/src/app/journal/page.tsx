import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getArticles } from "@/lib/articles";
import { labNotes } from "@/data/lab";
import { PageHeader } from "@/components/layout/PageHeader";
import { ArticleCover } from "@/components/journal/ArticleCover";
import { Reveal } from "@/components/ui/Reveal";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Journal — Field Notes",
  description: "Writing on AI agents, Business Central, data architecture, automation and enterprise integration by Daniil Biriukov.",
  alternates: { canonical: "/journal" },
};

export default async function JournalPage() {
  const articles = await getArticles();
  const [lead, ...rest] = articles;
  return (
    <>
      <PageHeader
        label="Journal · field notes"
        title={["Thinking beyond", "the implementation."]}
        intro="Practical writing on AI, ERP, data and integration — clear enough for business readers, detailed enough for the engineers who build it."
      />

      <section className="pb-24 md:pb-32">
        <div className="shell">
          {lead && (
            <Reveal>
              <Link href={`/journal/${lead.slug}`} className="group/l block">
                <ArticleCover slug={lead.slug} category={lead.category} className="aspect-[16/9] md:aspect-[21/9]" />
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10">
                  <div className="md:col-span-3">
                    <p className="text-[0.875rem] text-muted">Latest · {formatDate(lead.date)}</p>
                    <p className="mt-1 text-[0.875rem] text-muted">{lead.readingTime} min read</p>
                  </div>
                  <div className="md:col-span-9">
                    <h2 className="max-w-[24ch] font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.035em] transition-opacity group-hover/l:opacity-75">
                      {lead.title}
                    </h2>
                    <p className="lede mt-5 max-w-2xl">{lead.excerpt}</p>
                    <span className="mt-7 inline-flex items-center gap-2 text-[0.9375rem] font-medium">
                      <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/l:border-fg">Read the article</span>
                      <ArrowUpRight size={16} className="transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          )}

          <ul className="mt-24 border-t border-line">
            {rest.map((a, i) => (
              <Reveal as="li" key={a.slug} delay={0.04 * i} className="border-b border-line">
                <Link href={`/journal/${a.slug}`} className="group/a grid grid-cols-1 gap-6 py-10 md:grid-cols-12 md:items-center md:gap-10">
                  <div className="md:col-span-3">
                    <p className="text-[0.875rem] font-medium text-fg">{a.category}</p>
                    <p className="mt-1 text-[0.875rem] text-muted">
                      {formatDate(a.date)} · {a.readingTime} min
                    </p>
                  </div>
                  <div className="md:col-span-6">
                    <h3 className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] font-medium leading-[1.12] tracking-[-0.025em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/a:translate-x-1">
                      {a.title}
                    </h3>
                    <p className="mt-3 max-w-xl leading-relaxed text-fg2">{a.excerpt}</p>
                  </div>
                  <div className="md:col-span-3">
                    <ArticleCover slug={a.slug} showLabel={false} className="aspect-[4/3] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/a:scale-[1.02]" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line bg-elevated/40 py-24 md:py-28" aria-labelledby="from-lab">
        <div className="shell grid grid-cols-1 gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow mb-5">From BIRYA Lab</p>
            <h2 id="from-lab" className="display-md">
              Lab notes
            </h2>
            <p className="mt-4 max-w-sm leading-relaxed text-fg2">Short research notes from the experiments — what worked and what didn&apos;t.</p>
            <Link href="/lab/journal" className="group/l mt-7 inline-flex items-center gap-2 text-[0.9375rem] font-medium">
              <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/l:border-fg">Open the lab journal</span> <ArrowUpRight size={15} />
            </Link>
          </div>
          <ul className="border-t border-line md:col-span-8">
            {labNotes.map((n) => (
              <li key={n.id} className="border-b border-line">
                <Link href={`/lab/journal#${n.id}`} className="group/n grid grid-cols-1 gap-2 py-6 sm:grid-cols-[8.5rem_1fr_auto] sm:items-baseline sm:gap-6">
                  <span className="text-[0.875rem] text-muted">{formatDate(n.date)}</span>
                  <span className="text-[1.125rem] font-medium tracking-[-0.01em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/n:translate-x-1">{n.title}</span>
                  <span className="eyebrow">{n.experiment.replace("LAB ", "Lab ")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

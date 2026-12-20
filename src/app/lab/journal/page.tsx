import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { experiments, labNotes } from "@/data/lab";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Lab Journal — BIRYA LAB",
  description: "Short research notes from BIRYA LAB: what was explored, what worked, what didn't, discoveries and next steps.",
  alternates: { canonical: "/lab/journal" },
};

export default function LabJournalPage() {
  return (
    <>
      <PageHeader label="BIRYA Lab · lab journal" title={["Research", "notes."]} intro="Short, honest notes from the lab bench: what we tried, what worked, what didn't. For longer thinking, read the BIRYA Journal.">
        <div className="mt-8 flex flex-wrap gap-6 text-[0.9375rem] font-medium">
          <Link href="/lab" className="group/l inline-flex items-center gap-2">
            <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/l:border-fg">Back to the Lab</span> <ArrowUpRight size={15} />
          </Link>
          <Link href="/journal" className="group/l inline-flex items-center gap-2 text-fg2">
            <span className="border-b border-transparent pb-0.5 transition-colors group-hover/l:border-fg">BIRYA Journal</span> <ArrowUpRight size={15} />
          </Link>
        </div>
      </PageHeader>
      <section className="pb-28 md:pb-36">
        <div className="shell space-y-5">
          {labNotes.map((n) => {
            const exp = experiments.find((e) => e.id === n.experiment);
            return (
              <article key={n.id} id={n.id} className="scroll-mt-28 overflow-hidden rounded-2xl border border-line bg-elevated">
                <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line p-6 md:p-8">
                  <div>
                    <p className="text-[0.875rem] text-muted">{formatDate(n.date)}</p>
                    <h2 className="mt-2 font-display text-[clamp(1.5rem,2.6vw,2.125rem)] font-medium leading-tight tracking-[-0.025em]">{n.title}</h2>
                  </div>
                  {exp && (
                    <Link href={`/lab/${exp.slug}`} className="group/e inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-line-strong hover:text-fg">
                      {exp.id.replace("LAB ", "Lab ")} · {exp.title} <ArrowUpRight size={13} />
                    </Link>
                  )}
                </header>
                <dl className="grid grid-cols-1 gap-px bg-line md:grid-cols-5">
                  {(
                    [
                      ["Explored", n.explored],
                      ["What worked", n.worked],
                      ["What didn't", n.failed],
                      ["Discovery", n.discovery],
                      ["Next", n.next],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} className="bg-elevated p-5 md:p-6">
                      <dt className="mb-2 text-[0.8125rem] font-semibold text-fg">{k}</dt>
                      <dd className="text-[0.9375rem] leading-relaxed text-fg2">{v}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}

import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { ArticleCover } from "@/components/journal/ArticleCover";
import { PageHeader } from "@/components/layout/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import type { Lang } from "@/i18n/config";
import Link from "@/i18n/Link";
import { pageMeta } from "@/i18n/metadata";
import { getT, setLang } from "@/i18n/server";
import { getArticles } from "@/lib/articles";
import { formatDate } from "@/lib/utils";

const TEXT = {
  en: {
    meta: { title: "Journal — Field Notes", description: "Writing on AI agents, Business Central, data architecture, automation and enterprise integration by Daniil Biriukov." },
    head: { label: "Journal · field notes", title: ["Thinking *beyond*", "the implementation."], intro: "Practical writing on AI, ERP, data and integration — clear enough for business readers, detailed enough for the engineers who build it." },
    latest: "Latest",
    read: "Read the article",
  },
  sl: {
    meta: { title: "Zapisi iz prakse", description: "Zapisi o agentih UI, Business Centralu, podatkovni arhitekturi, avtomatizaciji in integracijah. Avtor: Daniil Biriukov." },
    head: { label: "Zapisi · iz prakse", title: ["Razmislek *onkraj*", "same izvedbe."], intro: "Praktični zapisi o umetni inteligenci, ERP‑ju, podatkih in integracijah. Dovolj jasni za vodje, dovolj natančni za inženirje, ki to gradijo." },
    latest: "Najnovejše",
    read: "Preberite zapis",
  },
  ru: {
    meta: { title: "Журнал — заметки из практики", description: "Статьи об ИИ-агентах, Business Central, архитектуре данных, автоматизации и интеграциях. Автор: Даниил Бирюков." },
    head: { label: "Журнал · заметки из практики", title: ["Мысли *шире*,", "чем внедрение."], intro: "Практичные статьи об ИИ, ERP, данных и интеграциях: достаточно понятные для руководителей и достаточно подробные для инженеров." },
    latest: "Новое",
    read: "Читать статью",
  },
};

const MINUTES = { en: "min read", sl: "min branja", ru: "мин чтения" };
/** "7 min read" */
export const minutes = (lang: Lang, n: number) => `${n} ${MINUTES[lang]}`;

export const journalMeta = (lang: Lang): Metadata => pageMeta(lang, "/journal", TEXT[lang].meta);

export async function JournalView({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT(TEXT);
  const [lead, ...rest] = await getArticles(lang);
  return (
    <>
      <PageHeader {...t.head} />
      <section className="pb-24 md:pb-32">
        <div className="shell">
          {lead && (
            <Reveal>
              <Link href={`/journal/${lead.slug}`} className="group/l block">
                <ArticleCover slug={lead.slug} eager sizes="(min-width: 1360px) 1250px, 100vw" category={lead.category} className="aspect-[16/10] md:aspect-[21/10]" />
                <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10">
                  <div className="md:col-span-3">
                    <p className="text-[0.875rem] text-muted">
                      {t.latest} · {formatDate(lead.date, lang)}
                    </p>
                    <p className="mt-1 text-[0.875rem] text-muted">{minutes(lang, lead.readingTime)}</p>
                  </div>
                  <div className="md:col-span-9">
                    <h2 className="max-w-[24ch] font-display text-[clamp(2rem,4vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.035em]">{lead.title}</h2>
                    <p className="lede mt-5 max-w-2xl">{lead.excerpt}</p>
                    <span className="mt-7 inline-flex items-center gap-2 text-[0.9375rem] font-medium">
                      <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/l:border-accent">{t.read}</span>
                      <ArrowUpRight size={16} className="text-accent transition-transform group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5" />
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
                    <p className="text-[0.875rem] font-medium text-accent">{a.category}</p>
                    <p className="mt-1 text-[0.875rem] text-muted">{formatDate(a.date, lang)}</p>
                    <p className="text-[0.875rem] text-muted">{minutes(lang, a.readingTime)}</p>
                  </div>
                  <div className="md:col-span-6">
                    <h3 className="font-display text-[clamp(1.5rem,2.4vw,2.125rem)] font-medium leading-[1.12] tracking-[-0.025em] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/a:translate-x-1">{a.title}</h3>
                    <p className="mt-3 max-w-xl leading-relaxed text-fg2">{a.excerpt}</p>
                  </div>
                  <div className="md:col-span-3">
                    <ArticleCover slug={a.slug} sizes="(min-width: 768px) 25vw, 100vw" showLabel={false} className="aspect-[4/3] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/a:scale-[1.02]" />
                  </div>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

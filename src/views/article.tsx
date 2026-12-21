import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getArticle, getRelated } from "@/lib/articles";
import { MdxContent } from "@/components/journal/MdxContent";
import { ReadingProgress } from "@/components/journal/ReadingProgress";
import { Toc } from "@/components/journal/Toc";
import { ArticleCover } from "@/components/journal/ArticleCover";
import { WolfMark } from "@/components/brand/WolfMark";
import { RevealLines } from "@/components/ui/Reveal";
import { site, siteText } from "@/data/site";
import type { Lang } from "@/i18n/config";
import Link from "@/i18n/Link";
import { pageMeta } from "@/i18n/metadata";
import { getT, setLang } from "@/i18n/server";
import { formatDate } from "@/lib/utils";
import { minutes } from "./journal";

const TEXT = {
  en: { more: "Keep reading" },
  sl: { more: "Preberite še" },
  ru: { more: "Читайте дальше" },
};

export async function articleMeta(lang: Lang, slug: string): Promise<Metadata> {
  const a = await getArticle(lang, slug);
  if (!a) return {};
  return {
    ...pageMeta(lang, `/journal/${slug}`, {
      title: a.meta.title,
      description: a.meta.excerpt,
      openGraph: { type: "article", title: a.meta.title, publishedTime: a.meta.date, authors: [site.founder.name] },
    }),
    authors: [{ name: site.founder.name }],
  };
}

export async function ArticleView({ lang, slug }: { lang: Lang; slug: string }) {
  setLang(lang);
  const t = getT(TEXT);
  const s = getT(siteText);
  const a = await getArticle(lang, slug);
  if (!a) notFound();
  const related = await getRelated(lang, slug, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: a.meta.title,
    inLanguage: lang,
    datePublished: a.meta.date,
    author: { "@type": "Person", name: site.founder.name },
    publisher: { "@type": "Organization", name: "BIRYA" },
    description: a.meta.excerpt,
  };

  return (
    <article>
      <ReadingProgress targetId="article-body" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="relative pb-14 pt-32 md:pt-44">
        <div className="shell relative">
          <nav aria-label="Breadcrumb" className="mb-12 text-[0.875rem] text-muted">
            <Link href="/journal" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
              <ArrowLeft size={14} /> {s.nav.journal}
            </Link>
          </nav>
          <p className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.875rem] text-muted">
            <span className="rounded-full bg-accent-fill px-3 py-1 font-medium text-on-accent">{a.meta.category}</span>
            <span>{formatDate(a.meta.date, lang)}</span>
            <span aria-hidden>·</span>
            <span>{minutes(lang, a.meta.readingTime)}</span>
          </p>
          <RevealLines as="h1" lines={[a.meta.title]} className="max-w-[22ch] font-display text-[clamp(2.25rem,5.2vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.035em]" />
          <p className="lede mt-8 max-w-2xl">{a.meta.excerpt}</p>
          <div className="mt-10 flex items-center gap-4 border-t border-line pt-6">
            <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-full border border-line">
              {site.founder.avatar ? (
                <Image src={site.founder.avatar} alt="" fill sizes="44px" className="object-cover" />
              ) : (
                <WolfMark size={18} />
              )}
            </span>
            <span>
              <span className="block text-[0.9375rem] font-medium">{site.founder.name}</span>
              <span className="block text-[0.8125rem] text-muted">{s.role}</span>
            </span>
          </div>
        </div>
      </header>

      <div className="shell pb-16 md:pb-20" aria-hidden>
        <ArticleCover slug={slug} eager sizes="(min-width: 1360px) 1250px, 100vw" showLabel={false} className="aspect-[16/7] md:aspect-[21/8]" />
      </div>

      <div className="shell grid grid-cols-1 gap-14 pb-24 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28">
            <Toc headings={a.headings} />
            <div className="mt-10 flex flex-wrap gap-1.5">
              {a.meta.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-line px-2.5 py-1 text-[0.75rem] text-muted">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </aside>
        <div id="article-body" className="prose-birya min-w-0 lg:col-span-8 lg:col-start-5">
          <MdxContent source={a.body} />
        </div>
      </div>

      <section className="py-20" aria-labelledby="related">
        <div className="shell">
          <h2 id="related" className="display-md mb-10">
            {t.more}
          </h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/journal/${r.slug}`} className="group/r flex h-full flex-col">
                  <ArticleCover slug={r.slug} sizes="(min-width: 768px) 32vw, 100vw" showLabel={false} className="aspect-[4/3] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/r:scale-[1.02]" />
                  <span className="mt-5 text-[0.8125rem] text-muted">
                    <span className="font-medium text-accent">{r.category}</span> · {minutes(lang, r.readingTime)}
                  </span>
                  <span className="mt-2 flex items-start justify-between gap-4 font-display text-[1.375rem] font-medium leading-snug tracking-[-0.02em]">
                    {r.title}
                    <ArrowUpRight size={18} className="mt-1 shrink-0 text-muted transition-all group-hover/r:-translate-y-0.5 group-hover/r:translate-x-0.5 group-hover/r:text-accent" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </article>
  );
}

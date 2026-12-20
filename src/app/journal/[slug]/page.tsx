import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getArticle, getArticles, getRelated } from "@/lib/articles";
import { MdxContent } from "@/components/journal/MdxContent";
import { ReadingProgress } from "@/components/journal/ReadingProgress";
import { Toc } from "@/components/journal/Toc";
import { ArticleCover } from "@/components/journal/ArticleCover";
import { WolfMark } from "@/components/brand/WolfMark";
import { RevealLines } from "@/components/ui/Reveal";
import { site } from "@/data/site";
import { formatDate } from "@/lib/utils";

export async function generateStaticParams() {
  return (await getArticles()).map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return {};
  return {
    title: a.meta.title,
    description: a.meta.excerpt,
    authors: [{ name: site.founder.name }],
    alternates: { canonical: `/journal/${slug}` },
    openGraph: { type: "article", title: a.meta.title, description: a.meta.excerpt, publishedTime: a.meta.date, authors: [site.founder.name] },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) notFound();
  const related = await getRelated(slug, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: a.meta.title,
    datePublished: a.meta.date,
    author: { "@type": "Person", name: site.founder.name },
    publisher: { "@type": "Organization", name: "BIRYA" },
    description: a.meta.excerpt,
  };

  return (
    <article>
      <ReadingProgress targetId="article-body" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="relative overflow-hidden pb-14 pt-32 md:pt-44">
        <div className="shell relative">
          <nav aria-label="Breadcrumb" className="mb-12 text-[0.875rem] text-muted">
            <Link href="/journal" className="inline-flex items-center gap-1.5 transition-colors hover:text-fg">
              <ArrowLeft size={14} /> Journal
            </Link>
          </nav>
          <p className="mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.875rem] text-muted">
            <span className="rounded-full border border-line bg-elevated px-2.5 py-1 font-medium text-fg">{a.meta.category}</span>
            <span>{formatDate(a.meta.date)}</span>
            <span aria-hidden>·</span>
            <span>{a.meta.readingTime} min read</span>
          </p>
          <RevealLines as="h1" immediate lines={[a.meta.title]} className="max-w-[22ch] font-display text-[clamp(2.25rem,5.2vw,4.75rem)] font-medium leading-[1.02] tracking-[-0.035em]" />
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
              <span className="block text-[0.8125rem] text-muted">{site.founder.role}</span>
            </span>
          </div>
        </div>
      </header>

      <div className="shell pb-16 md:pb-20" aria-hidden>
        <ArticleCover slug={slug} showLabel={false} className="aspect-[16/7] md:aspect-[21/8]" />
      </div>

      <div className="shell grid grid-cols-1 gap-14 pb-24 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28">
            <Toc headings={a.headings} />
            <div className="mt-10 flex flex-wrap gap-1.5">
              {a.meta.tags.map((t) => (
                <span key={t} className="rounded-full border border-line px-2.5 py-1 text-[0.75rem] text-muted">
                  {t}
                </span>
              ))}
            </div>
          </div>
        </aside>
        <div id="article-body" className="prose-birya min-w-0 lg:col-span-8 lg:col-start-5">
          <MdxContent source={a.body} />
        </div>
      </div>

      <section className="border-t border-line py-20" aria-labelledby="related">
        <div className="shell">
          <h2 id="related" className="display-md mb-10">
            Keep reading
          </h2>
          <ul className="grid grid-cols-1 gap-x-6 gap-y-12 md:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/journal/${r.slug}`} className="group/r flex h-full flex-col">
                  <ArticleCover slug={r.slug} showLabel={false} className="aspect-[4/3] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/r:scale-[1.02]" />
                  <span className="mt-5 text-[0.8125rem] text-muted">
                    {r.category} · {r.readingTime} min
                  </span>
                  <span className="mt-2 flex items-start justify-between gap-4 font-display text-[1.375rem] font-medium leading-snug tracking-[-0.02em]">
                    {r.title}
                    <ArrowUpRight size={18} className="mt-1 shrink-0 text-muted transition-all group-hover/r:-translate-y-0.5 group-hover/r:translate-x-0.5 group-hover/r:text-fg" />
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

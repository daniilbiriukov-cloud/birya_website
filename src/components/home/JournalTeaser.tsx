import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getArticles } from "@/lib/articles";
import { formatDate } from "@/lib/utils";
import { Reveal } from "@/components/ui/Reveal";
import { ArticleCover } from "@/components/journal/ArticleCover";

export async function JournalTeaser() {
  const [lead, ...rest] = (await getArticles()).slice(0, 4);
  if (!lead) return null;
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
      <Reveal className="lg:col-span-6">
        <Link href={`/journal/${lead.slug}`} className="group/l block">
          <ArticleCover slug={lead.slug} category={lead.category} className="aspect-[4/3]" />
          <p className="label mt-6">
            {lead.category} · {formatDate(lead.date)} · {lead.readingTime} min read
          </p>
          <h3 className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.3rem)] leading-[1.1] tracking-[-0.025em] transition-colors group-hover/l:text-fg2">{lead.title}</h3>
          <p className="mt-3 max-w-xl text-[1rem] leading-relaxed text-muted">{lead.excerpt}</p>
        </Link>
      </Reveal>
      <ul className="border-t border-line lg:col-span-6">
        {rest.map((a) => (
          <Reveal as="li" key={a.slug} y={14} className="border-b border-line">
            <Link href={`/journal/${a.slug}`} className="group/j grid grid-cols-[1fr_auto] gap-4 py-7">
              <span>
                <span className="label">
                  {a.category} · {a.readingTime} min read
                </span>
                <span className="mt-1.5 block font-display text-[1.35rem] leading-snug tracking-[-0.015em] transition-colors group-hover/j:text-fg2">{a.title}</span>
              </span>
              <ArrowUpRight size={18} className="mt-1 text-subtle transition-all duration-300 group-hover/j:-translate-y-0.5 group-hover/j:translate-x-0.5 group-hover/j:text-fg" />
            </Link>
          </Reveal>
        ))}
        <li className="pt-7">
          <Link href="/journal" className="group/a inline-flex items-center gap-2 font-medium">
            <span className="border-b border-line-strong pb-0.5 group-hover/a:border-fg">All field notes</span> <ArrowUpRight size={15} />
          </Link>
        </li>
      </ul>
    </div>
  );
}

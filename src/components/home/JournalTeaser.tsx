import { ArrowUpRight } from "lucide-react";
import { ArticleCover } from "@/components/journal/ArticleCover";
import { MoreLink } from "@/components/ui/MoreLink";
import { Reveal } from "@/components/ui/Reveal";
import Link from "@/i18n/Link";
import { getLang, getT } from "@/i18n/server";
import { getArticles } from "@/lib/articles";
import { formatDate } from "@/lib/utils";
import { minutes } from "@/views/journal";

const ALL = { en: "All articles", sl: "Vsi zapisi", ru: "Все статьи" };

export async function JournalTeaser() {
  const lang = getLang();
  const all = getT(ALL);
  const [lead, ...rest] = (await getArticles(lang)).slice(0, 4);
  if (!lead) return null;
  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
      <Reveal className="lg:col-span-6">
        <Link href={`/journal/${lead.slug}`} className="group/l block">
          <ArticleCover slug={lead.slug} category={lead.category} className="aspect-[4/3]" />
          <p className="label mt-6">
            {formatDate(lead.date, lang)} · {minutes(lang, lead.readingTime)}
          </p>
          <h3 className="mt-2 font-display text-[clamp(1.6rem,2.6vw,2.3rem)] leading-[1.1] tracking-[-0.025em] transition-colors group-hover/l:text-accent">{lead.title}</h3>
          <p className="mt-3 max-w-xl text-[1rem] leading-relaxed text-muted">{lead.excerpt}</p>
        </Link>
      </Reveal>
      <ul className="border-t border-line lg:col-span-6">
        {rest.map((a) => (
          <Reveal as="li" key={a.slug} y={14} className="border-b border-line">
            <Link href={`/journal/${a.slug}`} className="group/j grid grid-cols-[1fr_auto] gap-4 py-7">
              <span>
                <span className="label">
                  <span className="text-accent">{a.category}</span> · {minutes(lang, a.readingTime)}
                </span>
                <span className="mt-1.5 block font-display text-[1.35rem] leading-snug tracking-[-0.015em] transition-colors group-hover/j:text-accent">{a.title}</span>
              </span>
              <ArrowUpRight size={18} className="mt-1 text-subtle transition-all duration-300 group-hover/j:-translate-y-0.5 group-hover/j:translate-x-0.5 group-hover/j:text-accent" />
            </Link>
          </Reveal>
        ))}
        <li className="pt-7">
          <MoreLink href="/journal">{all}</MoreLink>
        </li>
      </ul>
    </div>
  );
}

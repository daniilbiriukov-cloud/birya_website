"use client";

import { ArrowUpRight } from "lucide-react";
import { WolfMark } from "@/components/brand/WolfMark";
import { Wordmark } from "@/components/brand/Wordmark";
import { activeSocials, navigation, site, siteText } from "@/data/site";
import { useT } from "@/i18n/client";
import Link from "@/i18n/Link";
import { BackToTop } from "./BackToTop";

const TEXT = {
  en: { line: "Independent thinking. Connected systems. Intelligent engineering.", pages: "Pages", more: "More", brand: "Brand identity", where: "Connect", rights: "All rights reserved." },
  sl: { line: "Neodvisno razmišljanje. Povezani sistemi. Pameten inženiring.", pages: "Strani", more: "Več", brand: "Celostna podoba", where: "Povežimo se", rights: "Vse pravice pridržane." },
  ru: { line: "Независимое мышление. Связанные системы. Умная инженерия.", pages: "Страницы", more: "Ещё", brand: "Фирменный стиль", where: "На связи", rights: "Все права защищены." },
};

export function Footer() {
  const s = useT(siteText);
  const t = useT(TEXT);
  const columns = [
    { title: t.pages, links: navigation.map((n) => ({ label: s.nav[n.id], href: n.href as string })) },
    { title: t.more, links: [{ label: s.nav.contact, href: "/contact" }, { label: t.brand, href: "/brand" }] },
  ];
  return (
    <footer className="relative">
      <div className="shell pb-10 pt-20 md:pt-28">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12">
          <div className="md:col-span-12 lg:col-span-6">
            <WolfMark size={34} crest className="text-fg" />
            <p className="display-md mt-8 max-w-[20ch]">{t.line}</p>
            <a href={`mailto:${site.email}`} className="group/m mt-8 inline-flex items-center gap-2 text-lg text-fg">
              <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/m:border-accent">{site.email}</span>
              <ArrowUpRight size={16} className="text-accent transition-transform duration-300 group-hover/m:-translate-y-0.5 group-hover/m:translate-x-0.5" />
            </a>
          </div>
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title} className="md:col-span-4 lg:col-span-2">
              <p className="label mb-4">{c.title}</p>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[0.9375rem] text-fg2 transition-colors hover:text-accent">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="md:col-span-4 lg:col-span-2">
            <p className="label mb-4">{t.where}</p>
            <ul className="space-y-2.5 text-[0.9375rem]">
              {activeSocials().map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noreferrer" className="text-fg2 hover:text-accent">
                    {l.label} ↗
                  </a>
                </li>
              ))}
              <li className="text-fg2">{s.location}</li>
            </ul>
          </div>
        </div>
        <div className="mt-24 select-none text-fg/[0.08]" aria-hidden>
          <Wordmark height={200} registered={false} className="h-auto w-full" />
        </div>
      </div>
      <div className="border-t border-line bg-bg/70">
        <div className="shell flex flex-wrap items-center justify-between gap-4 py-6 text-[0.8125rem] text-fg2">
          <span>© 2026 BIRYA. {t.rights}</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Wordmark } from "@/components/brand/Wordmark";
import { WolfMark } from "@/components/brand/WolfMark";
import { activeSocials, site } from "@/data/site";
import { BackToTop } from "./BackToTop";

const columns = [
  {
    title: "Studio",
    links: [
      { label: "Solutions", href: "/solutions" },
      { label: "Selected Work", href: "/work" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Journal", href: "/journal" },
      { label: "BIRYA Lab", href: "/lab" },
      { label: "Lab notes", href: "/lab/journal" },
      { label: "Brand identity", href: "/brand" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative border-t border-line bg-bg">
      <div className="shell pb-8 pt-20 md:pt-28">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12">
          <div className="md:col-span-6">
            <WolfMark size={34} crest className="text-fg" />
            <p className="display-md mt-8 max-w-[18ch]">Independent thinking. Connected systems. Intelligent engineering.</p>
            <a href={`mailto:${site.email}`} className="group/m mt-8 inline-flex items-center gap-2 text-lg text-fg">
              <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/m:border-fg">{site.email}</span>
              <ArrowUpRight size={16} className="text-muted transition-transform duration-300 group-hover/m:-translate-y-0.5 group-hover/m:translate-x-0.5" />
            </a>
          </div>
          {columns.map((c) => (
            <nav key={c.title} aria-label={c.title} className="md:col-span-2">
              <p className="label mb-4">{c.title}</p>
              <ul className="space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-[0.9375rem] text-fg2 transition-colors hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="md:col-span-2">
            <p className="label mb-4">Elsewhere</p>
            <ul className="space-y-2.5 text-[0.9375rem]">
              {activeSocials().map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="text-fg2 hover:text-fg">
                    {s.label} ↗
                  </a>
                </li>
              ))}
              <li className="text-muted">{site.location}</li>
            </ul>
          </div>
        </div>

        <div className="mt-24 select-none text-fg/[0.07] dark:text-fg/[0.08]" aria-hidden>
          <Wordmark height={200} registered={false} className="h-auto w-full" />
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 text-[0.8125rem] text-muted">
          <span>© 2026 BIRYA. All rights reserved.</span>
          <span className="hidden md:inline">Engineering intelligence into business.</span>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}

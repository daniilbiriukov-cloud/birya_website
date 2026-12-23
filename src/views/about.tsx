import type { Metadata } from "next";
import { AboutSection } from "@/components/about/AboutSection";
import { WorkingWithMe } from "@/components/about/WorkingWithMe";
import { PageHeader } from "@/components/layout/PageHeader";
import { TechEcosystem } from "@/components/stack/TechEcosystem";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteText } from "@/data/site";
import { getTechnologies } from "@/data/technologies";
import type { Lang } from "@/i18n/config";
import { pageMeta } from "@/i18n/metadata";
import { getT, setLang } from "@/i18n/server";

const TEXT = {
  en: {
    meta: { title: "About — Daniil Biriukov", description: "Daniil Biriukov, founder and technology architect of BIRYA — working at the intersection of enterprise systems, data analytics and intelligent automation." },
    head: { label: "About · the person behind BIRYA", title: ["Business understanding", "meets *engineering*", "thinking."] },
    working: { label: "How I work", title: ["What it’s like", "to *work with me.*"] },
    tools: { label: "Tools", title: ["What I *work with.*"], intro: "First the problem, then the tool. These are the ones I use." },
    end: "Building BIRYA one well-engineered system at a time.",
  },
  sl: {
    meta: { title: "O nas — Daniil Biriukov", description: "Daniil Biriukov, ustanovitelj in tehnološki arhitekt BIRYA, dela na stičišču poslovnih sistemov, podatkovne analitike in pametne avtomatizacije." },
    head: { label: "O nas · človek za znamko BIRYA", title: ["Razumevanje", "poslovanja in", "*inženirska* misel."] },
    working: { label: "Kako delam", title: ["Kako je", "*delati z mano.*"] },
    tools: { label: "Orodja", title: ["S čim *delam.*"], intro: "Najprej problem, potem orodje. To so tista, ki jih uporabljam." },
    end: "BIRYA nastaja z enim dobro zgrajenim sistemom za drugim.",
  },
  ru: {
    meta: { title: "О нас — Даниил Бирюков", description: "Даниил Бирюков, основатель и технологический архитектор BIRYA: на стыке корпоративных систем, анализа данных и умной автоматизации." },
    head: { label: "О нас · человек, который стоит за BIRYA", title: ["Понимание", "бизнеса и", "*инженерный* подход."] },
    working: { label: "Как я работаю", title: ["Каково", "*работать со мной.*"] },
    tools: { label: "Инструменты", title: ["С чем я *работаю.*"], intro: "Сначала задача, потом инструмент. Вот те, которыми я пользуюсь." },
    end: "BIRYA растёт от одной хорошо построенной системы к другой.",
  },
};

export const aboutMeta = (lang: Lang): Metadata => pageMeta(lang, "/about", TEXT[lang].meta);

export function AboutView({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT(TEXT);
  return (
    <>
      <PageHeader {...t.head} />
      <section className="pb-24 md:pb-32">
        <div className="shell">
          <AboutSection />
        </div>
      </section>
      <section className="py-24 md:py-32">
        <div className="shell">
          <SectionHeader {...t.working} />
          <div className="mt-16">
            <WorkingWithMe />
          </div>
        </div>
      </section>
      <section className="py-24 md:py-32">
        <div className="shell">
          <SectionHeader {...t.tools} />
          <div className="mt-16">
            <TechEcosystem categories={getTechnologies(lang)} />
          </div>
          <div className="mt-24 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-12">
            <p className="max-w-xl font-display text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-snug tracking-[-0.02em]">{t.end}</p>
            <Button href="/contact">{siteText[lang].talk}</Button>
          </div>
        </div>
      </section>
    </>
  );
}

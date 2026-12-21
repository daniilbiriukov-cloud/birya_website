import type { Metadata } from "next";
import { AboutSection } from "@/components/about/AboutSection";
import { Philosophy } from "@/components/home/Philosophy";
import { PageHeader } from "@/components/layout/PageHeader";
import { TechEcosystem } from "@/components/stack/TechEcosystem";
import { Button } from "@/components/ui/Button";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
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
    principles: { label: "How I work", title: ["Principles that", "*shape* every project."] },
    tools: { label: "Tools", title: ["What I work with,", "and what I’m *exploring.*"], intro: "The technology follows the problem. These are the platforms I use in daily work, and the ones I’m researching." },
    end: "Building BIRYA one well-engineered system at a time.",
  },
  sl: {
    meta: { title: "O nas — Daniil Biriukov", description: "Daniil Biriukov, ustanovitelj in tehnološki arhitekt BIRYA, dela na stičišču poslovnih sistemov, podatkovne analitike in pametne avtomatizacije." },
    head: { label: "O nas · človek za znamko BIRYA", title: ["Razumevanje", "poslovanja in", "*inženirska* misel."] },
    principles: { label: "Kako delam", title: ["Načela, ki", "*oblikujejo* vsak projekt."] },
    tools: { label: "Orodja", title: ["S čim delam", "in kaj *raziskujem.*"], intro: "Tehnologija sledi problemu. To so platforme, ki jih uporabljam vsak dan, in tiste, ki jih raziskujem." },
    end: "BIRYA nastaja z enim dobro zgrajenim sistemom za drugim.",
  },
  ru: {
    meta: { title: "О нас — Даниил Бирюков", description: "Даниил Бирюков, основатель и технологический архитектор BIRYA: на стыке корпоративных систем, анализа данных и умной автоматизации." },
    head: { label: "О нас · человек, который стоит за BIRYA", title: ["Понимание", "бизнеса и", "*инженерный* подход."] },
    principles: { label: "Как я работаю", title: ["Принципы, на которых", "*держится* каждый проект."] },
    tools: { label: "Инструменты", title: ["С чем я работаю", "и что *исследую.*"], intro: "Технология следует за задачей. Это платформы, которыми я пользуюсь каждый день, и те, что изучаю." },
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
      <section className="pb-12">
        <div className="shell">
          <Reveal className="group/photo relative aspect-[4/3] overflow-hidden rounded-[1.4rem] border border-line bg-black sm:aspect-[16/10] md:aspect-[21/10]">
            <Photo id="wolf" sizes="(min-width: 1360px) 1250px, 100vw" className="group-hover/photo:scale-[1.03]" />
          </Reveal>
        </div>
      </section>
      <section className="py-24 md:py-32">
        <div className="shell">
          <SectionHeader {...t.principles} />
          <div className="mt-16">
            <Philosophy />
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

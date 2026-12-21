import { AboutSection } from "@/components/about/AboutSection";
import { WorkList } from "@/components/case-studies/WorkList";
import { ContactSection } from "@/components/contact/ContactSection";
import { Hero } from "@/components/hero/Hero";
import { AutopilotSection } from "@/components/home/AutopilotSection";
import { JournalTeaser } from "@/components/home/JournalTeaser";
import { Philosophy } from "@/components/home/Philosophy";
import { ValueProps } from "@/components/home/ValueProps";
import { ProcessTimeline } from "@/components/process/ProcessTimeline";
import { SolutionsExplorer } from "@/components/solutions/SolutionsExplorer";
import { MoreLink } from "@/components/ui/MoreLink";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getSolutions } from "@/data/solutions";
import type { Lang } from "@/i18n/config";
import { getT, setLang } from "@/i18n/server";

const TEXT = {
  en: {
    what: {
      label: "What we do",
      lead: "BIRYA helps companies get more from the systems they already have — by connecting them, automating the repetitive work around them and turning their data into decisions.",
      aside: "Clear engineering, explained in plain language.",
    },
    solutions: {
      label: "Solutions",
      title: ["Six ways we make", "complex operations *simpler.*"],
      intro: "Every service starts with a business problem, not a technology. Open any of them to see what it solves, what you get and a practical example.",
      all: "All solutions",
    },
    motion: "Automation in motion",
    work: {
      label: "Selected work",
      title: ["From complex problems", "to *engineered* solutions."],
      intro: "Six independent prototypes, each with a working demonstration. They show how we approach real business problems — clearly labelled as concepts, with fictional sample data.",
      all: "All six case studies",
    },
    process: { label: "How we work", title: ["Good engineering begins", "with *understanding* the problem."] },
    about: { label: "About", title: ["Business understanding", "meets *engineering* thinking."] },
    journal: {
      label: "Journal",
      title: ["Thinking *beyond*", "the implementation."],
      intro: "Practical writing on AI, ERP, data and integration — useful for business readers, detailed enough for engineers.",
    },
  },
  sl: {
    what: {
      label: "Kaj počnemo",
      lead: "BIRYA podjetjem pomaga dobiti več iz sistemov, ki jih že imajo: poveže jih, avtomatizira ponavljajoče se delo okoli njih in podatke spremeni v odločitve.",
      aside: "Jasen inženiring, razložen v preprostem jeziku.",
    },
    solutions: {
      label: "Rešitve",
      title: ["Šest poti, kako zapleteno", "poslovanje *poenostavimo.*"],
      intro: "Vsaka storitev se začne pri poslovnem problemu, ne pri tehnologiji. Odprite katero koli in poglejte, kaj rešuje, kaj dobite in kako je to videti v praksi.",
      all: "Vse rešitve",
    },
    motion: "Avtomatizacija v gibanju",
    work: {
      label: "Izbrani projekti",
      title: ["Od zapletenih problemov", "do *premišljenih* rešitev."],
      intro: "Šest samostojnih prototipov, vsak z delujočim prikazom. Pokažejo, kako se lotimo resničnih poslovnih problemov. Jasno so označeni kot koncepti, podatki v njih so izmišljeni.",
      all: "Vseh šest študij",
    },
    process: { label: "Kako delamo", title: ["Dober inženiring se začne", "z *razumevanjem* problema."] },
    about: { label: "O nas", title: ["Razumevanje poslovanja", "in *inženirski* način razmišljanja."] },
    journal: {
      label: "Zapisi",
      title: ["Razmislek *onkraj*", "same izvedbe."],
      intro: "Praktični zapisi o umetni inteligenci, ERP‑ju, podatkih in integracijah. Uporabni za vodje, dovolj natančni za inženirje.",
    },
  },
  ru: {
    what: {
      label: "Что мы делаем",
      lead: "BIRYA помогает компаниям получать больше от систем, которые у них уже есть: связывает их между собой, автоматизирует рутину вокруг них и превращает данные в решения.",
      aside: "Понятная инженерия, объяснённая простым языком.",
    },
    solutions: {
      label: "Решения",
      title: ["Шесть способов сделать", "сложную работу *проще.*"],
      intro: "Каждая услуга начинается с задачи бизнеса, а не с технологии. Откройте любую: увидите, какую проблему она решает, что вы получите и пример из практики.",
      all: "Все решения",
    },
    motion: "Автоматизация в действии",
    work: {
      label: "Избранные проекты",
      title: ["От сложных задач", "к *продуманным* решениям."],
      intro: "Шесть самостоятельных прототипов, и каждый можно попробовать прямо на странице. Они показывают, как мы подходим к реальным задачам бизнеса. Это концепции, данные в них вымышленные.",
      all: "Все шесть проектов",
    },
    process: { label: "Как мы работаем", title: ["Хорошая инженерия", "начинается с *понимания* задачи."] },
    about: { label: "О нас", title: ["Понимание бизнеса", "и *инженерный* подход."] },
    journal: {
      label: "Журнал",
      title: ["Мысли *шире*,", "чем внедрение."],
      intro: "Практичные статьи об ИИ, ERP, данных и интеграциях: полезные для руководителей и достаточно подробные для инженеров.",
    },
  },
};

const section = "relative scroll-mt-20 py-24 md:py-32";

export function HomeView({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT(TEXT);
  return (
    <>
      <Hero />

      <section id="intro" className={section} aria-labelledby="intro-title">
        <div className="shell">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <p className="eyebrow flex items-center gap-3 self-start md:col-span-3 md:pt-3">
              <span className="text-fg">01</span>
              <span className="h-px w-6 bg-line-strong" aria-hidden />
              <span>{t.what.label}</span>
            </p>
            <Reveal className="md:col-span-9">
              <h2 id="intro-title" className="max-w-[34ch] font-display text-[clamp(1.6rem,2.9vw,2.6rem)] font-medium leading-[1.2] tracking-[-0.025em]">
                {t.what.lead} <span className="text-muted">{t.what.aside}</span>
              </h2>
            </Reveal>
          </div>
          <div className="mt-16 md:mt-20">
            <ValueProps />
          </div>
        </div>
      </section>

      <section id="solutions" className={section}>
        <div className="shell">
          <SectionHeader number="02" {...t.solutions} aside={<MoreLink href="/solutions">{t.solutions.all}</MoreLink>} />
          <div className="mt-16">
            <SolutionsExplorer solutions={getSolutions(lang)} defaultOpen={0} />
          </div>
        </div>
      </section>

      <section id="autopilot" className={section} aria-label={t.motion}>
        <div className="shell">
          <AutopilotSection number="03" />
        </div>
      </section>

      <section id="work" className={section}>
        <div className="shell">
          <SectionHeader number="04" {...t.work} aside={<MoreLink href="/work">{t.work.all}</MoreLink>} />
          <div className="mt-20">
            <WorkList limit={3} />
          </div>
        </div>
      </section>

      <section id="process" className={section}>
        <div className="shell">
          <SectionHeader number="05" {...t.process} />
          <div className="mt-20">
            <ProcessTimeline />
          </div>
          <div className="mt-24">
            <Philosophy />
          </div>
        </div>
      </section>

      <section id="about" className={section}>
        <div className="shell">
          <SectionHeader number="06" {...t.about} />
          <div className="mt-16">
            <AboutSection compact />
          </div>
        </div>
      </section>

      <section id="journal" className={section}>
        <div className="shell">
          <SectionHeader number="07" {...t.journal} />
          <div className="mt-16">
            <JournalTeaser />
          </div>
        </div>
      </section>

      <section id="contact" className="relative scroll-mt-20">
        <ContactSection />
      </section>
    </>
  );
}

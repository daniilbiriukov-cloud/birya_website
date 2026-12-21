import type { Metadata } from "next";
import { SystemMap } from "@/components/home/SystemMap";
import { PageHeader } from "@/components/layout/PageHeader";
import { LivePanel } from "@/components/live/LivePanel";
import { ProcessTimeline } from "@/components/process/ProcessTimeline";
import { SolutionsExplorer } from "@/components/solutions/SolutionsExplorer";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { siteText } from "@/data/site";
import { getSolutions } from "@/data/solutions";
import type { Lang } from "@/i18n/config";
import { pageMeta } from "@/i18n/metadata";
import { getT, setLang } from "@/i18n/server";

const TEXT = {
  en: {
    meta: { title: "Solutions — What We Engineer", description: "AI agents, ERP engineering (Business Central / AL), API & system integration, business intelligence, AI process optimisation and data engineering." },
    head: {
      label: "Solutions · six capabilities",
      title: ["Technology is only", "valuable when it", "*solves* something."],
      intro: "We connect your systems, automate the repetitive work around them and turn your data into decisions. Open any capability to see the problem it solves, what you get and a practical example.",
    },
    map: { label: "How it fits together", title: ["Six capabilities,", "one *connected* system."], intro: "Most projects touch more than one. Select a layer to see how it supports the others." },
    event: { title: "One event. Every system knows.", text: "A deal is won, goods arrive, a colleague joins. The change is recorded once and reaches the ERP, finance and reporting by itself, without anyone copying it across." },
    process: { label: "How we work", title: ["Good engineering begins", "with *understanding* the problem."] },
    end: "Have a system that should work better? Let’s look at it together.",
  },
  sl: {
    meta: { title: "Rešitve — kaj gradimo", description: "Agenti UI, razvoj ERP (Business Central / AL), API‑ji in integracija sistemov, poslovna inteligenca, optimizacija procesov z UI in podatkovni inženiring." },
    head: {
      label: "Rešitve · šest področij",
      title: ["Tehnologija ima", "vrednost le, kadar", "nekaj *reši.*"],
      intro: "Povežemo vaše sisteme, avtomatiziramo ponavljajoče se delo okoli njih in podatke spremenimo v odločitve. Odprite katero koli področje in poglejte, kateri problem rešuje, kaj dobite in kako je to videti v praksi.",
    },
    map: { label: "Kako se povezuje", title: ["Šest področij,", "en *povezan* sistem."], intro: "Večina projektov se dotakne več področij hkrati. Izberite plast in poglejte, kako podpira druge." },
    event: { title: "En dogodek. Vsi sistemi vedo.", text: "Posel je sklenjen, blago prispe, pride nova sodelavka. Sprememba se zapiše enkrat in sama doseže ERP, finance in poročila, ne da bi jo kdo prepisoval." },
    process: { label: "Kako delamo", title: ["Dober inženiring se začne", "z *razumevanjem* problema."] },
    end: "Imate sistem, ki bi moral delovati bolje? Poglejmo ga skupaj.",
  },
  ru: {
    meta: { title: "Решения — что мы создаём", description: "ИИ-агенты, разработка ERP (Business Central / AL), API и интеграция систем, бизнес-аналитика, оптимизация процессов с ИИ и инженерия данных." },
    head: {
      label: "Решения · шесть направлений",
      title: ["Технология ценна,", "только когда", "что-то *решает.*"],
      intro: "Мы связываем ваши системы, автоматизируем рутину вокруг них и превращаем данные в решения. Откройте любое направление: увидите, какую проблему оно решает, что вы получите и пример из практики.",
    },
    map: { label: "Как всё связано", title: ["Шесть направлений,", "одна *связанная* система."], intro: "Большинство проектов затрагивает сразу несколько. Выберите слой и посмотрите, как он поддерживает остальные." },
    event: { title: "Одно событие. Знают все системы.", text: "Сделка закрыта, товар приехал, пришёл новый коллега. Изменение записывается один раз и само доходит до ERP, финансов и отчётов, никто его не переписывает." },
    process: { label: "Как мы работаем", title: ["Хорошая инженерия", "начинается с *понимания* задачи."] },
    end: "Есть система, которая должна работать лучше? Посмотрим на неё вместе.",
  },
};

export const solutionsMeta = (lang: Lang): Metadata => pageMeta(lang, "/solutions", TEXT[lang].meta);

export function SolutionsView({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT(TEXT);
  return (
    <>
      <PageHeader {...t.head} />
      <section className="pb-24 md:pb-32">
        <div className="shell">
          <SolutionsExplorer solutions={getSolutions(lang)} defaultOpen={0} />
        </div>
      </section>
      <section className="py-24 md:py-32">
        <div className="shell">
          <SectionHeader {...t.map} />
          <div className="mt-16">
            <SystemMap />
          </div>
          <div className="mt-24 grid grid-cols-1 items-center gap-10 md:mt-32 lg:grid-cols-12">
            <LivePanel scene="circuit" className="h-[24rem] md:h-[34rem] lg:order-2 lg:col-span-8" />
            <div className="lg:col-span-4">
              <h3 className="display-md">{t.event.title}</h3>
              <Reveal className="mt-5 max-w-sm leading-relaxed text-fg2">{t.event.text}</Reveal>
            </div>
          </div>
        </div>
      </section>
      <section className="py-24 md:py-32">
        <div className="shell">
          <SectionHeader {...t.process} />
          <div className="mt-20">
            <ProcessTimeline />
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

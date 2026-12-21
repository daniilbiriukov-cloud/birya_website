import type { Metadata } from "next";
import { WorkList } from "@/components/case-studies/WorkList";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/SectionLabel";
import type { Lang } from "@/i18n/config";
import { pageMeta } from "@/i18n/metadata";
import { getT, setLang } from "@/i18n/server";

const TEXT = {
  en: {
    meta: { title: "Selected Work", description: "Six interactive engineering case studies: ERP integration, an MCP-based ERP assistant, executive analytics, an integration ecosystem, intelligent document workflows and enterprise data architecture." },
    head: {
      label: "Selected work · six case studies",
      title: ["From complex", "problems to", "*engineered* solutions."],
      intro: "Each case study is an independent prototype with a working demonstration. They show how BIRYA approaches real business problems — without inventing clients or results.",
    },
    badge: "Concept prototypes · fictional sample data throughout",
  },
  sl: {
    meta: { title: "Izbrani projekti", description: "Šest interaktivnih študij: integracija ERP, pomočnik za ERP na osnovi MCP, analitika za vodstvo, integracijski ekosistem, pametna obdelava dokumentov in podatkovna arhitektura." },
    head: {
      label: "Izbrani projekti · šest študij",
      title: ["Od zapletenih", "problemov do", "*premišljenih* rešitev."],
      intro: "Vsaka študija je samostojen prototip z delujočim prikazom. Pokaže, kako se BIRYA loti resničnih poslovnih problemov, brez izmišljenih strank ali rezultatov.",
    },
    badge: "Konceptni prototipi · vsi podatki so izmišljeni",
  },
  ru: {
    meta: { title: "Избранные проекты", description: "Шесть интерактивных проектов: интеграция ERP, ИИ-помощник для ERP на MCP, аналитика для руководства, экосистема интеграций, умная обработка документов и архитектура данных." },
    head: {
      label: "Избранные проекты · шесть примеров",
      title: ["От сложных", "задач к", "*продуманным* решениям."],
      intro: "Каждый проект — самостоятельный прототип, который можно попробовать прямо на странице. Они показывают, как BIRYA подходит к реальным задачам бизнеса, без выдуманных клиентов и результатов.",
    },
    badge: "Концепты · все данные вымышленные",
  },
};

export const workMeta = (lang: Lang): Metadata => pageMeta(lang, "/work", TEXT[lang].meta);

export function WorkView({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT(TEXT);
  return (
    <>
      <PageHeader {...t.head}>
        <div className="mt-8">
          <Badge tone="warm">{t.badge}</Badge>
        </div>
      </PageHeader>
      <section className="pb-28 md:pb-36">
        <div className="shell">
          <WorkList />
        </div>
      </section>
    </>
  );
}

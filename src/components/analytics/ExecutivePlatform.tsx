"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BusinessDashboard } from "./BusinessDashboard";
import { HrDashboard } from "./HrDashboard";
import { useT } from "@/i18n/client";
import { Segmented } from "./ui";

type Tab = "business" | "workforce";
const TEXT = {
  en: { report: "Report", business: "Business performance", workforce: "Workforce", hint: "Two reports on one governed data model. Try the filters, hover the charts, switch to table view." },
  sl: { report: "Poročilo", business: "Poslovanje", workforce: "Zaposleni", hint: "Dve poročili na enem urejenem modelu. Preizkusite filtre, pojdite z miško čez grafe, preklopite na tabelo." },
  ru: { report: "Отчёт", business: "Показатели бизнеса", workforce: "Персонал", hint: "Два отчёта на одной управляемой модели. Попробуйте фильтры, наведите на графики, переключитесь на таблицу." },
};

/** Project 03 — one analytical environment with a business view and a workforce view. */
export function ExecutivePlatform() {
  const t = useT(TEXT);
  const [tab, setTab] = useState<Tab>("business");
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label={t.report} value={tab} onChange={setTab} options={(["business", "workforce"] as const).map((id) => ({ id, label: t[id] }))} />
        <p className="text-[0.8125rem] text-muted">{t.hint}</p>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
          {tab === "business" ? <BusinessDashboard /> : <HrDashboard />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

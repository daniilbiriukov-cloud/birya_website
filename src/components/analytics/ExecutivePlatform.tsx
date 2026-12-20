"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BusinessDashboard } from "./BusinessDashboard";
import { HrDashboard } from "./HrDashboard";
import { Segmented } from "./ui";

const TABS = [
  { id: "business", label: "Business performance" },
  { id: "workforce", label: "Workforce" },
] as const;
type Tab = (typeof TABS)[number]["id"];

/** Project 03 — one analytical environment with a business view and a workforce view. */
export function ExecutivePlatform() {
  const [tab, setTab] = useState<Tab>("business");
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Segmented label="Report" value={tab} onChange={setTab} options={TABS} />
        <p className="text-[0.8125rem] text-muted">Two reports on one governed data model. Try the filters, hover the charts, switch to table view.</p>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
          {tab === "business" ? <BusinessDashboard /> : <HrDashboard />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Database, Filter, LayoutDashboard, Layers, Play, Server, Sigma } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

const STAGES = [
  {
    id: "sources",
    name: "Source systems",
    icon: Server,
    what: "ERP (OData API), CRM (REST API), HRIS (nightly file export). Each keeps its own keys and conventions.",
    sample: {
      erp: { number: "10000", displayName: "Northgate Supplies Ltd.", country: "si", taxRegistrationNumber: "SI48211093", lastModifiedDateTime: "2026-12-17T21:04:11Z" },
      crm_csv: "CRM-ACC-48211,Example Enterprise,SI,SI12345678",
    },
  },
  {
    id: "ingest",
    name: "Ingestion",
    icon: Database,
    what: "Incremental pull using a lastModified watermark. Payloads are landed unchanged in the raw zone with load metadata — re-runnable and auditable.",
    sample: { table: "raw.erp_customers", _source: "bc-api", _batch_id: "b-20261218-0300", _loaded_at: "2026-12-18T03:00:41Z", payload: { number: "10000", country: "si" } },
  },
  {
    id: "transform",
    name: "Transformation",
    icon: Filter,
    what: "Typing, trimming, de-duplication and key conformance in SQL. The quality gate checks names, country codes and VAT/country consistency — failures are quarantined, not dropped.",
    sample: { conformed: { customer_key: "erp:10000", name: "Northgate Supplies Ltd.", country: "SI", vat_no: "SI48211093" }, gate: "passed 4/4 rules" },
  },
  {
    id: "warehouse",
    name: "Data warehouse",
    icon: Layers,
    what: "Star schema at a declared grain: fact_sales (order line × day), dim_customer (SCD type 2), dim_date, dim_item.",
    sample: { dim_customer: { customer_sk: 1042, customer_key: "erp:10000", country: "SI", valid_from: "2026-01-01", is_current: true }, fact_sales: { date_key: 20261215, customer_sk: 1042, amount_eur: 18420.0 } },
  },
  {
    id: "model",
    name: "Semantic model",
    icon: Sigma,
    what: "Power BI model with relationships, governed DAX measures and row-level security — one definition per KPI.",
    sample: { measure: "Revenue = SUM ( fact_sales[amount_eur] )", rls: "[country] IN USERCOUNTRIES()", relationships: ["fact_sales[customer_sk] → dim_customer[customer_sk]"] },
  },
  {
    id: "dash",
    name: "Dashboards",
    icon: LayoutDashboard,
    what: "Executive and operational reports built on the one model. Freshness and lineage are visible to users.",
    sample: { kpi: "Revenue MTD", value: "€ 1.24M (fictional)", freshness: "4 min", lineage: "raw.erp_customers → stg → dim_customer → Revenue" },
  },
];

const BAD = { source: "crm", external_id: "CRM-ACC-50017", name: "Kappa Trading", country: "XX", dq_issue: "unknown_country", quarantined_at: "2026-12-18T03:01:02Z" };

export function DataPipeline() {
  const [sel, setSel] = useState(2);
  const [active, setActive] = useState(-1);
  const [inject, setInject] = useState(true);
  const [counts, setCounts] = useState({ processed: 0, quarantined: 0 });
  const [running, setRunning] = useState(false);
  const runRef = useRef(0);

  const run = async () => {
    const id = ++runRef.current;
    const fast = prefersReducedMotion();
    setRunning(true);
    setCounts({ processed: 0, quarantined: 0 });
    const total = 1248;
    for (let s = 0; s < STAGES.length; s++) {
      if (runRef.current !== id) return;
      setActive(s);
      setSel(s);
      if (s === 1) setCounts({ processed: total, quarantined: 0 });
      if (s === 2) setCounts({ processed: total - (inject ? 1 : 0), quarantined: inject ? 1 : 0 });
      await sleep(fast ? 0 : 950);
    }
    setRunning(false);
  };

  const stage = STAGES[sel];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">Data pipeline</p>
          <p className="text-[0.8125rem] text-muted">Run a batch from source systems to dashboards</p>
        </div>
        <SimulatedBadge>Simulated run — synthetic records</SimulatedBadge>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
        <button type="button" onClick={run} disabled={running} className="inline-flex items-center gap-2 rounded-lg bg-fg px-4 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40">
          <Play size={13} /> Run pipeline
        </button>
        <label className="flex cursor-pointer items-center gap-2 text-[0.8125rem] text-fg2">
          <input type="checkbox" checked={inject} onChange={(e) => setInject(e.target.checked)} disabled={running} className="accent-[var(--caution)]" />
          Include a faulty record
        </label>
        <div className="ml-auto flex gap-5 text-[0.8125rem] text-muted">
          <span className="text-muted">
            Processed <span className="font-semibold tabular-nums text-fg">{counts.processed.toLocaleString("en-GB")}</span>
          </span>
          <span className="text-muted">
            Held back <span className={counts.quarantined ? "font-semibold tabular-nums text-caution" : "font-semibold tabular-nums text-fg"}>{counts.quarantined}</span>
          </span>
        </div>
      </div>

      <div className="relative overflow-x-auto p-5" data-lenis-prevent>
        <div className="relative grid min-w-[760px] grid-cols-6 gap-3">
          {/* flow line */}
          <div aria-hidden className="absolute left-0 right-0 top-[2.35rem] h-px bg-line">
            <div className="h-full origin-left bg-accent transition-transform duration-700 ease-[var(--ease-expo)]" style={{ transform: `scaleX(${active < 0 ? 0 : (active + 0.5) / STAGES.length})` }} />
            {running && <div className="absolute -top-[3px] size-[7px] rounded-full bg-accent transition-[left] duration-[900ms] ease-[var(--ease-quart)]" style={{ left: `${((active + 0.5) / STAGES.length) * 100}%` }} />}
          </div>
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const on = sel === i;
            const done = active >= i;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSel(i)}
                aria-pressed={on}
                className={cn("relative flex flex-col items-center gap-3 rounded-md border px-2 pb-4 pt-5 text-center transition-colors", on ? "border-accent/50 bg-tint/40" : "border-transparent hover:bg-tint/20")}
              >
                <span className={cn("relative z-10 flex size-10 items-center justify-center rounded-full border bg-bg transition-colors", done ? "border-accent text-accent" : "border-line-strong text-muted")}>
                  <Icon size={16} />
                </span>
                <span className="text-[0.8125rem] leading-tight">{s.name}</span>
                <span className="text-[0.6875rem] tabular-nums text-subtle">{String(i + 1).padStart(2, "0")}</span>
                {i === 2 && inject && (
                  <span className={cn("absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border bg-elevated px-2 py-0.5 text-[0.625rem] font-medium transition-colors", counts.quarantined ? "border-caution/60 bg-caution/10 text-caution" : "border-line text-muted")}>
                    quality gate
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 border-t border-line lg:grid-cols-2">
        <AnimatePresence mode="wait">
          <motion.div key={sel} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="border-b border-line p-5 lg:border-b-0 lg:border-r">
            <p className="text-[0.8125rem] text-muted">Step {sel + 1} of {STAGES.length}</p>
            <p className="mt-1 text-[1.125rem] font-semibold tracking-[-0.01em]">{stage.name}</p>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg2">{stage.what}</p>
            {sel === 2 && inject && (
              <div className="mt-4 rounded-lg border border-caution/40 bg-caution/5 p-3">
                <p className="text-[0.8125rem] font-medium text-caution">Quality gate · {counts.quarantined ? "1 record held back for review" : "ready"}</p>
                <JsonView value={BAD} className="mt-2 max-h-40 rounded bg-bg p-2.5 !text-[0.6875rem]" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="p-5">
          <p className="mb-2 text-[0.8125rem] font-semibold text-fg">Sample record at this layer</p>
          <JsonView value={stage.sample} className="h-60 rounded-lg border border-line bg-bg p-3" />
        </div>
      </div>
    </div>
  );
}

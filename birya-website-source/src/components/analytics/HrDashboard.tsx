"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarList, ColumnChart, Kpi, LineChart, Ring } from "./charts";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { DashFrame, Segmented, SelectField } from "./ui";
import { mulberry32 } from "@/lib/utils";

/* ── Fictional dataset: "Arden Group", 6 countries, 24 months (Jan 2025 – Dec 2026) ── */
const COUNTRIES = [
  { code: "SI", name: "Slovenia", base: 240, growth: 0.006, attr: 0.09, women: 0.41 },
  { code: "DE", name: "Germany", base: 310, growth: 0.003, attr: 0.08, women: 0.36 },
  { code: "NL", name: "Netherlands", base: 180, growth: 0.004, attr: 0.11, women: 0.39 },
  { code: "SG", name: "Singapore", base: 150, growth: 0.009, attr: 0.14, women: 0.44 },
  { code: "AE", name: "UAE", base: 120, growth: 0.011, attr: 0.12, women: 0.27 },
  { code: "BR", name: "Brazil", base: 210, growth: 0.005, attr: 0.13, women: 0.38 },
];
const GRADES = [
  { g: "Leadership", share: 0.06, wAdj: -0.12 },
  { g: "Senior professional", share: 0.22, wAdj: -0.05 },
  { g: "Professional", share: 0.44, wAdj: 0.02 },
  { g: "Associate", share: 0.28, wAdj: 0.05 },
];
const MONTHS = Array.from({ length: 24 }, (_, i) => {
  const d = new Date(Date.UTC(2025, i, 1));
  return d.toLocaleDateString("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" });
});

type Row = { hc: number; hires: number; leavers: number; women: number; learning: number; moves: number; reviews: number };

function buildData() {
  const rnd = mulberry32(2026);
  const data: Record<string, Row[]> = {};
  for (const c of COUNTRIES) {
    let hc = c.base;
    data[c.code] = MONTHS.map((_, m) => {
      const leavers = Math.max(0, Math.round((hc * c.attr) / 12 + (rnd() - 0.5) * 3));
      const hires = Math.max(0, Math.round(leavers + hc * c.growth + (rnd() - 0.4) * 3));
      hc = hc + hires - leavers;
      const cycleMonth = m % 12; // review cycle Jan–Mar
      const reviews = cycleMonth < 3 ? Math.min(0.98, 0.35 + cycleMonth * 0.28 + rnd() * 0.05) : 0.9 + rnd() * 0.07;
      return {
        hc,
        hires,
        leavers,
        women: c.women + m * 0.0012 + (rnd() - 0.5) * 0.004,
        learning: 1.6 + rnd() * 1.4 + (m % 12 === 9 ? 1.2 : 0),
        moves: Math.round(hc * (0.004 + rnd() * 0.004)),
        reviews,
      };
    });
  }
  return data;
}

const VIEWS = [
  { id: "workforce", label: "Workforce" },
  { id: "retention", label: "Retention" },
  { id: "diversity", label: "Diversity" },
  { id: "development", label: "Development" },
] as const;
type View = (typeof VIEWS)[number]["id"];

const pct = (v: number, d = 1) => `${(v * 100).toFixed(d)}%`;

/** Executive HR intelligence dashboard over fictional sample data. */
export function HrDashboard() {
  const data = useMemo(buildData, []);
  const [view, setView] = useState<View>("workforce");
  const [country, setCountry] = useState<string | null>(null);
  const [period, setPeriod] = useState<12 | 24>(12);

  const codes = country ? [country] : COUNTRIES.map((c) => c.code);
  const start = 24 - period;
  const idx = Array.from({ length: period }, (_, i) => start + i);
  const labels = idx.map((i) => MONTHS[i]);

  const agg = useMemo(() => {
    const sum = (f: (r: Row) => number, i: number) => codes.reduce((s, c) => s + f(data[c][i]), 0);
    const wavg = (f: (r: Row) => number, i: number) => codes.reduce((s, c) => s + f(data[c][i]) * data[c][i].hc, 0) / sum((r) => r.hc, i);
    const hc = idx.map((i) => sum((r) => r.hc, i));
    const hires = idx.map((i) => sum((r) => r.hires, i));
    const leavers = idx.map((i) => sum((r) => r.leavers, i));
    const attrR12 = idx.map((i) => {
      const win = Array.from({ length: 12 }, (_, k) => i - k).filter((k) => k >= 0);
      const lv = win.reduce((s, k) => s + sum((r) => r.leavers, k), 0);
      const avg = win.reduce((s, k) => s + sum((r) => r.hc, k), 0) / win.length;
      return (lv / avg) * (12 / win.length);
    });
    const women = idx.map((i) => wavg((r) => r.women, i));
    const learning = idx.map((i) => wavg((r) => r.learning, i));
    const moves = idx.map((i) => sum((r) => r.moves, i));
    const reviews = idx.map((i) => wavg((r) => r.reviews, i));
    return { hc, hires, leavers, attrR12, women, learning, moves, reviews };
  }, [data, codes.join(), period]); // eslint-disable-line react-hooks/exhaustive-deps

  const last = period - 1;
  const first = 0;
  const byCountry = (f: (c: string) => number) => COUNTRIES.map((c) => ({ key: c.code, label: c.name, value: f(c.code) }));
  const lastIdx = 23;
  const countryAttr = (code: string) => {
    const lv = Array.from({ length: 12 }, (_, k) => data[code][lastIdx - k].leavers).reduce((a, b) => a + b, 0);
    const avg = Array.from({ length: 12 }, (_, k) => data[code][lastIdx - k].hc).reduce((a, b) => a + b, 0) / 12;
    return lv / avg;
  };
  const totalHires = agg.hires.reduce((a, b) => a + b, 0);
  const totalLeavers = agg.leavers.reduce((a, b) => a + b, 0);
  const avgHc = agg.hc.reduce((a, b) => a + b, 0) / period;
  const mobility = agg.moves.reduce((a, b) => a + b, 0) / avgHc;
  const womenNow = agg.women[last];

  return (
    <DashFrame
      title="Workforce Overview"
      subtitle="Arden Group (fictional company) · 6 countries · monthly"
      badge={<SimulatedBadge>Synthetic data — no real employer data</SimulatedBadge>}
      toolbar={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <Segmented label="Analytical view" value={view} onChange={setView} options={VIEWS} />
          <SelectField
            label="Country"
            hideLabel
            value={country ?? "all"}
            onChange={(v) => setCountry(v === "all" ? null : v)}
            options={[{ id: "all", label: "All countries" }, ...COUNTRIES.map((c) => ({ id: c.code, label: c.name }))]}
          />
          <Segmented
            label="Period"
            value={String(period) as "12" | "24"}
            onChange={(v) => setPeriod(Number(v) as 12 | 24)}
            options={[
              { id: "12", label: "Last 12 months" },
              { id: "24", label: "Last 24 months" },
            ]}
          />
        </div>
      }
      footer="Definitions: headcount = active employees at month end · attrition = leavers in the last 12 months ÷ average headcount over the same months · mobility = internal moves ÷ average headcount. All figures are generated sample data."
    >
      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {view === "workforce" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label="Headcount (period end)" value={agg.hc[last]} delta={((agg.hc[last] - agg.hc[first]) / agg.hc[first]) * 100} hint="% in period" />
                <Kpi label="Hires" value={totalHires} />
                <Kpi label="Leavers" value={totalLeavers} />
                <Kpi label="Net change" value={agg.hc[last] - agg.hc[first]} prefix={agg.hc[last] >= agg.hc[first] ? "+" : ""} />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Headcount trend</p>
                  <LineChart series={[{ name: "Headcount", values: agg.hc }]} labels={labels} />
                </div>
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Country breakdown · click to filter</p>
                  <BarList items={byCountry((c) => data[c][lastIdx].hc)} highlight={country} onSelect={(k) => setCountry((x) => (x === k ? null : k))} />
                </div>
              </div>
            </>
          )}

          {view === "retention" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label="Attrition R12M" value={agg.attrR12[last] * 100} decimals={1} suffix="%" delta={(agg.attrR12[last] - agg.attrR12[first]) * 100} deltaGood="down" hint=" pts" />
                <Kpi label="Leavers in period" value={totalLeavers} />
                <Kpi label="Hire / leaver ratio" value={totalHires / Math.max(1, totalLeavers)} decimals={2} />
                <Kpi label="Avg headcount" value={Math.round(avgHc)} />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Rolling 12-month attrition rate</p>
                  <LineChart series={[{ name: "Attrition R12M", values: agg.attrR12 }]} labels={labels} format={(v) => pct(v)} />
                </div>
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Attrition R12M by country</p>
                  <BarList items={byCountry(countryAttr).sort((a, b) => b.value - a.value)} format={(v) => pct(v)} highlight={country} onSelect={(k) => setCountry((x) => (x === k ? null : k))} />
                </div>
              </div>
            </>
          )}

          {view === "diversity" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label="Women — all levels" value={womenNow * 100} decimals={1} suffix="%" delta={(agg.women[last] - agg.women[first]) * 100} hint=" pts" />
                <Kpi label="Women — leadership" value={(womenNow + GRADES[0].wAdj) * 100} decimals={1} suffix="%" />
                <Kpi label="Women — associate" value={(womenNow + GRADES[3].wAdj) * 100} decimals={1} suffix="%" />
                <Kpi label="Leadership gap" value={-GRADES[0].wAdj * 100} decimals={1} suffix=" pts" />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Gender balance by grade</p>
                  <ul className="space-y-4">
                    {GRADES.map((g) => {
                      const w = Math.max(0.05, womenNow + g.wAdj);
                      return (
                        <li key={g.g}>
                          <div className="mb-1.5 flex justify-between text-[0.75rem]">
                            <span className="text-fg2">{g.g}</span>
                            <span className="tabular-nums text-muted">
                              {pct(w, 0)} W · {pct(1 - w, 0)} M
                            </span>
                          </div>
                          <div className="flex h-2.5 gap-0.5 overflow-hidden">
                            <span className="rounded-l-full bg-[var(--viz-1)] transition-[width] duration-700" style={{ width: pct(w) }} />
                            <span className="flex-1 rounded-r-full bg-[var(--viz-context)]" />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-5 flex gap-4 text-[0.75rem] text-fg2">
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-[var(--viz-1)]" /> Women</span>
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-[var(--viz-context)]" /> Men</span>
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Share of women — trend</p>
                  <LineChart series={[{ name: "Women %", values: agg.women }]} labels={labels} format={(v) => pct(v)} />
                </div>
              </div>
            </>
          )}

          {view === "development" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label="Learning hrs / FTE (period)" value={agg.learning.reduce((a, b) => a + b, 0)} decimals={1} />
                <Kpi label="Internal mobility rate" value={mobility * 100} decimals={1} suffix="%" />
                <Kpi label="Internal moves" value={agg.moves.reduce((a, b) => a + b, 0)} />
                <Kpi label="Review completion" value={agg.reviews[last] * 100} decimals={0} suffix="%" />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Learning hours per FTE · monthly</p>
                  <ColumnChart labels={labels} series={[{ name: "Hours / FTE", values: agg.learning }]} format={(v) => v.toFixed(1)} />
                </div>
                <div className="flex min-w-0 flex-col justify-between gap-6 rounded-xl border border-line bg-elevated p-5">
                  <div>
                    <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Performance review completion</p>
                    <Ring value={agg.reviews[last] * 100} label="Current review cycle completed (Jan–Mar cycle)" />
                  </div>
                  <div>
                    <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Internal moves by country · period</p>
                    <BarList items={byCountry((c) => idx.reduce((s, i) => s + data[c][i].moves, 0))} highlight={country} />
                  </div>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </DashFrame>
  );
}


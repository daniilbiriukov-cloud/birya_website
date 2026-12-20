"use client";

import { useMemo, useState } from "react";
import { Shuffle, RotateCcw } from "lucide-react";
import { BarList, ColumnChart, Kpi, LineChart } from "./charts";
import { DashFrame, SelectField } from "./ui";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { cn, mulberry32 } from "@/lib/utils";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SEASON = [0.86, 0.9, 1.02, 1.0, 1.04, 1.06, 0.92, 0.88, 1.05, 1.08, 1.1, 1.09];

type Region = { id: string; name: string; revenue: number; headcount: number; otd: number };
const DEFAULT_REGIONS: Region[] = [
  { id: "emea", name: "EMEA", revenue: 18.4, headcount: 420, otd: 0.94 },
  { id: "apac", name: "APAC", revenue: 9.6, headcount: 210, otd: 0.9 },
  { id: "amer", name: "Americas", revenue: 12.1, headcount: 260, otd: 0.92 },
];

const COST_PER_FTE = 0.062; // €M per FTE per year (synthetic)
const VARIABLE_COST = 0.38; // share of baseline revenue

type Params = { growth: number; price: number; hiring: number; efficiency: number };
const BASE: Params = { growth: 6, price: 0, hiring: 4, efficiency: 0 };

function model(regions: Region[], p: Params, seed: number) {
  const rnd = mulberry32(seed);
  const noise = regions.map(() => MONTHS.map(() => 1 + (rnd() - 0.5) * 0.06));
  return regions.map((r, ri) => {
    const rows = MONTHS.map((_, m) => {
      const t = (m + 1) / 12;
      const volume = (r.revenue / 12) * SEASON[m] * noise[ri][m] * (1 + (p.growth / 100) * t);
      const revenue = volume * (1 + p.price / 100);
      const hc = r.headcount * (1 + (p.hiring / 100) * t);
      const cost = ((hc * COST_PER_FTE) / 12 + volume * VARIABLE_COST) * (1 - p.efficiency / 100);
      const otd = Math.min(0.995, r.otd + (p.efficiency / 100) * 0.3 - Math.max(0, p.growth - p.hiring) / 100 * 0.25 + (noise[ri][m] - 1) * 0.3);
      return { revenue, hc, cost, otd };
    });
    return { region: r, rows };
  });
}

const Slider = ({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit: string; onChange: (v: number) => void }) => (
  <label className="block">
    <span className="flex justify-between text-[0.8125rem]">
      <span className="text-fg2">{label}</span>
      <span className="font-medium tabular-nums text-fg">
        {value > 0 ? "+" : ""}
        {value}
        {unit}
      </span>
    </span>
    <input type="range" className="range mt-2" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={`${value}${unit}`} />
  </label>
);

/** LAB 004 — executive dashboard with scenario controls over a synthetic dataset. */
export function DataIntelligence() {
  const [regions, setRegions] = useState(DEFAULT_REGIONS);
  const [p, setP] = useState<Params>(BASE);
  const [seed, setSeed] = useState(7);
  const [region, setRegion] = useState<string | null>(null);

  const scen = useMemo(() => model(regions, p, seed), [regions, p, seed]);
  const base = useMemo(() => model(regions, BASE, seed), [regions, seed]);

  const pick = (m: typeof scen) => (region ? m.filter((x) => x.region.id === region) : m);
  const sumBy = (m: typeof scen, f: (r: { revenue: number; hc: number; cost: number; otd: number }) => number) => MONTHS.map((_, i) => pick(m).reduce((s, x) => s + f(x.rows[i]), 0));

  const rev = sumBy(scen, (r) => r.revenue);
  const revBase = sumBy(base, (r) => r.revenue);
  const cost = sumBy(scen, (r) => r.cost);
  const hc = sumBy(scen, (r) => r.hc);
  const otd = MONTHS.map((_, i) => {
    const sel = pick(scen);
    return sel.reduce((s, x) => s + x.rows[i].otd * x.rows[i].revenue, 0) / sel.reduce((s, x) => s + x.rows[i].revenue, 0);
  });
  const totalRev = rev.reduce((a, b) => a + b, 0);
  const totalBase = revBase.reduce((a, b) => a + b, 0);
  const margin = (totalRev - cost.reduce((a, b) => a + b, 0)) / totalRev;
  const baseCost = sumBy(base, (r) => r.cost).reduce((a, b) => a + b, 0);
  const baseMargin = (totalBase - baseCost) / totalBase;
  const revPerFte = (totalRev * 1000) / hc[11];

  const set = (k: keyof Params) => (v: number) => setP((x) => ({ ...x, [k]: v }));

  return (
    <DashFrame
      title="Scenario Planner"
      subtitle="LAB 004 · what-if model over a synthetic dataset · FY view"
      badge={<SimulatedBadge>Synthetic data · illustrative only</SimulatedBadge>}
      footer="Move the sliders to change the assumptions; every chart and KPI recalculates against the unchanged baseline. Revenue = volume × price per region; costs = people + operating costs, reduced by the efficiency lever."
    >
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[17rem_1fr]">
        {/* Controls */}
        <aside className="space-y-7 self-start rounded-xl border border-line bg-elevated p-5">
          <div>
            <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Scenario parameters</p>
            <div className="space-y-4">
              <Slider label="Volume growth / yr" value={p.growth} min={-10} max={25} unit="%" onChange={set("growth")} />
              <Slider label="Price change" value={p.price} min={-5} max={10} unit="%" onChange={set("price")} />
              <Slider label="Hiring / yr" value={p.hiring} min={0} max={20} unit="%" onChange={set("hiring")} />
              <Slider label="Efficiency (cost)" value={p.efficiency} min={0} max={15} unit="%" onChange={set("efficiency")} />
            </div>
          </div>
          <div>
            <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Dataset · baseline revenue €M / yr</p>
            <div className="space-y-2">
              {regions.map((r, i) => (
                <label key={r.id} className="flex items-center justify-between gap-3 text-[0.8125rem]">
                  <span className="text-fg2">{r.name}</span>
                  <input
                    type="number"
                    step={0.5}
                    min={0.5}
                    max={100}
                    value={r.revenue}
                    onChange={(e) => {
                      const v = Math.max(0.5, Math.min(100, Number(e.target.value) || 0.5));
                      setRegions((rs) => rs.map((x, j) => (j === i ? { ...x, revenue: v } : x)));
                    }}
                    className="h-8 w-20 rounded-lg border border-line bg-bg px-2 text-right text-[0.8125rem] tabular-nums outline-none hover:border-line-strong focus:border-fg/50"
                    aria-label={`${r.name} baseline revenue`}
                  />
                </label>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setSeed((s) => s + 1)} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[0.8125rem] font-medium text-fg2 transition-colors hover:border-line-strong hover:text-fg">
              <Shuffle size={12} /> Resample
            </button>
            <button
              type="button"
              onClick={() => {
                setP(BASE);
                setRegions(DEFAULT_REGIONS);
                setRegion(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[0.8125rem] font-medium text-fg2 transition-colors hover:border-line-strong hover:text-fg"
            >
              <RotateCcw size={12} /> Reset
            </button>
          </div>
        </aside>

        {/* Dashboard */}
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            <SelectField label="Region" value={region ?? "all"} onChange={(v) => setRegion(v === "all" ? null : v)} options={[{ id: "all", label: "All regions" }, ...regions.map((r) => ({ id: r.id, label: r.name }))]} />
            <span className="text-[0.8125rem] text-muted">Scenario vs baseline</span>
          </div>
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <Kpi label="Revenue FY (€M)" value={totalRev} decimals={1} delta={((totalRev - totalBase) / totalBase) * 100} hint="% vs baseline" />
            <Kpi label="Operating margin" value={margin * 100} decimals={1} suffix="%" delta={(margin - baseMargin) * 100} hint=" pts vs baseline" />
            <Kpi label="Revenue / FTE (€k)" value={revPerFte} decimals={0} />
            <Kpi label="On-time delivery" value={otd[11] * 100} decimals={1} suffix="%" />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.5fr_1fr]">
            <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
              <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Monthly revenue (€M)</p>
              <LineChart
                labels={MONTHS}
                series={[
                  { name: "Scenario", values: rev },
                  { name: "Baseline", values: revBase, color: "var(--muted)", dashed: true },
                ]}
                format={(v) => v.toFixed(2)}
              />
            </div>
            <div className="min-w-0 space-y-7 rounded-xl border border-line bg-elevated p-5">
              <div>
                <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Revenue by region (€M) · select to filter</p>
                <BarList
                  items={scen.map((x) => ({ key: x.region.id, label: x.region.name, value: x.rows.reduce((s, r) => s + r.revenue, 0) }))}
                  format={(v) => v.toFixed(1)}
                  highlight={region}
                  onSelect={(k) => setRegion((r) => (r === k ? null : k))}
                />
              </div>
              <div>
                <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">Headcount (FTE) by month</p>
                <ColumnChart labels={MONTHS} series={[{ name: "FTE", values: hc }]} height={110} format={(v) => v.toFixed(0)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashFrame>
  );
}

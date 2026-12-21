"use client";

import { useMemo, useState } from "react";
import { CartesianGrid, Cell, ComposedChart, Line, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDown, ArrowUp, ArrowUpDown, RotateCcw, Search } from "lucide-react";
import {
  COSTS,
  CURRENT_YEAR_START,
  REGIONS,
  UNITS,
  buckets,
  monthLabel,
  range,
  shift,
  sum,
  type RegionId,
  type UnitId,
} from "./business-data";
import {
  ChartCard,
  DashFrame,
  DataTable,
  Delta,
  GhostButton,
  LegendItem,
  Segmented,
  SelectField,
  StatTile,
  TooltipBox,
  ViewSwitch,
  axisTick,
  useChartColors,
  useFormat,
  type ChartColors,
} from "./ui";
import { useLang, useT } from "@/i18n/client";
import type { Lang } from "@/i18n/config";
import { WORDS } from "./words";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/utils";

/* ── Controls model ─────────────────────────────────────────────────────────── */

const PRESETS = [
  { id: "fy", start: 24, end: 35 },
  { id: "h1", start: 24, end: 29 },
  { id: "h2", start: 30, end: 35 },
  { id: "q4", start: 33, end: 35 },
  { id: "custom", start: 24, end: 35 },
] as const;
type PresetId = (typeof PRESETS)[number]["id"];
type Granularity = "month" | "quarter";
type Compare = "py" | "pp";
type RegionFilter = RegionId | "all";

const DEFAULTS = { preset: "fy" as PresetId, start: 24, end: 35, granularity: "month" as Granularity, compare: "py" as Compare, region: "all" as RegionFilter, target: true };

const periodLabel = (months: number[], lang: Lang) =>
  months.length === 1 ? monthLabel(months[0], lang, true) : `${monthLabel(months[0], lang)} – ${monthLabel(months[months.length - 1], lang, true)}`;

/** Round an axis domain outwards to a clean step; widen the step until there are at most 6 ticks. */
function niceAxis(values: number[], step: number, padding = 0.04) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const pad = (hi - lo || hi) * padding;
  let s = step;
  let a = 0;
  let b = 0;
  for (let i = 0; i < 6; i++) {
    a = Math.max(0, Math.floor((lo - pad) / s) * s);
    b = Math.ceil((hi + pad) / s) * s;
    if ((b - a) / s <= 5) break;
    s *= 2;
  }
  const ticks = Array.from({ length: Math.round((b - a) / s) + 1 }, (_, i) => +(a + i * s).toFixed(6));
  return { domain: [a, b] as [number, number], ticks };
}

/* ── Dashboard ──────────────────────────────────────────────────────────────── */

/** "Business Performance Overview" — an executive dashboard over fictional data. */
export function BusinessDashboard() {
  const t = useT(WORDS);
  const lang = useLang();
  const { eur, pct, signedPct, signedPts } = useFormat();
  const monthOptions = range(CURRENT_YEAR_START, CURRENT_YEAR_START + 11).map((m) => ({ id: String(m), label: monthLabel(m, lang, true) }));
  const c = useChartColors();
  const [preset, setPreset] = useState<PresetId>(DEFAULTS.preset);
  const [start, setStart] = useState(DEFAULTS.start);
  const [end, setEnd] = useState(DEFAULTS.end);
  const [granularity, setGranularity] = useState<Granularity>(DEFAULTS.granularity);
  const [compare, setCompare] = useState<Compare>(DEFAULTS.compare);
  const [region, setRegion] = useState<RegionFilter>(DEFAULTS.region);
  const [showTarget, setShowTarget] = useState(DEFAULTS.target);

  const months = useMemo(() => range(start, end), [start, end]);
  const cmpMonths = useMemo(() => shift(months, compare === "py" ? -12 : -months.length), [months, compare]);
  const isDefault =
    preset === DEFAULTS.preset && granularity === DEFAULTS.granularity && compare === DEFAULTS.compare && region === DEFAULTS.region && showTarget === DEFAULTS.target;

  const choosePreset = (id: PresetId) => {
    setPreset(id);
    const p = PRESETS.find((x) => x.id === id)!;
    if (id !== "custom") {
      setStart(p.start);
      setEnd(p.end);
    }
  };
  const reset = () => {
    setPreset(DEFAULTS.preset);
    setStart(DEFAULTS.start);
    setEnd(DEFAULTS.end);
    setGranularity(DEFAULTS.granularity);
    setCompare(DEFAULTS.compare);
    setRegion(DEFAULTS.region);
    setShowTarget(DEFAULTS.target);
  };

  const scope = { region };
  const cur = useMemo(() => sum(months, scope), [months, region]); // eslint-disable-line react-hooks/exhaustive-deps
  const prev = useMemo(() => sum(cmpMonths, scope), [cmpMonths, region]); // eslint-disable-line react-hooks/exhaustive-deps
  const growth = useMemo(() => {
    const now = cur.revenue / sum(shift(months, -12), scope).revenue - 1;
    const before = prev.revenue / sum(shift(cmpMonths, -12), scope).revenue - 1;
    return { now, before };
  }, [cur, prev, months, cmpMonths, region]); // eslint-disable-line react-hooks/exhaustive-deps

  // KPI trends: the 12 months ending with the selected period.
  const trendMonths = range(end - 11, end);
  const trend = useMemo(() => {
    const totals = trendMonths.map((m) => sum([m], scope));
    return {
      revenue: totals.map((x) => x.revenue),
      costs: totals.map((x) => x.costs),
      gm: totals.map((x) => x.grossMargin),
      yoy: trendMonths.map((m, i) => totals[i].revenue / sum([m - 12], scope).revenue - 1),
    };
  }, [end, region]); // eslint-disable-line react-hooks/exhaustive-deps

  const prevLabel = compare === "py" ? t.prevYearShort : t.prevPeriodShort;
  const regionName = region === "all" ? t.allRegions : t.regions[region];

  const toolbar = (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
      <Segmented label={t.period} value={preset} onChange={choosePreset} options={PRESETS.map((p) => ({ id: p.id, label: t.presets[p.id] }))} />
      {preset === "custom" && (
        <span className="flex items-center gap-2">
          <SelectField
            label={t.from}
            value={String(start)}
            onChange={(v) => {
              const s = Number(v);
              setStart(s);
              if (s > end) setEnd(s);
            }}
            options={monthOptions}
          />
          <SelectField
            label={t.to}
            value={String(end)}
            onChange={(v) => {
              const e = Number(v);
              setEnd(e);
              if (e < start) setStart(e);
            }}
            options={monthOptions}
          />
        </span>
      )}
      <SelectField label={t.region} hideLabel value={region} onChange={(v) => setRegion(v as RegionFilter)} options={[{ id: "all", label: t.allRegions }, ...REGIONS.map((r) => ({ id: r.id, label: t.regions[r.id] }))]} />
      <Segmented
        label={t.granularity}
        value={granularity}
        onChange={setGranularity}
        options={[
          { id: "month", label: t.monthly },
          { id: "quarter", label: t.quarterly },
        ]}
      />
      <Segmented
        label={t.compare}
        value={compare}
        onChange={setCompare}
        options={[
          { id: "py", label: t.vsYear },
          { id: "pp", label: t.vsPeriod },
        ]}
      />
      <span className="ml-auto">
        <GhostButton onClick={reset} disabled={isDefault}>
          <RotateCcw size={14} /> {t.reset}
        </GhostButton>
      </span>
    </div>
  );

  const frame = (
    <DashFrame
      title={t.title}
      subtitle={t.subtitle}
      badge={<SimulatedBadge>{t.badge}</SimulatedBadge>}
      toolbar={toolbar}
      footer={t.footer}
    >
      <p className="mb-3 px-1 text-[0.8125rem] text-muted" aria-live="polite">
        {t.showing}: <span className="font-medium text-fg">{periodLabel(months, lang)}</span> · {regionName} · {t.comparedWith}{" "}
        <span className="font-medium text-fg">{periodLabel(cmpMonths, lang)}</span>
      </p>

      {/* KPI row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label={t.totalRevenue} value={eur(cur.revenue)} previous={eur(prev.revenue)} previousLabel={prevLabel} delta={cur.revenue / prev.revenue - 1} trend={trend.revenue} colors={c} />
        <StatTile label={t.opCosts} value={eur(cur.costs)} previous={eur(prev.costs)} previousLabel={prevLabel} delta={cur.costs / prev.costs - 1} good="down" trend={trend.costs} colors={c} />
        <StatTile label={t.grossMargin} value={pct(cur.grossMargin)} previous={pct(prev.grossMargin)} previousLabel={prevLabel} delta={cur.grossMargin - prev.grossMargin} deltaFormat={signedPts} trend={trend.gm} colors={c} />
        <StatTile label={t.yoyGrowth} value={signedPct(growth.now)} previous={signedPct(growth.before)} previousLabel={prevLabel} delta={growth.now - growth.before} deltaFormat={signedPts} trend={trend.yoy} colors={c} />
      </div>

      {/* Row 2 */}
      <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1.7fr_1fr]">
        <RevenuePerformance months={months} granularity={granularity} region={region} showTarget={showTarget} setShowTarget={setShowTarget} cur={cur} colors={c} />
        <RevenueByRegion months={months} cmpMonths={cmpMonths} compare={compare} region={region} setRegion={setRegion} colors={c} />
      </div>

      {/* Row 3 */}
      <div className="mt-3 grid grid-cols-1 gap-3 xl:grid-cols-[1fr_1.7fr]">
        <CostStructure cur={cur} prev={prev} compare={compare} colors={c} />
        <Profitability months={months} granularity={granularity} region={region} colors={c} />
      </div>

      <div className="mt-3">
        <OperationalTable months={months} cmpMonths={cmpMonths} compare={compare} region={region} />
      </div>
    </DashFrame>
  );

  return <div className="w-full">{frame}</div>;
}

/* ── 01 Revenue performance ─────────────────────────────────────────────────── */

function RevenuePerformance({
  months,
  granularity,
  region,
  showTarget,
  setShowTarget,
  cur,
  colors: c,
}: {
  months: number[];
  granularity: Granularity;
  region: RegionFilter;
  showTarget: boolean;
  setShowTarget: (v: boolean) => void;
  cur: ReturnType<typeof sum>;
  colors: ChartColors;
}) {
  const t = useT(WORDS);
  const lang = useLang();
  const { eur, num } = useFormat();
  const [view, setView] = useState<"chart" | "table">("chart");
  const rows = useMemo(
    () =>
      buckets(months, granularity, lang).map((b) => {
        const a = sum(b.months, { region });
        const p = sum(shift(b.months, -12), { region });
        return { label: b.label, long: b.long, actual: a.revenue, py: p.revenue, target: a.target };
      }),
    [months, granularity, region, lang],
  );
  const py = rows.reduce((s, r) => s + r.py, 0);
  const values = rows.flatMap((r) => (showTarget ? [r.actual, r.py, r.target] : [r.actual, r.py]));
  const step = granularity === "quarter" ? 1_000_000 : 500_000;
  const axis = niceAxis(values, step, 0.06);
  const digits = axis.ticks.some((v) => v % 1e6 !== 0) ? 1 : 0;
  const fmtAxis = (v: number) => (v ? eur(v, digits) : num(0));
  const y1 = 2026;

  return (
    <ChartCard
      index="01"
      title={t.revenuePerformance}
      subtitle={
        <span className="inline-flex flex-wrap items-center gap-x-2">
          <span className="font-medium text-fg">{eur(cur.revenue)}</span>
          <Delta value={cur.revenue / py - 1} /> {t.vsYear}
          {showTarget && (
            <>
              <span aria-hidden>·</span>
              <Delta value={cur.revenue / cur.target - 1} /> {t.vsTarget}
            </>
          )}
        </span>
      }
      actions={
        <>
          <label className="inline-flex cursor-pointer items-center gap-2 text-[0.75rem] font-medium text-muted">
            <input type="checkbox" className="peer sr-only" checked={showTarget} onChange={(e) => setShowTarget(e.target.checked)} />
            <span
              aria-hidden
              className="relative h-4 w-7 rounded-full bg-line-strong transition-colors after:absolute after:left-0.5 after:top-0.5 after:size-3 after:rounded-full after:bg-elevated after:transition-transform peer-checked:bg-accent-fill peer-checked:after:translate-x-3 peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
            />
            {t.target}
          </label>
          <ViewSwitch value={view} onChange={setView} />
        </>
      }
      legend={
        view === "chart" && (
          <>
            <LegendItem color={c.series[0]} label={`${t.actual} ${y1}`} />
            <LegendItem color={c.context} label={`${t.previousYear} ${y1 - 1}`} />
            {showTarget && <LegendItem color={c.ref} label={t.target} kind="dash" />}
          </>
        )
      }
    >
      {view === "chart" ? (
        <div className="h-[17rem]" role="img" aria-label={`${t.revenuePerformance}, ${periodLabel(months, lang)}. ${t.useTable}`}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rows} margin={{ top: 6, right: 14, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={c.grid} />
              <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: c.grid }} tick={axisTick(c)} tickMargin={8} interval="preserveStartEnd" minTickGap={6} />
              <YAxis domain={axis.domain} ticks={axis.ticks} tickFormatter={fmtAxis} tickLine={false} axisLine={false} tick={axisTick(c)} width={lang === "en" ? 52 : 68} />
              <Tooltip
                cursor={{ stroke: c.axis, strokeWidth: 1 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const r = payload[0].payload as (typeof rows)[number];
                  return (
                    <TooltipBox
                      title={r.long}
                      rows={[
                        { key: "a", label: t.actual, value: eur(r.actual, 2), color: c.series[0] },
                        { key: "p", label: t.previousYear, value: eur(r.py, 2), color: c.context, strong: false },
                        ...(showTarget ? [{ key: "t", label: t.target, value: eur(r.target, 2), color: c.ref, kind: "dash" as const, strong: false }] : []),
                      ]}
                      note={
                        <span className="flex flex-wrap gap-x-3">
                          <span>
                            <Delta value={r.actual / r.py - 1} /> {t.vsYearShort}
                          </span>
                          {showTarget && (
                            <span>
                              <Delta value={r.actual / r.target - 1} /> {t.vsTarget}
                            </span>
                          )}
                        </span>
                      }
                    />
                  );
                }}
              />
              <Line type="monotone" dataKey="py" stroke={c.context} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: c.context, stroke: c.surface, strokeWidth: 2 }} animationDuration={500} />
              {showTarget && <Line type="monotone" dataKey="target" stroke={c.ref} strokeWidth={1.5} strokeDasharray="6 4" dot={false} activeDot={false} animationDuration={500} />}
              <Line
                type="monotone"
                dataKey="actual"
                stroke={c.series[0]}
                strokeWidth={2}
                dot={granularity === "quarter" ? { r: 4, fill: c.series[0], stroke: c.surface, strokeWidth: 2 } : false}
                activeDot={{ r: 5, fill: c.series[0], stroke: c.surface, strokeWidth: 2 }}
                animationDuration={500}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <DataTable
          caption={t.revenuePerformance}
          columns={[
            { key: "p", label: t.period },
            { key: "a", label: t.actual, align: "right" },
            { key: "py", label: t.previousYear, align: "right" },
            { key: "d", label: t.vsYearShort, align: "right" },
            { key: "t", label: t.target, align: "right" },
          ]}
          rows={rows.map((r) => ({ p: r.long, a: eur(r.actual, 2), py: eur(r.py, 2), d: <Delta value={r.actual / r.py - 1} />, t: eur(r.target, 2) }))}
        />
      )}
    </ChartCard>
  );
}

/* ── 02 Revenue by region (cross-filters the dashboard) ─────────────────────── */

function RevenueByRegion({
  months,
  cmpMonths,
  compare,
  region,
  setRegion,
  colors: c,
}: {
  months: number[];
  cmpMonths: number[];
  compare: Compare;
  region: RegionFilter;
  setRegion: (r: RegionFilter) => void;
  colors: ChartColors;
}) {
  const t = useT(WORDS);
  const { eur, pct } = useFormat();
  const rows = useMemo(() => {
    const total = sum(months).revenue;
    return REGIONS.map((r) => {
      const a = sum(months, { region: r.id }).revenue;
      const p = sum(cmpMonths, { region: r.id }).revenue;
      return { id: r.id, revenue: a, share: a / total, change: a / p - 1 };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [months, cmpMonths]);
  const max = Math.max(...rows.map((r) => r.revenue));

  return (
    <ChartCard index="02" title={t.byRegion} subtitle={t.byRegionHint}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-2.5 text-[0.75rem] sm:gap-x-4 text-muted">
        <span>{t.region}</span>
        <span className="w-10 text-right sm:w-12">{t.share}</span>
        <span className="w-[4.25rem] text-right sm:w-[4.75rem]">{compare === "py" ? t.vsYearShort : t.vsPeriodShort}</span>
      </div>
      <ul className="mt-2 divide-y divide-line">
        {rows.map((r) => {
          const on = region === r.id;
          const dim = region !== "all" && !on;
          return (
            <li key={r.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => setRegion(on ? "all" : r.id)}
                className="group/r grid w-full grid-cols-[minmax(0,1fr)_auto_auto] items-start gap-x-2.5 sm:gap-x-4 rounded-md py-3.5 text-left transition-colors hover:bg-sunken/60 focus-visible:bg-sunken/60"
              >
                <span className="min-w-0">
                  <span className="mb-2 flex items-baseline justify-between gap-x-3 text-[0.875rem] leading-[1.35] max-sm:flex-wrap">
                    <span className={cn("font-medium transition-colors", dim ? "text-muted" : "text-fg")}>{t.regions[r.id]}</span>
                    <span className="whitespace-nowrap tabular-nums font-semibold text-fg">{eur(r.revenue)}</span>
                  </span>
                  <span className="block h-2.5 w-full">
                    <span
                      className="block h-full rounded-r-[4px] transition-[width,background-color] duration-500 ease-[var(--ease-expo)]"
                      style={{ width: `${(r.revenue / max) * 100}%`, background: dim ? c.context : c.series[0] }}
                    />
                  </span>
                </span>
                <span className="w-10 text-right text-[0.875rem] sm:w-12 leading-[1.35] tabular-nums text-fg2">{pct(r.share, 0)}</span>
                <span className="w-[4.25rem] text-right text-[0.875rem] leading-[1.35] sm:w-[4.75rem]">
                  <Delta value={r.change} />
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 flex items-baseline justify-between border-t border-line pt-3 text-[0.8125rem]">
        <span className="text-muted">{t.allRegions}</span>
        <span className="font-semibold tabular-nums text-fg">{eur(rows.reduce((s, r) => s + r.revenue, 0))}</span>
      </p>
    </ChartCard>
  );
}

/* ── 03 Cost structure ──────────────────────────────────────────────────────── */

function CostStructure({ cur, prev, compare, colors: c }: { cur: ReturnType<typeof sum>; prev: ReturnType<typeof sum>; compare: Compare; colors: ChartColors }) {
  const t = useT(WORDS);
  const { eur, pct, signedPct } = useFormat();
  const [active, setActive] = useState<number | null>(null);
  const data = COSTS.map((k, i) => ({ id: k.id, name: t.costs[k.id], value: cur[k.id], prev: prev[k.id], color: c.series[i] }));
  const total = cur.costs;

  return (
    <ChartCard index="03" title={t.costStructure} subtitle={t.costHint}>
      <div className="flex flex-col items-center gap-5 sm:flex-row xl:flex-col 2xl:flex-row">
        <div className="relative aspect-square w-full max-w-[13rem] shrink-0" role="img" aria-label={`${t.opCosts} ${eur(total)}: ${data.map((d) => `${d.name} ${pct(d.value / total, 0)}`).join(", ")}`}>
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius="70%"
                outerRadius="100%"
                startAngle={90}
                endAngle={-270}
                stroke={c.surface}
                strokeWidth={2}
                cornerRadius={4}
                animationDuration={500}
                onMouseEnter={(_, i) => setActive(i)}
                onMouseLeave={() => setActive(null)}
                isAnimationActive
              >
                {data.map((d, i) => (
                  <Cell key={d.id} fill={d.color} fillOpacity={active === null || active === i ? 1 : 0.35} style={{ transition: "fill-opacity .2s" }} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            {active === null ? (
              <>
                <span className="text-[0.75rem] text-muted">{t.total}</span>
                <span className="text-[1.375rem] font-semibold tracking-[-0.02em] text-fg">{eur(total)}</span>
                <Delta value={total / prev.costs - 1} good="down" className="text-[0.75rem]" />
              </>
            ) : (
              <>
                <span className="max-w-[7rem] text-[0.75rem] leading-tight text-muted">{data[active].name}</span>
                <span className="text-[1.375rem] font-semibold tracking-[-0.02em] text-fg">{eur(data[active].value)}</span>
                <span className="text-[0.75rem] text-muted">{t.ofTotal(pct(data[active].value / total))}</span>
              </>
            )}
          </div>
        </div>
        <ul className="w-full min-w-0 space-y-0.5 text-[0.8125rem]">
          {data.map((d, i) => (
            <li key={d.id}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={cn("grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-2.5 rounded-md px-1.5 py-1.5 text-left transition-colors", active === i && "bg-sunken")}
                aria-label={`${d.name}: ${eur(d.value)}, ${t.ofTotal(pct(d.value / total))}, ${signedPct(d.value / d.prev - 1)} ${compare === "py" ? t.vsYear : t.vsPeriod}`}
              >
                <span className="size-2.5 rounded-[3px]" style={{ background: d.color }} />
                <span className="truncate text-fg2">{d.name}</span>
                <span className="tabular-nums text-muted">{pct(d.value / total, 0)}</span>
                <span className="w-[4.75rem] whitespace-nowrap text-right font-medium tabular-nums text-fg">{eur(d.value)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </ChartCard>
  );
}

/* ── 04 Profitability trend ─────────────────────────────────────────────────── */

function Profitability({ months, granularity, region, colors: c }: { months: number[]; granularity: Granularity; region: RegionFilter; colors: ChartColors }) {
  const t = useT(WORDS);
  const lang = useLang();
  const { pct, signedPts } = useFormat();
  const [view, setView] = useState<"chart" | "table">("chart");
  const rows = useMemo(
    () =>
      buckets(months, granularity, lang).map((b) => {
        const a = sum(b.months, { region });
        const p = sum(shift(b.months, -12), { region });
        return { label: b.label, long: b.long, gm: a.grossMargin, py: p.grossMargin, om: a.opMargin };
      }),
    [months, granularity, region, lang],
  );
  const period = sum(months, { region });
  const avg = period.grossMargin;
  const axis = niceAxis(rows.flatMap((r) => [r.gm, r.py]), 0.005, 0.15);

  return (
    <ChartCard
      index="04"
      title={t.profitability}
      subtitle={
        t.forPeriod(pct(avg), pct(period.opMargin))
      }
      actions={<ViewSwitch value={view} onChange={setView} />}
      legend={
        view === "chart" && (
          <>
            <LegendItem color={c.series[0]} label={`${t.grossMargin} 2026`} />
            <LegendItem color={c.context} label={`${t.previousYear} 2025`} />
            <LegendItem color={c.ref} label={t.average} kind="dash" />
          </>
        )
      }
    >
      {view === "chart" ? (
        <div className="h-full min-h-[15rem]" role="img" aria-label={`${t.grossMargin}, ${periodLabel(months, lang)}. ${t.useTable}`}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={rows} margin={{ top: 6, right: 14, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={c.grid} />
              <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: c.grid }} tick={axisTick(c)} tickMargin={8} interval="preserveStartEnd" minTickGap={6} />
              <YAxis domain={axis.domain} ticks={axis.ticks} tickFormatter={(v: number) => pct(v)} tickLine={false} axisLine={false} tick={axisTick(c)} width={52} />
              <ReferenceLine
                y={avg}
                stroke={c.ref}
                strokeWidth={1.5}
                strokeDasharray="6 4"
                label={{ value: t.averageShort(pct(avg)), position: "insideTopRight", fill: c.fg2, fontSize: 11, fontFamily: "var(--font-sans)" }}
              />
              <Tooltip
                cursor={{ stroke: c.axis, strokeWidth: 1 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const r = payload[0].payload as (typeof rows)[number];
                  return (
                    <TooltipBox
                      title={r.long}
                      rows={[
                        { key: "g", label: t.grossMargin, value: pct(r.gm), color: c.series[0] },
                        { key: "p", label: t.previousYear, value: pct(r.py), color: c.context, strong: false },
                        { key: "o", label: t.opMargin, value: pct(r.om), color: "transparent", strong: false },
                      ]}
                      note={
                        <span>
                          <Delta value={r.gm - r.py} format={signedPts} /> {t.vsYear}
                        </span>
                      }
                    />
                  );
                }}
              />
              <Line type="monotone" dataKey="py" stroke={c.context} strokeWidth={2} dot={false} activeDot={{ r: 4, fill: c.context, stroke: c.surface, strokeWidth: 2 }} animationDuration={500} />
              <Line
                type="monotone"
                dataKey="gm"
                stroke={c.series[0]}
                strokeWidth={2}
                dot={{ r: 3.5, fill: c.series[0], stroke: c.surface, strokeWidth: 2 }}
                activeDot={{ r: 5, fill: c.series[0], stroke: c.surface, strokeWidth: 2 }}
                animationDuration={500}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <DataTable
          caption={t.profitability}
          columns={[
            { key: "p", label: t.period },
            { key: "g", label: t.grossMargin, align: "right" },
            { key: "py", label: t.previousYear, align: "right" },
            { key: "d", label: t.change, align: "right" },
            { key: "o", label: t.opMargin, align: "right" },
          ]}
          rows={rows.map((r) => ({ p: r.long, g: pct(r.gm), py: pct(r.py), d: <Delta value={r.gm - r.py} format={signedPts} />, o: pct(r.om) }))}
        />
      )}
    </ChartCard>
  );
}

/* ── 05 Operational performance ─────────────────────────────────────────────── */

type SortKey = "name" | "revenue" | "costs" | "margin" | "growth";

function OperationalTable({ months, cmpMonths, compare, region }: { months: number[]; cmpMonths: number[]; compare: Compare; region: RegionFilter }) {
  const t = useT(WORDS);
  const { eur, pct } = useFormat();
  const [sortKey, setSortKey] = useState<SortKey>("revenue");
  const [dir, setDir] = useState<"asc" | "desc">("desc");
  const [query, setQuery] = useState("");
  const [split, setSplit] = useState<"unit" | "unit-region">("unit");

  const rows = useMemo(() => {
    const regions: Array<RegionId | "all"> = split === "unit" ? [region] : region === "all" ? REGIONS.map((r) => r.id) : [region];
    return UNITS.flatMap((u) =>
      regions.map((r) => {
        const a = sum(months, { region: r, unit: u.id as UnitId });
        const p = sum(cmpMonths, { region: r, unit: u.id as UnitId });
        const regionName = r === "all" ? t.allRegions : t.regions[r];
        return { key: `${u.id}-${r}`, name: t.units[u.id], region: regionName, revenue: a.revenue, costs: a.costs, margin: a.opMargin, growth: a.revenue / p.revenue - 1 };
      }),
    );
  }, [months, cmpMonths, region, split, t]);

  const q = query.trim().toLowerCase();
  const visible = rows
    .filter((r) => !q || r.name.toLowerCase().includes(q) || r.region.toLowerCase().includes(q))
    .sort((a, b) => {
      const s = sortKey === "name" ? a.name.localeCompare(b.name) || a.region.localeCompare(b.region) : a[sortKey] - b[sortKey];
      return dir === "asc" ? s : -s;
    });
  const total = visible.reduce((s, r) => ({ revenue: s.revenue + r.revenue, costs: s.costs + r.costs }), { revenue: 0, costs: 0 });
  const max = Math.max(...rows.map((r) => r.revenue));

  const sortBy = (k: SortKey) => {
    if (k === sortKey) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setDir(k === "name" ? "asc" : "desc");
    }
  };
  const Th = ({ k, children, right }: { k: SortKey; children: React.ReactNode; right?: boolean }) => {
    const on = sortKey === k;
    const Icon = on ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
    return (
      <th scope="col" aria-sort={on ? (dir === "asc" ? "ascending" : "descending") : "none"} className={cn("px-3 py-2.5 font-medium", right ? "text-right" : "text-left")}>
        <button type="button" onClick={() => sortBy(k)} className={cn("inline-flex items-center gap-1 rounded transition-colors hover:text-fg", on ? "text-fg" : "text-muted", right && "flex-row-reverse")}>
          {children}
          <Icon size={13} className={on ? "opacity-100" : "opacity-40"} aria-hidden />
        </button>
      </th>
    );
  };

  return (
    <ChartCard
      index="05"
      title={t.operational}
      subtitle={`${t.operationalHint} ${compare === "py" ? t.vsYear : t.vsPeriod}`}
      actions={
        <>
          <Segmented
            size="sm"
            label={t.rows}
            value={split}
            onChange={setSplit}
            options={[
              { id: "unit", label: t.byUnit },
              { id: "unit-region", label: t.byUnitRegion },
            ]}
          />
          <label className="relative w-full sm:w-auto">
            <span className="sr-only">{t.filterRows}</span>
            <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.filterPlaceholder}
              className="w-full rounded-lg border border-line bg-elevated py-1.5 pl-8 pr-3 sm:w-48 text-[0.8125rem] text-fg outline-none placeholder:text-subtle hover:border-line-strong focus-visible:border-fg/50"
            />
          </label>
        </>
      }
    >
      <div className="thin-scroll overflow-x-auto">
        <table className="w-full min-w-[40rem] border-collapse text-[0.875rem]">
          <caption className="sr-only">{t.operational}</caption>
          <thead className="border-b border-line text-[0.8125rem]">
            <tr>
              <Th k="name">{t.unit}</Th>
              <Th k="revenue" right>
                {t.revenue}
              </Th>
              <Th k="costs" right>
                {t.costsShort}
              </Th>
              <Th k="margin" right>
                {t.opMarginShort}
              </Th>
              <Th k="growth" right>
                {t.growth}
              </Th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.key} className="border-b border-line transition-colors last:border-0 hover:bg-sunken/50">
                <td className="px-3 py-3">
                  <span className="font-medium text-fg">{r.name}</span>
                  {split === "unit-region" && <span className="ml-2 text-muted">{r.region}</span>}
                </td>
                <td className="px-3 py-3 text-right">
                  <span className="inline-flex items-center justify-end gap-3">
                    <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-sunken sm:block" aria-hidden>
                      <span className="block h-full rounded-full bg-[var(--viz-1)] transition-[width] duration-500" style={{ width: `${(r.revenue / max) * 100}%` }} />
                    </span>
                    <span className="w-[4.75rem] whitespace-nowrap font-medium tabular-nums text-fg">{eur(r.revenue)}</span>
                  </span>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-fg2">{eur(r.costs)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-fg2">{pct(r.margin)}</td>
                <td className="px-3 py-3 text-right">
                  <Delta value={r.growth} />
                </td>
              </tr>
            ))}
            {!visible.length && (
              <tr>
                <td colSpan={5} className="px-3 py-8 text-center text-muted">
                  {t.noMatch(query)}
                </td>
              </tr>
            )}
          </tbody>
          {visible.length > 1 && (
            <tfoot className="border-t border-line-strong text-[0.875rem]">
              <tr>
                <td className="px-3 py-3 font-semibold text-fg">{t.total}{q ? ` (${t.filtered})` : ""}</td>
                <td className="px-3 py-3 whitespace-nowrap text-right font-semibold tabular-nums text-fg">{eur(total.revenue)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-fg2">{eur(total.costs)}</td>
                <td className="px-3 py-3 text-right tabular-nums text-fg2">{pct((total.revenue - total.costs) / total.revenue)}</td>
                <td className="px-3 py-3" />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </ChartCard>
  );
}

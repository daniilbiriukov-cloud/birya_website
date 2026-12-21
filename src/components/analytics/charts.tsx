"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart as RLineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/utils";
import { Counter } from "@/components/ui/Counter";
import { LegendItem, TooltipBox, axisTick, useChartColors, useFormat, type ChartColors } from "./ui";

/* Compact chart primitives shared by the Workforce view.
   Same visual language as the Business Performance dashboard: 2px lines,
   hairline grid, prior/baseline series in the context grey, reference series dashed. */

type Series = { name: string; values: number[]; color?: string; dashed?: boolean };

function seriesColor(s: Series, i: number, c: ChartColors) {
  if (s.dashed) return c.ref;
  return i === 0 ? c.series[0] : c.context;
}

/** Line chart with crosshair tooltip. */
export function LineChart({
  series,
  labels,
  height = 220,
  format: custom,
  min,
  className,
}: {
  series: Series[];
  labels: string[];
  height?: number;
  format?: (v: number) => string;
  min?: number;
  className?: string;
}) {
  const { num } = useFormat();
  const format = custom ?? num;
  const c = useChartColors();
  const data = labels.map((l, i) => Object.fromEntries([["label", l], ...series.map((s, si) => [`s${si}`, s.values[i]])]));
  const all = series.flatMap((s) => s.values);
  const lo = min ?? Math.min(...all);
  const hi = Math.max(...all);
  const pad = (hi - lo || Math.abs(hi) || 1) * 0.12;
  return (
    <div className={cn("min-w-0", className)}>
      {series.length > 1 && (
        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-[0.75rem] text-fg2">
          {series.map((s, i) => (
            <LegendItem key={s.name} color={seriesColor(s, i, c)} label={s.name} kind={s.dashed ? "dash" : "line"} />
          ))}
        </div>
      )}
      <div style={{ height }} role="img" aria-label={`${series.map((s) => s.name).join(", ")}, ${labels[0]} – ${labels[labels.length - 1]}`}>
        <ResponsiveContainer width="100%" height="100%">
          <RLineChart data={data} margin={{ top: 6, right: 8, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={c.grid} />
            <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: c.grid }} tick={axisTick(c)} tickMargin={8} minTickGap={16} />
            <YAxis domain={[min ?? lo - pad, hi + pad]} tickFormatter={(v: number) => format(v)} tickLine={false} axisLine={false} tick={axisTick(c)} width={52} tickCount={4} />
            <Tooltip
              cursor={{ stroke: c.axis, strokeWidth: 1 }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <TooltipBox
                    title={String(label)}
                    rows={series.map((s, si) => ({ key: s.name, label: s.name, value: format(s.values[labels.indexOf(String(label))]), color: seriesColor(s, si, c), kind: s.dashed ? "dash" : "line", strong: si === 0 }))}
                  />
                ) : null
              }
            />
            {series
              .map((s, si) => ({ s, si }))
              .reverse()
              .map(({ s, si }) => (
                <Line
                  key={s.name}
                  type="monotone"
                  dataKey={`s${si}`}
                  stroke={seriesColor(s, si, c)}
                  strokeWidth={s.dashed ? 1.5 : 2}
                  strokeDasharray={s.dashed ? "6 4" : undefined}
                  dot={false}
                  activeDot={s.dashed ? false : { r: 4, fill: seriesColor(s, si, c), stroke: c.surface, strokeWidth: 2 }}
                  animationDuration={500}
                />
              ))}
          </RLineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/** Horizontal bar list — the bar is the hit target; selecting can cross-filter. */
export function BarList({
  items,
  format: custom,
  highlight,
  onSelect,
}: {
  items: Array<{ key: string; label: string; value: number }>;
  format?: (v: number) => string;
  highlight?: string | null;
  onSelect?: (key: string) => void;
}) {
  const { num } = useFormat();
  const format = custom ?? num;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <ul className="space-y-1">
      {items.map((it) => {
        const on = highlight === it.key;
        const dim = !!highlight && !on;
        const Tag = onSelect ? "button" : "div";
        return (
          <li key={it.key}>
            <Tag
              {...(onSelect ? { type: "button" as const, onClick: () => onSelect(it.key), "aria-pressed": on } : {})}
              className={cn("block w-full rounded-md px-1.5 py-1.5 text-left", onSelect && "cursor-pointer transition-colors hover:bg-sunken/70")}
            >
              <span className="mb-1.5 flex justify-between gap-3 text-[0.8125rem]">
                <span className={cn("transition-colors", dim ? "text-muted" : "text-fg2")}>{it.label}</span>
                <span className="font-medium tabular-nums text-fg">{format(it.value)}</span>
              </span>
              <span className="block h-2">
                <span
                  className="block h-full rounded-r-[4px] transition-[width,background-color] duration-500 ease-[var(--ease-expo)]"
                  style={{ width: `${(it.value / max) * 100}%`, background: dim ? "var(--viz-context)" : "var(--viz-1)" }}
                />
              </span>
            </Tag>
          </li>
        );
      })}
    </ul>
  );
}

/** Column chart with per-column tooltip (single series). */
export function ColumnChart({
  labels,
  series,
  height = 200,
  format: custom,
}: {
  labels: string[];
  series: Series[];
  height?: number;
  format?: (v: number) => string;
}) {
  const { num } = useFormat();
  const format = custom ?? num;
  const c = useChartColors();
  const [hover, setHover] = useState<number | null>(null);
  const data = labels.map((l, i) => Object.fromEntries([["label", l], ...series.map((s, si) => [`s${si}`, s.values[i]])]));
  return (
    <div style={{ height: height + 28 }} role="img" aria-label={series.map((s) => s.name).join(", ")}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 4, bottom: 0, left: 0 }} barCategoryGap="28%" onMouseLeave={() => setHover(null)}>
          <CartesianGrid vertical={false} stroke={c.grid} />
          <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: c.grid }} tick={axisTick(c)} tickMargin={8} minTickGap={16} />
          <YAxis tickFormatter={(v: number) => format(v)} tickLine={false} axisLine={false} tick={axisTick(c)} width={40} tickCount={4} />
          <Tooltip
            cursor={{ fill: c.grid, fillOpacity: 0.6 }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <TooltipBox title={String(label)} rows={series.map((s, si) => ({ key: s.name, label: s.name, value: format(Number(payload[si]?.value ?? 0)), color: c.series[si], kind: "box" }))} />
              ) : null
            }
          />
          {series.map((s, si) => (
            <Bar
              key={s.name}
              dataKey={`s${si}`}
              fill={c.series[si]}
              radius={[4, 4, 0, 0]}
              maxBarSize={24}
              animationDuration={500}
              onMouseEnter={(_, i) => setHover(i)}
              shape={(props: { x?: number; y?: number; width?: number; height?: number; index?: number }) => {
                const { x = 0, y = 0, width = 0, height: h = 0, index = 0 } = props;
                const r = Math.min(4, width / 2, h);
                const d = `M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r} Q${x + width},${y} ${x + width},${y + r} V${y + h} Z`;
                return <path d={d} fill={c.series[si]} fillOpacity={hover === null || hover === index ? 1 : 0.45} style={{ transition: "fill-opacity .2s" }} />;
              }}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Ring gauge for a percentage. */
export function Ring({ value, label, size = 120 }: { value: number; label: string; size?: number }) {
  const { pct } = useFormat();
  const shown = pct(value / 100, 0);
  const r = 42;
  const circ = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-5">
      <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${label}: ${shown}`}>
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--viz-grid)" strokeWidth="7" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="var(--viz-1)"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - value / 100)}
          transform="rotate(-90 50 50)"
          style={{ transition: "stroke-dashoffset 1s cubic-bezier(.16,1,.3,1)" }}
        />
        <text x="50" y="56" textAnchor="middle" fill="var(--fg)" style={{ fontFamily: "var(--font-sans)", fontSize: 18, fontWeight: 600 }}>
          {shown}
        </text>
      </svg>
      <p className="max-w-[11rem] text-[0.8125rem] leading-snug text-fg2">{label}</p>
    </div>
  );
}

/** Compact stat tile used inside the Workforce view. */
export function Kpi({
  label,
  value,
  decimals = 0,
  suffix = "",
  prefix = "",
  delta,
  deltaGood = "up",
  hint,
}: {
  label: string;
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  delta?: number;
  deltaGood?: "up" | "down";
  hint?: string;
}) {
  const { num } = useFormat();
  const good = delta === undefined ? null : deltaGood === "up" ? delta >= 0 : delta <= 0;
  const flat = delta !== undefined && Math.abs(delta) < 0.05;
  return (
    <div className="rounded-xl border border-line bg-elevated p-4">
      <p className="text-[0.8125rem] font-medium text-muted">{label}</p>
      <p className="mt-2.5 text-[1.625rem] font-semibold leading-none tracking-[-0.025em] text-fg">
        <Counter value={value} decimals={decimals} prefix={prefix} suffix={suffix} duration={900} />
      </p>
      {delta !== undefined && (
        <p className={cn("mt-2 text-[0.75rem] font-medium tabular-nums", flat ? "text-muted" : good ? "text-positive" : "text-negative")}>
          {flat ? "—" : delta > 0 ? "↗" : "↘"} {delta > 0 ? "+" : delta < 0 ? "−" : ""}
          {num(Math.abs(delta), 1)}
          <span className="font-normal text-muted">{hint}</span>
        </p>
      )}
    </div>
  );
}

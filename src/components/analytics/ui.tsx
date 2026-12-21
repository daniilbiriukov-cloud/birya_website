"use client";

import { useMemo } from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useLang, useT } from "@/i18n/client";
import { LOCALE } from "@/i18n/config";
import { useTheme, readCssVars } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────────
   Shared building blocks for BIRYA's analytics demos.
   Colours come from CSS custom properties so every chart follows the theme.
   ──────────────────────────────────────────────────────────────────────────── */

const VARS = ["viz-1", "viz-2", "viz-3", "viz-4", "viz-5", "viz-context", "viz-grid", "viz-axis", "viz-ref", "bg-elevated", "fg", "fg-2", "muted", "line"] as const;

export type ChartColors = {
  series: string[];
  context: string;
  grid: string;
  axis: string;
  ref: string;
  surface: string;
  fg: string;
  fg2: string;
  muted: string;
  line: string;
};

/** Concrete colour values for the active theme (SVG attributes can't resolve var()). */
export function useChartColors(): ChartColors {
  const theme = useTheme();
  return useMemo(() => {
    const v = readCssVars(VARS);
    return {
      series: [v["viz-1"], v["viz-2"], v["viz-3"], v["viz-4"], v["viz-5"]],
      context: v["viz-context"],
      grid: v["viz-grid"],
      axis: v["viz-axis"],
      ref: v["viz-ref"],
      surface: v["bg-elevated"],
      fg: v.fg,
      fg2: v["fg-2"],
      muted: v.muted,
      line: v.line,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);
}

export const axisTick = (c: ChartColors) => ({ fill: c.axis, fontSize: 11, fontFamily: "var(--font-sans)" });

/* ── Formatting ─────────────────────────────────────────────────────────────── */

const UNITS = {
  en: { money: (v: string, big: "M" | "K" | "") => `€${v}${big}`, pct: "%", pts: " pts" },
  sl: { money: (v: string, big: "M" | "K" | "") => `${v}${big === "M" ? "\u00a0mio" : big === "K" ? "\u00a0tis." : ""}\u00a0€`, pct: "\u00a0%", pts: "\u00a0o.\u00a0t." },
  ru: { money: (v: string, big: "M" | "K" | "") => `${v}${big === "M" ? "\u00a0млн" : big === "K" ? "\u00a0тыс." : ""}\u00a0€`, pct: "\u00a0%", pts: "\u00a0п.\u00a0п." },
};

/** Number formats in the language of the page: €4.8M / 4,8 mio € / 4,8 млн € */
export function useFormat() {
  const lang = useLang();
  return useMemo(() => {
    const u = UNITS[lang];
    const num = (v: number, digits = 0) => v.toLocaleString(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits });
    const sign = (v: number) => (v > 0 ? "+" : v < 0 ? "−" : "");
    return {
      num,
      eur: (v: number, digits = 1) => {
        const a = Math.abs(v);
        return a >= 1e6 ? u.money(num(v / 1e6, digits), "M") : a >= 1e3 ? u.money(num(v / 1e3, a >= 1e5 ? 0 : digits), "K") : u.money(num(v), "");
      },
      pct: (v: number, digits = 1) => `${num(v * 100, digits)}${u.pct}`,
      signedPct: (v: number, digits = 1) => `${sign(v)}${num(Math.abs(v * 100), digits)}${u.pct}`,
      signedPts: (v: number, digits = 1) => `${sign(v)}${num(Math.abs(v * 100), digits)}${u.pts}`,
      percent: u.pct,
      points: u.pts,
    };
  }, [lang]);
}

const TEXT = {
  en: { display: "Display as", chart: "Chart", table: "Table", trend: "trend over the last 12 months" },
  sl: { display: "Prikaz", chart: "Graf", table: "Tabela", trend: "gibanje v zadnjih 12 mesecih" },
  ru: { display: "Вид", chart: "График", table: "Таблица", trend: "динамика за 12 месяцев" },
};

/* ── Window chrome ──────────────────────────────────────────────────────────── */

export function DashFrame({
  title,
  subtitle,
  badge,
  toolbar,
  footer,
  children,
  className,
}: {
  title: string;
  subtitle?: string;
  badge?: React.ReactNode;
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-line bg-sunken/70 shadow-[var(--shadow-md)]", className)}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line bg-elevated px-5 py-3.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
          <span className="size-2.5 rounded-full bg-line-strong" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{title}</p>
          {subtitle && <p className="truncate text-[0.8125rem] text-muted">{subtitle}</p>}
        </div>
        {badge && <div className="ml-auto">{badge}</div>}
      </div>
      {toolbar && <div className="border-b border-line bg-elevated/70 px-5 py-3">{toolbar}</div>}
      <div className="p-3 sm:p-4">{children}</div>
      {footer && <div className="border-t border-line bg-elevated px-5 py-3 text-[0.75rem] leading-relaxed text-muted">{footer}</div>}
    </div>
  );
}

/* ── Controls ───────────────────────────────────────────────────────────────── */

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  size = "md",
}: {
  label: string;
  value: T;
  options: ReadonlyArray<{ id: T; label: string }>;
  onChange: (v: T) => void;
  size?: "sm" | "md";
}) {
  return (
    <div role="radiogroup" aria-label={label} className="thin-scroll inline-flex max-w-full overflow-x-auto rounded-lg border border-line bg-sunken p-0.5" data-lenis-prevent>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={cn(
              "whitespace-nowrap rounded-md font-medium transition-[background-color,color,box-shadow] duration-200",
              size === "sm" ? "px-2.5 py-1 text-[0.75rem]" : "px-3 py-1.5 text-[0.8125rem]",
              on ? "bg-accent-fill text-on-accent" : "text-muted hover:text-fg",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  hideLabel,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: ReadonlyArray<{ id: string; label: string }>;
  hideLabel?: boolean;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-[0.8125rem]">
      <span className={cn("text-muted", hideLabel && "sr-only")}>{label}</span>
      <span className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none rounded-lg border border-line bg-elevated py-1.5 pl-3 pr-8 font-medium text-fg outline-none transition-colors hover:border-line-strong focus-visible:border-fg/50"
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </select>
        <svg aria-hidden viewBox="0 0 12 12" className="pointer-events-none absolute right-2.5 top-1/2 size-3 -translate-y-1/2 text-muted">
          <path d="M3 4.5 6 7.5 9 4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </label>
  );
}

export function GhostButton({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.8125rem] font-medium text-muted transition-colors hover:bg-sunken hover:text-fg disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}

/* ── Cards ──────────────────────────────────────────────────────────────────── */

export function ChartCard({
  index,
  title,
  subtitle,
  actions,
  legend,
  children,
  className,
}: {
  index?: string;
  title: string;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  legend?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <figure className={cn("flex min-w-0 flex-col rounded-xl border border-line bg-elevated p-4 sm:p-5", className)}>
      <figcaption className="mb-4 flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">
            {index && <span className="mr-2 font-mono text-[0.75rem] font-normal text-subtle">{index}</span>}
            {title}
          </p>
          {subtitle && <p className="mt-0.5 text-[0.8125rem] text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </figcaption>
      {legend && <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[0.75rem] text-fg2">{legend}</div>}
      <div className="flex min-w-0 flex-1 flex-col [&>*]:grow">{children}</div>
    </figure>
  );
}

export function LegendItem({ color, label, kind = "line" }: { color: string; label: string; kind?: "line" | "dash" | "box" }) {
  return (
    <span className="inline-flex items-center gap-2">
      {kind === "box" ? (
        <span className="size-2.5 rounded-[3px]" style={{ background: color }} />
      ) : (
        <svg width="16" height="6" aria-hidden>
          <line x1="1" x2="15" y1="3" y2="3" stroke={color} strokeWidth={kind === "dash" ? 1.5 : 2} strokeDasharray={kind === "dash" ? "4 3" : undefined} strokeLinecap="round" />
        </svg>
      )}
      {label}
    </span>
  );
}

/** Signed change with direction icon — colour encodes good/bad, the sign and icon carry it without colour. */
export function Delta({ value, good = "up", format, className }: { value: number; good?: "up" | "down"; format?: (v: number) => string; className?: string }) {
  const { signedPct } = useFormat();
  const flat = Math.abs(value) < 0.0005;
  const positive = good === "up" ? value > 0 : value < 0;
  const Icon = flat ? Minus : value > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn("inline-flex items-center gap-0.5 font-medium tabular-nums", flat ? "text-muted" : positive ? "text-positive" : "text-negative", className)}>
      <Icon size={14} strokeWidth={2} aria-hidden />
      {(format ?? signedPct)(value)}
    </span>
  );
}

/** Tiny 12-point trend line — de-emphasis ink with the current point in the accent. */
export function Sparkline({ values, colors, height = 32, label }: { values: number[]; colors: ChartColors; height?: number; label: string }) {
  if (values.length < 2) return null;
  const W = 120;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const x = (i: number) => 3 + (i * (W - 6)) / (values.length - 1);
  const y = (v: number) => 4 + (1 - (v - lo) / span) * (height - 8);
  const d = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const li = values.length - 1;
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="h-8 w-full max-w-[7.5rem]" preserveAspectRatio="none" role="img" aria-label={label}>
      <path d={d} fill="none" stroke={colors.context} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      <circle cx={x(li)} cy={y(values[li])} r="3" fill={colors.series[0]} stroke={colors.surface} strokeWidth="1.5" />
    </svg>
  );
}

export function StatTile({
  label,
  value,
  previous,
  previousLabel,
  delta,
  deltaFormat,
  good = "up",
  trend,
  colors,
}: {
  label: string;
  value: string;
  previous: string;
  previousLabel: string;
  delta: number;
  deltaFormat?: (v: number) => string;
  good?: "up" | "down";
  trend: number[];
  colors: ChartColors;
}) {
  const t = useT(TEXT);
  return (
    <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-line bg-elevated p-4 sm:p-5">
      <p className="text-[0.8125rem] font-medium text-muted">{label}</p>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[1.75rem] font-semibold leading-none tracking-[-0.025em] text-fg sm:text-[2rem]">{value}</p>
          <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.75rem] text-muted">
            <Delta value={delta} good={good} format={deltaFormat} className="text-[0.8125rem]" />
            <span className="whitespace-nowrap">
              {previousLabel} {previous}
            </span>
          </p>
        </div>
        <Sparkline values={trend} colors={colors} label={`${label}, ${t.trend}`} />
      </div>
    </div>
  );
}

/* ── Tooltip ────────────────────────────────────────────────────────────────── */

export type TipRow = { key: string; label: string; value: string; color: string; kind?: "line" | "dash" | "box"; strong?: boolean };

export function TooltipBox({ title, rows, note }: { title: string; rows: TipRow[]; note?: React.ReactNode }) {
  return (
    <div className="pointer-events-none min-w-[11rem] rounded-lg border border-line bg-elevated px-3 py-2.5 text-[0.75rem] shadow-[var(--shadow-lg)]">
      <p className="mb-1.5 font-medium text-muted">{title}</p>
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.key} className="flex items-center gap-2">
            <LegendKey color={r.color} kind={r.kind} />
            <span className="text-muted">{r.label}</span>
            <span className={cn("ml-auto pl-4 tabular-nums text-fg", r.strong !== false && "font-semibold")}>{r.value}</span>
          </li>
        ))}
      </ul>
      {note && <div className="mt-2 border-t border-line pt-2 text-muted">{note}</div>}
    </div>
  );
}

function LegendKey({ color, kind = "line" }: { color: string; kind?: "line" | "dash" | "box" }) {
  if (kind === "box") return <span className="size-2 shrink-0 rounded-[2px]" style={{ background: color }} />;
  return (
    <svg width="12" height="4" aria-hidden className="shrink-0">
      <line x1="1" x2="11" y1="2" y2="2" stroke={color} strokeWidth="2" strokeDasharray={kind === "dash" ? "3 2" : undefined} strokeLinecap="round" />
    </svg>
  );
}

/* ── Chart ↔ table switch (every chart has a table view) ────────────────────── */

export function ViewSwitch({ value, onChange }: { value: "chart" | "table"; onChange: (v: "chart" | "table") => void }) {
  const t = useT(TEXT);
  return (
    <Segmented
      size="sm"
      label={t.display}
      value={value}
      onChange={onChange}
      options={[
        { id: "chart", label: t.chart },
        { id: "table", label: t.table },
      ]}
    />
  );
}

export function DataTable({ columns, rows, caption }: { columns: Array<{ key: string; label: string; align?: "left" | "right" }>; rows: Array<Record<string, React.ReactNode>>; caption: string }) {
  return (
    <div className="thin-scroll max-h-[18.5rem] overflow-auto rounded-lg border border-line">
      <table className="w-full border-collapse text-[0.8125rem]">
        <caption className="sr-only">{caption}</caption>
        <thead className="sticky top-0 bg-sunken text-muted">
          <tr>
            {columns.map((c) => (
              <th key={c.key} scope="col" className={cn("px-3 py-2 font-medium", c.align === "right" ? "text-right" : "text-left")}>
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line">
              {columns.map((c) => (
                <td key={c.key} className={cn("px-3 py-2 tabular-nums text-fg2", c.align === "right" ? "text-right" : "text-left")}>
                  {r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

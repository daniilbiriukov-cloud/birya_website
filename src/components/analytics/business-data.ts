import { mulberry32 } from "@/lib/utils";

/* ────────────────────────────────────────────────────────────────────────────
   Fictional dataset for the "Business Performance Overview" demonstration.
   Company: "Meridian Group" (invented). 36 months, Jan 2024 – Dec 2026.
   The numbers are generated, but internally consistent:
   · revenue grows differently by region and business unit, with seasonality;
   · cost of sales follows each unit's gross-margin profile, so margin moves with the mix;
   · operating costs are mostly fixed (personnel, technology, facilities) and step up yearly;
   · the budget (target) is last year's actuals plus a planned uplift.
   ──────────────────────────────────────────────────────────────────────────── */

export const REGIONS = [
  { id: "europe", name: "Europe", weight: 0.48, growth: 0.055 },
  { id: "americas", name: "Americas", weight: 0.31, growth: 0.09 },
  { id: "apac", name: "Asia-Pacific", weight: 0.21, growth: 0.145 },
] as const;
export type RegionId = (typeof REGIONS)[number]["id"];

export const UNITS = [
  { id: "engineering", name: "Engineering Services", weight: 0.38, growthAdj: -0.025, gm: 0.335, opex: 0.86 },
  { id: "software", name: "Software & Platforms", weight: 0.22, growthAdj: 0.075, gm: 0.705, opex: 1.22 },
  { id: "managed", name: "Managed Services", weight: 0.27, growthAdj: 0.0, gm: 0.42, opex: 0.95 },
  { id: "advisory", name: "Advisory", weight: 0.13, growthAdj: -0.01, gm: 0.545, opex: 1.08 },
] as const;
export type UnitId = (typeof UNITS)[number]["id"];

export const COSTS = [
  { id: "cos", name: "Cost of sales" },
  { id: "people", name: "Personnel" },
  { id: "tech", name: "Technology" },
  { id: "sales", name: "Sales & marketing" },
  { id: "admin", name: "Facilities & admin" },
] as const;
export type CostId = (typeof COSTS)[number]["id"];

export const FIRST_YEAR = 2024;
export const MONTHS = 36;
export const CURRENT_YEAR_START = 24; // index of Jan 2026
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SEASON = [0.87, 0.9, 1.03, 0.98, 1.02, 1.05, 0.94, 0.85, 1.03, 1.07, 1.1, 1.16];

export const monthLabel = (m: number, withYear = false) => `${MONTH_NAMES[m % 12]}${withYear ? ` ${FIRST_YEAR + Math.floor(m / 12)}` : ""}`;
export const quarterOf = (m: number) => Math.floor((m % 12) / 3) + 1;

type Cell = { revenue: number; cos: number; people: number; tech: number; sales: number; admin: number; target: number };

const BASE_2024 = 41_050_000; // annual revenue, all regions and units

function build() {
  const rnd = mulberry32(48);
  const cube: Record<RegionId, Record<UnitId, Cell[]>> = {} as never;
  for (const r of REGIONS) {
    cube[r.id] = {} as Record<UnitId, Cell[]>;
    for (const u of UNITS) {
      const g = r.growth + u.growthAdj;
      const annual = BASE_2024 * r.weight * u.weight;
      const cells: Cell[] = [];
      for (let m = 0; m < MONTHS; m++) {
        const year = Math.floor(m / 12);
        const trend = (annual / 12) * Math.pow(1 + g, m / 12);
        // A soft Q3 2026 slowdown in Europe's engineering work keeps the story honest.
        const dip = r.id === "europe" && u.id === "engineering" && m >= 30 && m <= 32 ? 0.93 : 1;
        const noise = 1 + (rnd() - 0.5) * 0.06;
        const revenue = trend * SEASON[m % 12] * noise * dip;
        const gm = u.gm + year * (u.id === "software" ? 0.008 : 0.003) + (rnd() - 0.5) * 0.012;
        const cos = revenue * (1 - gm);
        // Operating costs: mostly fixed per month, scaled to the run-rate and stepped each January.
        const runRate = (annual / 12) * Math.pow(1 + g * 0.7, year) * u.opex;
        const people = runRate * (0.218 - year * 0.004) * (1 + (rnd() - 0.5) * 0.02);
        const tech = runRate * (0.041 + year * 0.003);
        const sales = runRate * 0.035 + revenue * 0.034 * u.opex;
        const admin = runRate * 0.052 * (m % 12 === 11 ? 1.18 : 1);
        cells.push({ revenue, cos, people, tech, sales, admin, target: 0 });
      }
      // Budget: prior-year actual for the same month, plus a planned 7.5% uplift (smoothed).
      for (let m = 12; m < MONTHS; m++) {
        const py = cells[m - 12].revenue;
        const smooth = (cells[m - 12].revenue + (cells[m - 13]?.revenue ?? py) + (cells[m - 11]?.revenue ?? py)) / 3;
        cells[m].target = (py * 0.6 + smooth * 0.4) * 1.075;
      }
      cube[r.id][u.id] = cells;
    }
  }
  return cube;
}

export const CUBE = build();

export type Totals = { revenue: number; cos: number; people: number; tech: number; sales: number; admin: number; target: number; costs: number; grossMargin: number; opMargin: number };

export function emptyTotals(): Totals {
  return { revenue: 0, cos: 0, people: 0, tech: 0, sales: 0, admin: 0, target: 0, costs: 0, grossMargin: 0, opMargin: 0 };
}

function finish(t: Totals) {
  t.costs = t.cos + t.people + t.tech + t.sales + t.admin;
  t.grossMargin = t.revenue ? (t.revenue - t.cos) / t.revenue : 0;
  t.opMargin = t.revenue ? (t.revenue - t.costs) / t.revenue : 0;
  return t;
}

/** Sum a set of months, optionally for one region and/or one unit. */
export function sum(months: number[], opts: { region?: RegionId | "all"; unit?: UnitId | "all" } = {}): Totals {
  const t = emptyTotals();
  const regions = !opts.region || opts.region === "all" ? REGIONS.map((r) => r.id) : [opts.region];
  const units = !opts.unit || opts.unit === "all" ? UNITS.map((u) => u.id) : [opts.unit];
  for (const r of regions)
    for (const u of units)
      for (const m of months) {
        const c = CUBE[r][u][m];
        if (!c) continue;
        t.revenue += c.revenue;
        t.cos += c.cos;
        t.people += c.people;
        t.tech += c.tech;
        t.sales += c.sales;
        t.admin += c.admin;
        t.target += c.target;
      }
  return finish(t);
}

export const range = (start: number, end: number) => Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i);
export const shift = (months: number[], by: number) => months.map((m) => m + by);

/** Group a month range into display buckets (months or calendar quarters). */
export function buckets(months: number[], granularity: "month" | "quarter") {
  if (granularity === "month") return months.map((m) => ({ key: `m${m}`, label: monthLabel(m), long: monthLabel(m, true), months: [m] }));
  const out: Array<{ key: string; label: string; long: string; months: number[] }> = [];
  for (const m of months) {
    const year = FIRST_YEAR + Math.floor(m / 12);
    const key = `q${year}-${quarterOf(m)}`;
    const last = out[out.length - 1];
    if (last && last.key === key) last.months.push(m);
    else out.push({ key, label: `Q${quarterOf(m)}`, long: `Q${quarterOf(m)} ${year}`, months: [m] });
  }
  // Flag quarters the range only partly covers.
  for (const b of out) if (b.months.length < 3) b.long += ` (${monthLabel(b.months[0])}–${monthLabel(b.months[b.months.length - 1])})`;
  return out;
}

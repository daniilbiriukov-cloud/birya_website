"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BarList, ColumnChart, Kpi, LineChart, Ring } from "./charts";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { useLang, useT } from "@/i18n/client";
import { DashFrame, Segmented, SelectField, useFormat } from "./ui";
import { WORDS } from "./words";
import { mulberry32 } from "@/lib/utils";

/* ── Fictional dataset: "Arden Group", 6 countries, 24 months (Jan 2025 – Dec 2026) ── */
const COUNTRIES = [
  { code: "SI", base: 240, growth: 0.006, attr: 0.09, women: 0.41 },
  { code: "DE", base: 310, growth: 0.003, attr: 0.08, women: 0.36 },
  { code: "NL", base: 180, growth: 0.004, attr: 0.11, women: 0.39 },
  { code: "SG", base: 150, growth: 0.009, attr: 0.14, women: 0.44 },
  { code: "AE", base: 120, growth: 0.011, attr: 0.12, women: 0.27 },
  { code: "BR", base: 210, growth: 0.005, attr: 0.13, women: 0.38 },
];
/** Difference in the share of women by level, leadership first. */
const GRADES = [
  -0.12,
  -0.05,
  0.02,
  0.05,
];
const MONTHS = 24;
const START_YEAR = 25;

const TEXT = {
  en: {
    title: "Workforce Overview", subtitle: "Arden Group (fictional company) · 6 countries · monthly", badge: "Synthetic data — no real employer data",
    footer: "Definitions: headcount = active employees at month end · attrition = leavers in the last 12 months ÷ average headcount over the same months · mobility = internal moves ÷ average headcount. All figures are generated sample data.",
    countries: { SI: "Slovenia", DE: "Germany", NL: "Netherlands", SG: "Singapore", AE: "UAE", BR: "Brazil" } as Record<string, string>, all: "All countries", grades: ["Leadership", "Senior professional", "Professional", "Associate"],
    view: "Report view", views: { workforce: "Workforce", retention: "Retention", diversity: "Diversity", development: "Development" }, country: "Country", period: "Period", last: (n: number) => `Last ${n} months`,
    headcountEnd: "Headcount (period end)", inPeriod: " in period", hires: "Hires", leavers: "Leavers", net: "Net change", headcountTrend: "Headcount trend", headcount: "Headcount", breakdown: "By country · click to filter",
    attrition: "Attrition, 12 months", leaversPeriod: "Leavers in period", ratio: "Hires per leaver", average: "Average headcount", attritionTrend: "Attrition over the last 12 months", attritionCountry: "Attrition by country",
    womenAll: "Women, all levels", womenLead: "Women, leadership", womenJunior: "Women, associates", gap: "Leadership gap", balance: "Gender balance by level", women: "Women", men: "Men", womenTrend: "Share of women",
    learning: "Learning hours per person", mobility: "Internal mobility", moves: "Internal moves", reviews: "Reviews completed", learningMonthly: "Learning hours per person · monthly", hours: "Hours", reviewTitle: "Performance reviews completed", reviewNote: "Current review cycle (January–March)", movesCountry: "Internal moves by country",
  },
  sl: {
    title: "Pregled zaposlenih", subtitle: "Arden Group (izmišljeno podjetje) · 6 držav · mesečno", badge: "Umetni podatki, brez resničnih delodajalcev",
    footer: "Definicije: število zaposlenih = aktivni zaposleni ob koncu meseca · fluktuacija = odhodi v zadnjih 12 mesecih ÷ povprečno število zaposlenih v istih mesecih · mobilnost = notranji premiki ÷ povprečno število zaposlenih. Vse številke so ustvarjeni vzorčni podatki.",
    countries: { SI: "Slovenija", DE: "Nemčija", NL: "Nizozemska", SG: "Singapur", AE: "ZAE", BR: "Brazilija" }, all: "Vse države", grades: ["Vodstvo", "Višji strokovnjaki", "Strokovnjaki", "Sodelavci"],
    view: "Pogled poročila", views: { workforce: "Zaposleni", retention: "Zadrževanje", diversity: "Raznolikost", development: "Razvoj" }, country: "Država", period: "Obdobje", last: (n: number) => `Zadnjih ${n} mesecev`,
    headcountEnd: "Zaposleni (konec obdobja)", inPeriod: " v obdobju", hires: "Zaposlitve", leavers: "Odhodi", net: "Neto sprememba", headcountTrend: "Gibanje števila zaposlenih", headcount: "Zaposleni", breakdown: "Po državah · kliknite za filter",
    attrition: "Fluktuacija, 12 mesecev", leaversPeriod: "Odhodi v obdobju", ratio: "Zaposlitve na odhod", average: "Povprečno zaposlenih", attritionTrend: "Fluktuacija v zadnjih 12 mesecih", attritionCountry: "Fluktuacija po državah",
    womenAll: "Ženske, vse ravni", womenLead: "Ženske v vodstvu", womenJunior: "Ženske, sodelavke", gap: "Razlika v vodstvu", balance: "Razmerje spolov po ravneh", women: "Ženske", men: "Moški", womenTrend: "Delež žensk",
    learning: "Ure učenja na osebo", mobility: "Notranja mobilnost", moves: "Notranji premiki", reviews: "Opravljeni razgovori", learningMonthly: "Ure učenja na osebo · mesečno", hours: "Ure", reviewTitle: "Opravljeni letni razgovori", reviewNote: "Tekoči cikel razgovorov (januar–marec)", movesCountry: "Notranji premiki po državah",
  },
  ru: {
    title: "Обзор персонала", subtitle: "Arden Group (вымышленная компания) · 6 стран · по месяцам", badge: "Искусственные данные, без реальных работодателей",
    footer: "Определения: численность = действующие сотрудники на конец месяца · текучесть = уходы за последние 12 месяцев ÷ средняя численность за те же месяцы · мобильность = внутренние переходы ÷ средняя численность. Все цифры сгенерированы для примера.",
    countries: { SI: "Словения", DE: "Германия", NL: "Нидерланды", SG: "Сингапур", AE: "ОАЭ", BR: "Бразилия" }, all: "Все страны", grades: ["Руководство", "Старшие специалисты", "Специалисты", "Младшие специалисты"],
    view: "Раздел отчёта", views: { workforce: "Численность", retention: "Удержание", diversity: "Разнообразие", development: "Развитие" }, country: "Страна", period: "Период", last: (n: number) => `Последние ${n} мес.`,
    headcountEnd: "Численность (конец периода)", inPeriod: " за период", hires: "Приём", leavers: "Уходы", net: "Итоговое изменение", headcountTrend: "Динамика численности", headcount: "Численность", breakdown: "По странам · нажмите для фильтра",
    attrition: "Текучесть, 12 месяцев", leaversPeriod: "Уходы за период", ratio: "Приём на один уход", average: "Средняя численность", attritionTrend: "Текучесть за последние 12 месяцев", attritionCountry: "Текучесть по странам",
    womenAll: "Женщины, все уровни", womenLead: "Женщины в руководстве", womenJunior: "Женщины, младшие", gap: "Разрыв в руководстве", balance: "Баланс по уровням", women: "Женщины", men: "Мужчины", womenTrend: "Доля женщин",
    learning: "Часы обучения на человека", mobility: "Внутренняя мобильность", moves: "Внутренние переходы", reviews: "Проведено оценок", learningMonthly: "Часы обучения на человека · по месяцам", hours: "Часы", reviewTitle: "Проведённые оценки работы", reviewNote: "Текущий цикл оценки (январь–март)", movesCountry: "Внутренние переходы по странам",
  },
};

type Row = { hc: number; hires: number; leavers: number; women: number; learning: number; moves: number; reviews: number };

function buildData() {
  const rnd = mulberry32(2026);
  const data: Record<string, Row[]> = {};
  for (const c of COUNTRIES) {
    let hc = c.base;
    data[c.code] = Array.from({ length: MONTHS }, (_, m) => {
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

const VIEWS = ["workforce", "retention", "diversity", "development"] as const;
type View = (typeof VIEWS)[number];

/** Executive HR intelligence dashboard over fictional sample data. */
export function HrDashboard() {
  const t = useT(TEXT);
  const monthNames = WORDS[useLang()].months;
  const { num, pct, percent, points } = useFormat();
  const data = useMemo(buildData, []);
  const [view, setView] = useState<View>("workforce");
  const [country, setCountry] = useState<string | null>(null);
  const [period, setPeriod] = useState<12 | 24>(12);

  const codes = country ? [country] : COUNTRIES.map((c) => c.code);
  const start = 24 - period;
  const idx = Array.from({ length: period }, (_, i) => start + i);
  const labels = idx.map((i) => `${monthNames[i % 12]} ${START_YEAR + Math.floor(i / 12)}`);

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
  const byCountry = (f: (c: string) => number) => COUNTRIES.map((c) => ({ key: c.code, label: t.countries[c.code], value: f(c.code) }));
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
      title={t.title}
      subtitle={t.subtitle}
      badge={<SimulatedBadge>{t.badge}</SimulatedBadge>}
      toolbar={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <Segmented label={t.view} value={view} onChange={setView} options={VIEWS.map((id) => ({ id, label: t.views[id] }))} />
          <SelectField
            label={t.country}
            hideLabel
            value={country ?? "all"}
            onChange={(v) => setCountry(v === "all" ? null : v)}
            options={[{ id: "all", label: t.all }, ...COUNTRIES.map((c) => ({ id: c.code, label: t.countries[c.code] }))]}
          />
          <Segmented
            label={t.period}
            value={String(period) as "12" | "24"}
            onChange={(v) => setPeriod(Number(v) as 12 | 24)}
            options={[
              { id: "12", label: t.last(12) },
              { id: "24", label: t.last(24) },
            ]}
          />
        </div>
      }
      footer={t.footer}
    >
      <AnimatePresence mode="wait">
        <motion.div key={view} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
          {view === "workforce" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label={t.headcountEnd} value={agg.hc[last]} delta={((agg.hc[last] - agg.hc[first]) / agg.hc[first]) * 100} hint={`${percent}${t.inPeriod}`} />
                <Kpi label={t.hires} value={totalHires} />
                <Kpi label={t.leavers} value={totalLeavers} />
                <Kpi label={t.net} value={agg.hc[last] - agg.hc[first]} prefix={agg.hc[last] >= agg.hc[first] ? "+" : ""} />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.headcountTrend}</p>
                  <LineChart series={[{ name: t.headcount, values: agg.hc }]} labels={labels} />
                </div>
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.breakdown}</p>
                  <BarList items={byCountry((c) => data[c][lastIdx].hc)} highlight={country} onSelect={(k) => setCountry((x) => (x === k ? null : k))} />
                </div>
              </div>
            </>
          )}

          {view === "retention" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label={t.attrition} value={agg.attrR12[last] * 100} decimals={1} suffix={percent} delta={(agg.attrR12[last] - agg.attrR12[first]) * 100} deltaGood="down" hint={points} />
                <Kpi label={t.leaversPeriod} value={totalLeavers} />
                <Kpi label={t.ratio} value={totalHires / Math.max(1, totalLeavers)} decimals={2} />
                <Kpi label={t.average} value={Math.round(avgHc)} />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.attritionTrend}</p>
                  <LineChart series={[{ name: t.attrition, values: agg.attrR12 }]} labels={labels} format={(v) => pct(v)} />
                </div>
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.attritionCountry}</p>
                  <BarList items={byCountry(countryAttr).sort((a, b) => b.value - a.value)} format={(v) => pct(v)} highlight={country} onSelect={(k) => setCountry((x) => (x === k ? null : k))} />
                </div>
              </div>
            </>
          )}

          {view === "diversity" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label={t.womenAll} value={womenNow * 100} decimals={1} suffix={percent} delta={(agg.women[last] - agg.women[first]) * 100} hint={points} />
                <Kpi label={t.womenLead} value={(womenNow + GRADES[0]) * 100} decimals={1} suffix={percent} />
                <Kpi label={t.womenJunior} value={(womenNow + GRADES[3]) * 100} decimals={1} suffix={percent} />
                <Kpi label={t.gap} value={-GRADES[0] * 100} decimals={1} suffix={points} />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-2">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.balance}</p>
                  <ul className="space-y-4">
                    {GRADES.map((shift, i) => {
                      const w = Math.max(0.05, womenNow + shift);
                      return (
                        <li key={t.grades[i]}>
                          <div className="mb-1.5 flex justify-between text-[0.75rem]">
                            <span className="text-fg2">{t.grades[i]}</span>
                            <span className="tabular-nums text-muted">
                              {pct(w, 0)} · {pct(1 - w, 0)}
                            </span>
                          </div>
                          <div className="flex h-2.5 gap-0.5 overflow-hidden">
                            <span className="rounded-l-full bg-[var(--viz-1)] transition-[width] duration-700" style={{ width: `${w * 100}%` }} />
                            <span className="flex-1 rounded-r-full bg-[var(--viz-context)]" />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                  <p className="mt-5 flex gap-4 text-[0.75rem] text-fg2">
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-[var(--viz-1)]" /> {t.women}</span>
                    <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-[3px] bg-[var(--viz-context)]" /> {t.men}</span>
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.womenTrend}</p>
                  <LineChart series={[{ name: t.womenTrend, values: agg.women }]} labels={labels} format={(v) => pct(v)} />
                </div>
              </div>
            </>
          )}

          {view === "development" && (
            <>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                <Kpi label={t.learning} value={agg.learning.reduce((a, b) => a + b, 0)} decimals={1} />
                <Kpi label={t.mobility} value={mobility * 100} decimals={1} suffix={percent} />
                <Kpi label={t.moves} value={agg.moves.reduce((a, b) => a + b, 0)} />
                <Kpi label={t.reviews} value={agg.reviews[last] * 100} decimals={0} suffix={percent} />
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-[1.6fr_1fr]">
                <div className="min-w-0 rounded-xl border border-line bg-elevated p-5">
                  <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.learningMonthly}</p>
                  <ColumnChart labels={labels} series={[{ name: t.hours, values: agg.learning }]} format={(v) => num(v, 1)} />
                </div>
                <div className="flex min-w-0 flex-col justify-between gap-6 rounded-xl border border-line bg-elevated p-5">
                  <div>
                    <p className="mb-4 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.reviewTitle}</p>
                    <Ring value={agg.reviews[last] * 100} label={t.reviewNote} />
                  </div>
                  <div>
                    <p className="mb-3 text-[0.9375rem] font-semibold tracking-[-0.01em] text-fg">{t.movesCountry}</p>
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


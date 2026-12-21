"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Database, Filter, LayoutDashboard, Layers, Play, Server, Sigma } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { useLang, useT } from "@/i18n/client";
import { LOCALE } from "@/i18n/config";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

const ICONS = [Server, Database, Filter, Layers, Sigma, LayoutDashboard];

/** What a record looks like at each layer. Technical, so the same in every language. */
const SAMPLES: object[] = [
  {
    erp: { number: "10000", displayName: "Northgate Supplies Ltd.", country: "si", taxRegistrationNumber: "SI48211093", lastModifiedDateTime: "2026-12-17T21:04:11Z" },
    crm_csv: "CRM-ACC-48211,Example Enterprise,SI,SI12345678",
  },
  { table: "raw.erp_customers", _source: "bc-api", _batch_id: "b-20261218-0300", _loaded_at: "2026-12-18T03:00:41Z", payload: { number: "10000", country: "si" } },
  { conformed: { customer_key: "erp:10000", name: "Northgate Supplies Ltd.", country: "SI", vat_no: "SI48211093" }, gate: "passed 4/4 rules" },
  { dim_customer: { customer_sk: 1042, customer_key: "erp:10000", country: "SI", valid_from: "2026-01-01", is_current: true }, fact_sales: { date_key: 20261215, customer_sk: 1042, amount_eur: 18420.0 } },
  { measure: "Revenue = SUM ( fact_sales[amount_eur] )", rls: "[country] IN USERCOUNTRIES()", relationships: ["fact_sales[customer_sk] → dim_customer[customer_sk]"] },
  { kpi: "Revenue MTD", value: "€ 1.24M (fictional)", freshness: "4 min", lineage: "raw.erp_customers → stg → dim_customer → Revenue" },
];

const TEXT = {
  en: {
    title: "Data pipeline", sub: "Run a batch from source systems to dashboards", badge: "Simulated run — synthetic records", run: "Run pipeline", faulty: "Include a faulty record", processed: "Processed", held: "Held back", gate: "quality gate",
    step: (n: number, of: number) => `Step ${n} of ${of}`, gateTitle: "Quality gate", gateHeld: "1 record held back for review", gateReady: "ready", sample: "Sample record at this layer",
    stages: [
      ["Source systems", "ERP (OData API), CRM (REST API), HR system (nightly file export). Each keeps its own keys and conventions."],
      ["Ingestion", "Only changed records are fetched, using a last-modified watermark. The raw data is stored unchanged with load metadata, so every run can be repeated and audited."],
      ["Transformation", "Typing, trimming, de-duplication and matching of keys in SQL. The quality gate checks names, country codes and VAT numbers — failures are held back, not dropped."],
      ["Data warehouse", "A star schema with a declared level of detail: fact_sales (order line × day), dim_customer with history, dim_date, dim_item."],
      ["Semantic model", "A Power BI model with relationships, governed DAX measures and row-level security — one definition per KPI."],
      ["Dashboards", "Leadership and operational reports built on the one model. Freshness and origin of the data are visible to users."],
    ],
  },
  sl: {
    title: "Podatkovni tok", sub: "Zaženite paket od izvornih sistemov do nadzornih plošč", badge: "Simuliran zagon, izmišljeni zapisi", run: "Zaženi tok", faulty: "Vključi zapis z napako", processed: "Obdelano", held: "Zadržano", gate: "kontrola",
    step: (n: number, of: number) => `Korak ${n} od ${of}`, gateTitle: "Kontrola kakovosti", gateHeld: "1 zapis zadržan za pregled", gateReady: "pripravljena", sample: "Primer zapisa v tej plasti",
    stages: [
      ["Izvorni sistemi", "ERP (OData API), CRM (REST API), kadrovski sistem (nočni izvoz datoteke). Vsak ima svoje ključe in dogovore."],
      ["Zajem", "Zajamemo samo spremenjene zapise glede na čas zadnje spremembe. Surovi podatki se shranijo nespremenjeni, zato je vsak zagon mogoče ponoviti in preveriti."],
      ["Preoblikovanje", "Tipi, čiščenje, odstranjevanje dvojnikov in usklajevanje ključev v SQL. Kontrola preveri imena, kode držav in davčne številke; napake zadrži, ne zavrže."],
      ["Podatkovno skladišče", "Zvezdna shema z določeno ravnjo podrobnosti: fact_sales (vrstica naročila × dan), dim_customer z zgodovino, dim_date, dim_item."],
      ["Semantični model", "Model v Power BI z relacijami, urejenimi merami DAX in pravicami na ravni vrstic: ena definicija za vsak KPI."],
      ["Nadzorne plošče", "Poročila za vodstvo in operativo na enem modelu. Svežina in izvor podatkov sta vidna uporabnikom."],
    ],
  },
  ru: {
    title: "Поток данных", sub: "Запустите пакет от исходных систем до дашбордов", badge: "Симуляция, вымышленные записи", run: "Запустить", faulty: "Добавить запись с ошибкой", processed: "Обработано", held: "Задержано", gate: "контроль",
    step: (n: number, of: number) => `Шаг ${n} из ${of}`, gateTitle: "Контроль качества", gateHeld: "1 запись задержана на проверку", gateReady: "готов", sample: "Пример записи на этом слое",
    stages: [
      ["Исходные системы", "ERP (OData API), CRM (REST API), HR-система (ночная выгрузка файла). У каждой свои ключи и правила."],
      ["Загрузка", "Забираются только изменённые записи по времени последней правки. Сырые данные хранятся без изменений, поэтому любой запуск можно повторить и проверить."],
      ["Преобразование", "Типы, очистка, удаление дублей и согласование ключей на SQL. Контроль проверяет названия, коды стран и налоговые номера: ошибки задерживает, а не выбрасывает."],
      ["Хранилище данных", "Схема «звезда» с заданной детализацией: fact_sales (строка заказа × день), dim_customer с историей, dim_date, dim_item."],
      ["Семантическая модель", "Модель Power BI со связями, управляемыми мерами DAX и доступом на уровне строк: одно определение на каждый KPI."],
      ["Дашборды", "Отчёты для руководства и работы на одной модели. Свежесть и происхождение данных видны пользователям."],
    ],
  },
};

const BAD = { source: "crm", external_id: "CRM-ACC-50017", name: "Kappa Trading", country: "XX", dq_issue: "unknown_country", quarantined_at: "2026-12-18T03:01:02Z" };

export function DataPipeline() {
  const t = useT(TEXT);
  const locale = LOCALE[useLang()];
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
    for (let s = 0; s < ICONS.length; s++) {
      if (runRef.current !== id) return;
      setActive(s);
      setSel(s);
      if (s === 1) setCounts({ processed: total, quarantined: 0 });
      if (s === 2) setCounts({ processed: total - (inject ? 1 : 0), quarantined: inject ? 1 : 0 });
      await sleep(fast ? 0 : 950);
    }
    setRunning(false);
  };

  const [name, what] = t.stages[sel];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.title}</p>
          <p className="text-[0.8125rem] text-muted">{t.sub}</p>
        </div>
        <SimulatedBadge>{t.badge}</SimulatedBadge>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3">
        <button type="button" onClick={run} disabled={running} className="inline-flex items-center gap-2 rounded-lg bg-fg px-4 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40">
          <Play size={13} /> {t.run}
        </button>
        <label className="flex cursor-pointer items-center gap-2 text-[0.8125rem] text-fg2">
          <input type="checkbox" checked={inject} onChange={(e) => setInject(e.target.checked)} disabled={running} className="accent-[var(--caution)]" />
          {t.faulty}
        </label>
        <div className="ml-auto flex gap-5 text-[0.8125rem] text-muted">
          <span className="text-muted">
            {t.processed} <span className="font-semibold tabular-nums text-fg">{counts.processed.toLocaleString(locale)}</span>
          </span>
          <span className="text-muted">
            {t.held} <span className={counts.quarantined ? "font-semibold tabular-nums text-caution" : "font-semibold tabular-nums text-fg"}>{counts.quarantined}</span>
          </span>
        </div>
      </div>

      <div className="relative overflow-x-auto p-5" data-lenis-prevent>
        <div className="relative grid min-w-[760px] grid-cols-6 gap-3">
          {/* flow line */}
          <div aria-hidden className="absolute left-0 right-0 top-[2.35rem] h-px bg-line">
            <div className="h-full origin-left bg-accent transition-transform duration-700 ease-[var(--ease-expo)]" style={{ transform: `scaleX(${active < 0 ? 0 : (active + 0.5) / ICONS.length})` }} />
            {running && <div className="absolute -top-[3px] size-[7px] rounded-full bg-accent transition-[left] duration-[900ms] ease-[var(--ease-quart)]" style={{ left: `${((active + 0.5) / ICONS.length) * 100}%` }} />}
          </div>
          {t.stages.map(([title], i) => {
            const Icon = ICONS[i];
            const on = sel === i;
            const done = active >= i;
            return (
              <button
                key={title}
                type="button"
                onClick={() => setSel(i)}
                aria-pressed={on}
                className={cn("relative flex flex-col items-center gap-3 rounded-md border px-2 pb-4 pt-5 text-center transition-colors", on ? "border-accent/50 bg-tint/40" : "border-transparent hover:bg-tint/20")}
              >
                <span className={cn("relative z-10 flex size-10 items-center justify-center rounded-full border bg-bg transition-colors", done ? "border-accent text-accent" : "border-line-strong text-muted")}>
                  <Icon size={16} />
                </span>
                <span className="text-[0.8125rem] leading-tight">{title}</span>
                <span className="text-[0.6875rem] tabular-nums text-subtle">{String(i + 1).padStart(2, "0")}</span>
                {i === 2 && inject && (
                  <span className={cn("absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border bg-elevated px-2 py-0.5 text-[0.625rem] font-medium transition-colors", counts.quarantined ? "border-caution/60 bg-caution/10 text-caution" : "border-line text-muted")}>
                    {t.gate}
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
            <p className="text-[0.8125rem] text-muted">{t.step(sel + 1, ICONS.length)}</p>
            <p className="mt-1 text-[1.125rem] font-semibold tracking-[-0.01em]">{name}</p>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-fg2">{what}</p>
            {sel === 2 && inject && (
              <div className="mt-4 rounded-lg border border-caution/40 bg-caution/5 p-3">
                <p className="text-[0.8125rem] font-medium text-caution">{t.gateTitle} · {counts.quarantined ? t.gateHeld : t.gateReady}</p>
                <JsonView value={BAD} className="mt-2 max-h-40 rounded bg-bg p-2.5 !text-[0.6875rem]" />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
        <div className="p-5">
          <p className="mb-2 text-[0.8125rem] font-semibold text-fg">{t.sample}</p>
          <JsonView value={SAMPLES[sel]} className="h-60 rounded-lg border border-line bg-bg p-3" />
        </div>
      </div>
    </div>
  );
}

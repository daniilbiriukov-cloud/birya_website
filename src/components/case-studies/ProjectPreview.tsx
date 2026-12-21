import type { DemoId } from "@/data/projects";
import { LOCALE } from "@/i18n/config";
import { getLang, getT } from "@/i18n/server";
import { cn, euro } from "@/lib/utils";

const TEXT = {
  en: {
    imports: "Business Central · Customer imports", imported: "Imported", error: "Error", pending: "Pending", process: "Process", requeue: "Re-queue", why: "Why it failed", reason: "VAT number HR123… is not a valid Slovenian format (SI + 8 digits).", fix: "Correct & re-queue →",
    assistant: "ERP Assistant", ask: "Latest orders for customer 10000?", reply: (v: string) => `Northgate Supplies has 4 recent orders. The latest is open at ${v}.`, open: "Open", released: "Released", source: "Source: Sales orders · read-only", placeholder: "Ask about orders, stock, invoices…",
    dashboard: "Business Performance Overview", kpis: [["Revenue", "€50.7M", "+8.5%"], ["Gross margin", "48.8%", "+1.1 pts"], ["Op. costs", "€43.7M", "+6.5%"]], trend: "Monthly revenue vs previous year",
    map: "Integration map", nodes: ["CRM", "ERP", "HR system", "Finance"], integration: "Integration", delivered: "2 delivered · 0 failed",
    review: "Invoice review", invoice: "INVOICE", fields: ["Supplier", "Total", "PO number", "Due date"], due: "11 Jan 2027", approve: "Approve", edit: "Edit",
    pipeline: "Data pipeline · nightly run", steps: ["Collect", "Clean", "Model", "Report"], fresh: "Fresh 4 min", held: "1 record held back · unknown country code “XX”", check: "Review", runs: "Last 24 runs",
  },
  sl: {
    imports: "Business Central · Uvoz strank", imported: "Uvoženo", error: "Napaka", pending: "Čaka", process: "Obdelaj", requeue: "Znova v vrsto", why: "Zakaj ni uspelo", reason: "Davčna številka HR123… ni v slovenski obliki (SI + 8 števk).", fix: "Popravi in ponovi →",
    assistant: "Pomočnik za ERP", ask: "Zadnja naročila stranke 10000?", reply: (v: string) => `Northgate Supplies ima 4 nedavna naročila. Zadnje je odprto: ${v}.`, open: "Odprto", released: "Izdano", source: "Vir: prodajna naročila · samo branje", placeholder: "Vprašajte o naročilih, zalogi, računih …",
    dashboard: "Pregled poslovanja", kpis: [["Prihodki", "50,7 mio €", "+8,5 %"], ["Bruto marža", "48,8 %", "+1,1 o. t."], ["Stroški", "43,7 mio €", "+6,5 %"]], trend: "Mesečni prihodki v primerjavi z lani",
    map: "Zemljevid povezav", nodes: ["CRM", "ERP", "Kadri", "Finance"], integration: "Integracija", delivered: "2 dostavljeni · 0 napak",
    review: "Pregled računa", invoice: "RAČUN", fields: ["Dobavitelj", "Skupaj", "Naročilnica", "Zapade"], due: "11. 1. 2027", approve: "Odobri", edit: "Uredi",
    pipeline: "Podatkovni tok · nočni zagon", steps: ["Zajem", "Čiščenje", "Model", "Poročilo"], fresh: "Pred 4 min", held: "1 zapis zadržan · neznana koda države »XX«", check: "Preglej", runs: "Zadnjih 24 zagonov",
  },
  ru: {
    imports: "Business Central · Импорт клиентов", imported: "Загружено", error: "Ошибка", pending: "В очереди", process: "Обработать", requeue: "В очередь", why: "Почему не прошло", reason: "Налоговый номер HR123… не в словенском формате (SI + 8 цифр).", fix: "Исправить и повторить →",
    assistant: "Помощник для ERP", ask: "Последние заказы клиента 10000?", reply: (v: string) => `У Northgate Supplies 4 недавних заказа. Последний открыт: ${v}.`, open: "Открыт", released: "Выпущен", source: "Источник: заказы клиентов · только чтение", placeholder: "Спросите о заказах, остатках, счетах…",
    dashboard: "Обзор показателей бизнеса", kpis: [["Выручка", "50,7 млн €", "+8,5 %"], ["Вал. маржа", "48,8 %", "+1,1 п. п."], ["Затраты", "43,7 млн €", "+6,5 %"]], trend: "Выручка по месяцам к прошлому году",
    map: "Карта интеграций", nodes: ["CRM", "ERP", "HR", "Финансы"], integration: "Интеграция", delivered: "2 доставлено · 0 сбоев",
    review: "Проверка счёта", invoice: "СЧЁТ", fields: ["Поставщик", "Итого", "Заказ №", "Срок"], due: "11.01.2027", approve: "Одобрить", edit: "Править",
    pipeline: "Поток данных · ночной запуск", steps: ["Сбор", "Очистка", "Модель", "Отчёт"], fresh: "4 мин назад", held: "1 запись задержана · неизвестный код страны «XX»", check: "Проверить", runs: "Последние 24 запуска",
  },
};

/** Realistic, theme-aware miniature of each case study's software — HTML/CSS only. */
export function Window({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-line bg-elevated shadow-[var(--shadow-md)]", className)}>
      <div className="flex items-center gap-2 border-b border-line bg-sunken/70 px-3 py-2">
        <span className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-line-strong" />
          ))}
        </span>
        <span className="ml-1 truncate text-[0.6875rem] font-medium text-fg2">{title}</span>
      </div>
      <div className="@container p-3 text-[0.6875rem] leading-tight">{children}</div>
    </div>
  );
}

export const Pill = ({ tone, children }: { tone: "ok" | "warn" | "neutral"; children: React.ReactNode }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.625rem] font-medium",
      tone === "ok" && "bg-positive/10 text-positive",
      tone === "warn" && "bg-caution-soft text-caution",
      tone === "neutral" && "bg-sunken text-muted",
    )}
  >
    <span className={cn("size-1 rounded-full", tone === "ok" ? "bg-positive" : tone === "warn" ? "bg-caution" : "bg-subtle")} />
    {children}
  </span>
);

function ImportPreview() {
  const t = getT(TEXT);
  const rows: Array<[string, string, "ok" | "warn" | "neutral", string]> = [
    ["CUST-101", "Pohorje Systems", "ok", t.imported],
    ["CUST-102", "Koper Freight", "warn", t.error],
    ["CUST-103", "Bled Analytics", "ok", t.imported],
    ["CUST-104", "Drava Tech", "neutral", t.pending],
  ];
  return (
    <Window title={t.imports}>
      <div className="grid grid-cols-1 gap-3 @[23rem]:grid-cols-[minmax(0,1fr)_8.5rem]">
        <div className="min-w-0">
          <div className="mb-2 flex gap-1.5">
            <span className="rounded-md bg-fg px-2 py-1 text-[0.625rem] text-bg">{t.process}</span>
            <span className="rounded-md border border-line px-2 py-1 text-[0.625rem] text-fg2">{t.requeue}</span>
          </div>
          {rows.map(([id, n, tone, l]) => (
            <div key={id} className="flex items-center justify-between gap-2 border-b border-line py-1.5 last:border-0">
              <span className="w-14 font-mono text-[0.625rem] text-muted">{id}</span>
              <span className="flex-1 truncate text-fg">{n}</span>
              <Pill tone={tone}>{l}</Pill>
            </div>
          ))}
        </div>
        <div className="hidden rounded-lg border border-line bg-sunken/60 p-2 @[23rem]:block">
          <p className="font-medium text-fg">{t.why}</p>
          <p className="mt-1 text-[0.625rem] leading-snug text-muted">{t.reason}</p>
          <p className="mt-2 text-[0.625rem] text-accent">{t.fix}</p>
        </div>
      </div>
    </Window>
  );
}

function AssistantPreview() {
  const t = getT(TEXT);
  const lang = getLang();
  return (
    <Window title={t.assistant}>
      <div className="space-y-2">
        <div className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-br-md bg-fg px-2.5 py-1.5 text-bg">{t.ask}</div>
        <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-sunken/60 px-2.5 py-2 text-fg">
          <p>{t.reply(euro(18420, lang))}</p>
          <div className="mt-1.5 overflow-hidden rounded-md border border-line bg-elevated">
            {[
              ["SO-104582", t.open, euro(18420, lang)],
              ["SO-104571", t.released, euro(7310, lang)],
            ].map(([a, b, c]) => (
              <div key={a} className="flex justify-between border-b border-line px-2 py-1 text-[0.625rem] last:border-0">
                <span className="font-mono text-muted">{a}</span>
                <span className="text-fg2">{b}</span>
                <span className="text-fg">{c}</span>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[0.5625rem] text-muted">{t.source}</p>
        </div>
        <div className="flex items-center justify-between rounded-full border border-line px-2.5 py-1.5 text-muted">
          {t.placeholder}<span className="size-3.5 rounded-full bg-fg" />
        </div>
      </div>
    </Window>
  );
}

function DashboardPreview() {
  const t = getT(TEXT);
  const pts = [32, 36, 34, 41, 44, 43, 49, 52, 50, 57, 61, 64];
  const prev = [30, 31, 33, 34, 36, 37, 39, 41, 42, 45, 47, 49];
  const toD = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${(i / 11) * 200} ${70 - v}`).join(" ");
  return (
    <Window title={t.dashboard}>
      <div className="grid grid-cols-3 gap-1.5">
        {t.kpis.map(([k, v, d], i) => (
          <div key={k} className="rounded-lg border border-line p-1.5">
            <p className="text-[0.5625rem] text-muted">{k}</p>
            <p className="mt-0.5 text-[0.8125rem] font-semibold text-fg">{v}</p>
            <p className={i < 2 ? "text-[0.5625rem] text-positive" : "text-[0.5625rem] text-negative"}>{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-lg border border-line p-1.5">
        <p className="mb-1 text-[0.5625rem] font-medium text-fg">{t.trend}</p>
        <svg viewBox="0 0 200 72" className="h-16 w-full" preserveAspectRatio="none" aria-hidden>
          {[18, 36, 54].map((y) => (
            <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="var(--viz-grid)" />
          ))}
          <path d={toD(prev)} fill="none" stroke="var(--viz-context)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d={toD(pts)} fill="none" stroke="var(--viz-1)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </Window>
  );
}

function EcosystemPreview() {
  const t = getT(TEXT);
  const nodes = t.nodes.map((n, i) => [n, i % 2 ? "88%" : "12%", i < 2 ? "18%" : "82%"]);
  return (
    <Window title={t.map}>
      <div className="relative h-36">
        <svg className="absolute inset-0 h-full w-full" aria-hidden>
          {nodes.map(([n, x, y]) => (
            <line key={n} x1={x} y1={y} x2="50%" y2="50%" stroke="var(--line-strong)" strokeDasharray="3 3" />
          ))}
        </svg>
        {nodes.map(([n, x, y]) => (
          <span key={n} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-elevated px-2 py-1 text-fg shadow-[var(--shadow-sm)]" style={{ left: x, top: y }}>
            {n}
          </span>
        ))}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-fg px-2.5 py-1.5 text-center text-bg">
          {t.integration}
          <br />
          <span className="text-[0.5625rem] opacity-70">{t.delivered}</span>
        </span>
      </div>
    </Window>
  );
}

function WorkflowPreview() {
  const t = getT(TEXT);
  const lang = getLang();
  return (
    <Window title={t.review}>
      <div className="grid grid-cols-1 gap-2.5 @[17rem]:grid-cols-[6.5rem_1fr]">
        <div className="hidden rounded-md border border-line bg-sunken/60 p-2 @[17rem]:block">
          <p className="font-semibold text-fg">{t.invoice}</p>
          <p className="text-[0.5625rem] text-muted">Velta Metals d.d.</p>
          {[80, 60, 70, 45].map((w, i) => (
            <div key={i} className="mt-1.5 h-1 rounded bg-line-strong" style={{ width: `${w}%` }} />
          ))}
          <p className="mt-2 text-right font-semibold text-fg">{euro(4920, lang, 2)}</p>
        </div>
        <div className="space-y-1.5">
          {[
            [t.fields[0], "Velta Metals", 0.99],
            [t.fields[1], euro(4920, lang, 2), 0.98],
            [t.fields[2], "PO-20918", 0.96],
            [t.fields[3], t.due, 0.71],
          ].map(([k, v, c]) => (
            <div key={String(k)} className="grid grid-cols-[4rem_1fr_2rem] items-center gap-1.5">
              <span className="text-muted">{k}</span>
              <span className="truncate text-fg">{v}</span>
              <span className={cn("text-right font-mono text-[0.5625rem]", Number(c) < 0.9 ? "text-caution" : "text-muted")}>{Number(c).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex gap-1.5 pt-1">
            <span className="rounded-md bg-fg px-2 py-1 text-bg">{t.approve}</span>
            <span className="rounded-md border border-line px-2 py-1 text-fg2">{t.edit}</span>
          </div>
        </div>
      </div>
    </Window>
  );
}

function PipelinePreview() {
  const t = getT(TEXT);
  const n = (v: number) => v.toLocaleString(LOCALE[getLang()], { useGrouping: "always" });
  const steps = t.steps.map((s, i) => [s, [n(1248), n(1247), n(1247), t.fresh][i]]);
  return (
    <Window title={t.pipeline}>
      <div className="flex items-stretch gap-1.5">
        {steps.map(([s, v], i) => (
          <div key={s} className="flex flex-1 items-center gap-1.5">
            <div className="flex-1 rounded-lg border border-line p-2">
              <p className="text-[0.5625rem] text-muted">{String(i + 1).padStart(2, "0")}</p>
              <p className="font-medium text-fg">{s}</p>
              <p className="mt-1 text-[0.5625rem] text-fg2">{v}</p>
            </div>
            {i < steps.length - 1 && <span className="text-subtle">→</span>}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between rounded-lg bg-caution-soft px-2.5 py-1.5 text-caution">
        <span>{t.held}</span>
        <span className="font-medium">{t.check}</span>
      </div>
      <div className="mt-2 flex gap-1">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className={cn("h-3 flex-1 rounded-sm", i === 17 ? "bg-caution/60" : "bg-positive/30")} />
        ))}
      </div>
      <p className="mt-1 text-[0.5625rem] text-muted">{t.runs}</p>
    </Window>
  );
}

const MAP: Record<DemoId, () => React.JSX.Element> = {
  import: ImportPreview,
  assistant: AssistantPreview,
  dashboard: DashboardPreview,
  ecosystem: EcosystemPreview,
  workflow: WorkflowPreview,
  pipeline: PipelinePreview,
};

export function ProjectPreview({ demo, className }: { demo: DemoId; className?: string }) {
  const P = MAP[demo];
  return (
    <div className={cn("select-none", className)} aria-hidden>
      <P />
    </div>
  );
}

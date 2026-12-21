"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Link from "@/i18n/Link";
import { useT } from "@/i18n/client";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

// Top of the stack (what people touch) to the bottom (what everything stands on).
const LAYERS = [
  { id: "ai", href: "/solutions#agents", detail: ["MCP", "Tool calling"] },
  { id: "automation", href: "/solutions#process", detail: [] },
  { id: "api", href: "/solutions#integration", detail: ["REST / OData v4", "OAuth 2.0", "Webhooks"] },
  { id: "erp", href: "/solutions#erp", detail: ["Business Central", "Job Queue"] },
  { id: "data", href: "/solutions#data", detail: [] },
] as const;
type LayerId = (typeof LAYERS)[number]["id"];

const TEXT = {
  en: {
    label: "BIRYA capability layers", layer: (n: number, of: number) => `Layer ${n} of ${of}`, explore: "{t.explore}",
    layers: {
      ai: { title: "AI assistants & agents", who: "What people talk to", line: "Models that reason over business context — and only act through approved tools.", detail: ["Approval steps", "Test question sets"] },
      automation: { title: "Automated processes", who: "What runs on its own", line: "Processes that run themselves — with people kept on the decisions that matter.", detail: ["Document AI", "Validation rules", "Routing rules", "Audit trails"] },
      api: { title: "Integrations", who: "How systems talk", line: "One reliable language between platforms — versioned, secured and monitored.", detail: ["Shared events"] },
      erp: { title: "ERP & business systems", who: "Where the business runs", line: "The operational core. Extended cleanly, integrated deliberately, never forked.", detail: ["AL extensions", "API pages"] },
      data: { title: "Data foundations", who: "What everything stands on", line: "Pipelines and models that make analytics and AI trustworthy, not just possible.", detail: ["Data pipelines", "Quality gates", "Star schemas", "Semantic models"] },
    } satisfies Record<LayerId, object>,
  },
  sl: {
    label: "Plasti rešitev BIRYA", layer: (n: number, of: number) => `Plast ${n} od ${of}`, explore: "Več o tem področju",
    layers: {
      ai: { title: "Pomočniki in agenti UI", who: "S čim se ljudje pogovarjajo", line: "Modeli, ki razumejo poslovni kontekst in ukrepajo samo prek odobrenih orodij.", detail: ["Koraki odobritve", "Testni nabori vprašanj"] },
      automation: { title: "Avtomatizirani procesi", who: "Kaj teče samo od sebe", line: "Procesi, ki tečejo sami, pomembne odločitve pa ostanejo pri ljudeh.", detail: ["UI za dokumente", "Pravila preverjanja", "Pravila usmerjanja", "Revizijska sled"] },
      api: { title: "Integracije", who: "Kako se sistemi pogovarjajo", line: "En zanesljiv jezik med platformami: z različicami, varen in nadzorovan.", detail: ["Skupni dogodki"] },
      erp: { title: "ERP in poslovni sistemi", who: "Kjer podjetje deluje", line: "Operativno jedro. Čisto razširjeno, premišljeno povezano, nikoli predelano.", detail: ["Razširitve AL", "Strani API"] },
      data: { title: "Podatkovni temelji", who: "Na čem vse stoji", line: "Podatkovni tokovi in modeli, zaradi katerih analitiki in UI lahko zaupate.", detail: ["Podatkovni tokovi", "Kontrole kakovosti", "Zvezdne sheme", "Semantični modeli"] },
    } satisfies Record<LayerId, object>,
  },
  ru: {
    label: "Слои возможностей BIRYA", layer: (n: number, of: number) => `Слой ${n} из ${of}`, explore: "Подробнее об этом",
    layers: {
      ai: { title: "ИИ-помощники и агенты", who: "С чем говорят люди", line: "Модели, которые понимают контекст бизнеса и действуют только через разрешённые инструменты.", detail: ["Шаги согласования", "Наборы проверочных вопросов"] },
      automation: { title: "Автоматические процессы", who: "Что работает само", line: "Процессы, которые идут сами, а важные решения остаются за людьми.", detail: ["ИИ для документов", "Правила проверки", "Правила маршрутов", "Журнал действий"] },
      api: { title: "Интеграции", who: "Как системы общаются", line: "Один надёжный язык между платформами: с версиями, защитой и контролем.", detail: ["Общие события"] },
      erp: { title: "ERP и бизнес-системы", who: "Где живёт бизнес", line: "Операционное ядро. Аккуратно расширенное, обдуманно связанное и никогда не переписанное.", detail: ["Расширения AL", "Страницы API"] },
      data: { title: "Основа из данных", who: "На чём всё стоит", line: "Потоки и модели данных, благодаря которым аналитике и ИИ можно доверять.", detail: ["Потоки данных", "Контроль качества", "Схемы «звезда»", "Семантические модели"] },
    } satisfies Record<LayerId, object>,
  },
};

/** The capabilities as one layered system — select a layer to see what it does. */
export function SystemMap() {
  const t = useT(TEXT);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const node = LAYERS[active];
  const words = t.layers[node.id];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
      <div className="lg:col-span-7">
        <ol className="relative space-y-2.5" aria-label={t.label}>
          {LAYERS.map((n, i) => {
            const on = i === active;
            return (
              <li key={n.id} style={{ paddingInline: `${(reduced ? 0 : Math.abs(i - 2)) * 2.5}%` }}>
                <button
                  type="button"
                  aria-pressed={on}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className={cn(
                    "group/l grid w-full grid-cols-[2rem_1fr_auto] items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-500 ease-[var(--ease-expo)]",
                    on ? "border-transparent bg-accent-fill text-on-accent shadow-[var(--shadow-lg)]" : "border-line bg-elevated hover:border-line-strong",
                  )}
                >
                  <span className={cn("text-[0.8125rem] tabular-nums", on ? "text-on-accent/70" : "text-subtle")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block text-[1rem] font-semibold tracking-[-0.01em]">{t.layers[n.id].title}</span>
                    <span className={cn("block text-[0.8125rem]", on ? "text-on-accent/80" : "text-muted")}>{t.layers[n.id].who}</span>
                  </span>
                  <ArrowRight size={16} className={cn("transition-all duration-300", on ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0 group-hover/l:opacity-60")} />
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="lg:col-span-5">
        <p className="eyebrow mb-5">{t.layer(active + 1, LAYERS.length)}</p>
        <AnimatePresence mode="wait">
          <motion.div
            key={node.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            aria-live="polite"
          >
            <h3 className="display-md">{words.title}</h3>
            <p className="mt-5 max-w-md text-[1.125rem] leading-relaxed text-fg2">{words.line}</p>
            <ul className="mt-7 flex flex-wrap gap-2">
              {[...node.detail, ...words.detail].map((d) => (
                <li key={d} className="rounded-full border border-line bg-elevated px-3 py-1.5 text-[0.8125rem] text-fg2">
                  {d}
                </li>
              ))}
            </ul>
            <Link href={node.href} className="group/l mt-8 inline-flex items-center gap-2 text-[0.9375rem] font-medium">
              <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/l:border-fg">{t.explore}</span>
              <ArrowRight size={15} className="transition-transform duration-300 group-hover/l:translate-x-1" />
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

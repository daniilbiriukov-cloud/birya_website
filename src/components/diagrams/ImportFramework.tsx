"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, RotateCcw, Pencil, Check } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { EXISTING_EXTERNAL_IDS, validateImportRecord, type ImportRecord } from "@/lib/importValidation";
import { useLang, useT } from "@/i18n/client";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type Node = { name: string; detail: string };

const TEXT = {
  en: {
    title: "Customer import", sub: "Send a record through the staged import · Business Central (demo)", badge: "Simulated run — fictional data, no live ERP",
    samplesLabel: "Sample records", samples: { valid: "Valid record", missing: "Missing name", vat: "Invalid VAT", duplicate: "Duplicate", batch: "Batch × 4" } as Record<string, string>,
    body: "Request body · JSON", done: "Done", edit: "Edit data", editLabel: "Edit the JSON data", invalid: "Invalid JSON", processing: "Processing…", run: "Run import", reset: "Reset",
    tabs: { request: "HTTP request", accepted: "201 Created", result: "Result" }, willInsert: (n: number) => `Records to be added to the staging table: ${n}. One POST per record, or a $batch request.`, fix: "Fix the JSON to continue.",
    empty: "Run the import to see what the Job Queue would do with each record.", status: "STATUS", error: "Error", imported: "Imported",
    created: (rec: string) => ["Customer ", ` created — ${rec}. Validate() triggers ran; number series assigned.`], summary: (ok: number, bad: number) => `${ok} imported · ${bad} kept in staging with errors — correct and re-queue without re-sending.`,
  },
  sl: {
    title: "Uvoz strank", sub: "Pošljite zapis skozi uvoz v korakih · Business Central (prikaz)", badge: "Simuliran zagon, izmišljeni podatki, brez pravega ERP‑ja",
    samplesLabel: "Vzorčni zapisi", samples: { valid: "Veljaven zapis", missing: "Brez imena", vat: "Napačna davčna", duplicate: "Dvojnik", batch: "Paket × 4" },
    body: "Vsebina zahtevka · JSON", done: "Končano", edit: "Uredi podatke", editLabel: "Urejanje podatkov JSON", invalid: "Neveljaven JSON", processing: "Obdelujem …", run: "Zaženi uvoz", reset: "Ponastavi",
    tabs: { request: "Zahtevek HTTP", accepted: "201 Created", result: "Rezultat" }, willInsert: (n: number) => `Zapisi za pripravljalno tabelo: ${n}. En POST na zapis ali en zahtevek $batch.`, fix: "Za nadaljevanje popravite JSON.",
    empty: "Zaženite uvoz in poglejte, kaj bi čakalna vrsta opravil naredila z vsakim zapisom.", status: "STATUS", error: "Napaka", imported: "Uvoženo",
    created: (rec: string) => ["Stranka ", ` ustvarjena: ${rec}. Sprožilci Validate() so se izvedli, številka je dodeljena.`], summary: (ok: number, bad: number) => `Uvoženo: ${ok} · zadržano z napako: ${bad}. Popravite in vrnite v vrsto brez ponovnega pošiljanja.`,
  },
  ru: {
    title: "Импорт клиентов", sub: "Отправьте запись через поэтапный импорт · Business Central (демо)", badge: "Симуляция: вымышленные данные, без настоящей ERP",
    samplesLabel: "Примеры записей", samples: { valid: "Верная запись", missing: "Без названия", vat: "Неверный номер", duplicate: "Дубль", batch: "Пакет × 4" },
    body: "Тело запроса · JSON", done: "Готово", edit: "Изменить данные", editLabel: "Правка данных JSON", invalid: "Ошибка в JSON", processing: "Обработка…", run: "Запустить импорт", reset: "Сбросить",
    tabs: { request: "HTTP-запрос", accepted: "201 Created", result: "Результат" }, willInsert: (n: number) => `Записей для промежуточной таблицы: ${n}. По одному POST на запись или один запрос $batch.`, fix: "Исправьте JSON, чтобы продолжить.",
    empty: "Запустите импорт и посмотрите, что очередь заданий сделает с каждой записью.", status: "СТАТУС", error: "Ошибка", imported: "Загружено",
    created: (rec: string) => ["Клиент ", ` создан: ${rec}. Триггеры Validate() сработали, номер присвоен.`], summary: (ok: number, bad: number) => `Загружено: ${ok} · осталось с ошибками: ${bad}. Исправьте и верните в очередь, не отправляя заново.`,
  },
};

const SAMPLES: Record<string, { payload: ImportRecord[] }> = {
  valid: { payload: [{ externalId: "CUST-001", name: "Example Enterprise", vatRegistrationNo: "SI12345678", city: "Maribor" }] },
  missing: { payload: [{ externalId: "CUST-002", name: "", vatRegistrationNo: "SI87654321", city: "Celje" }] },
  vat: { payload: [{ externalId: "CUST-003", name: "Drava Tech d.o.o.", vatRegistrationNo: "SI1234", city: "Ptuj" }] },
  duplicate: { payload: [{ externalId: "CUST-042", name: "Example Enterprise", vatRegistrationNo: "SI12345678", city: "Maribor" }] },
  batch: {
    payload: [
      { externalId: "CUST-101", name: "Pohorje Systems d.o.o.", vatRegistrationNo: "SI44120987", city: "Maribor" },
      { externalId: "CUST-102", name: "Koper Freight", vatRegistrationNo: "HR12345678901", city: "Koper" },
      { externalId: "CUST-103", name: "Bled Analytics", vatRegistrationNo: "SI30211458", city: "Bled" },
      { externalId: "CUST-000", name: "Legacy Account", vatRegistrationNo: "SI10000001", city: "Kranj" },
    ],
  },
};

type Outcome = { rec: ImportRecord; errors: string[]; customerNo?: string; stagingId: string };

const guid = (i: number) => `6f1c${(4096 + i * 7919).toString(16)}-8a2e-4d3b-b0f1-${(1e11 + i * 13).toString(16).slice(0, 12)}`;

/** Interactive architecture + simulated run of the staged ERP import framework. */
export function ImportFramework({ nodes }: { nodes: Node[] }) {
  const t = useT(TEXT);
  const lang = useLang();
  const [sample, setSample] = useState("valid");
  const [text, setText] = useState(JSON.stringify(SAMPLES.valid.payload[0], null, 2));
  const [editing, setEditing] = useState(false);
  const [selected, setSelected] = useState(1);
  const [stage, setStage] = useState(-1);
  const [errorPath, setErrorPath] = useState(false);
  const [running, setRunning] = useState(false);
  const [outcomes, setOutcomes] = useState<Outcome[] | null>(null);
  const [tab, setTab] = useState<"request" | "accepted" | "result">("request");
  const runId = useRef(0);

  const parsed = useMemo(() => {
    try {
      const v = JSON.parse(text);
      return { ok: true as const, records: (Array.isArray(v) ? v : [v]) as ImportRecord[] };
    } catch (e) {
      return { ok: false as const, error: (e as Error).message };
    }
  }, [text]);

  const choose = (k: string) => {
    setSample(k);
    const p = SAMPLES[k].payload;
    setText(JSON.stringify(p.length === 1 ? p[0] : p, null, 2));
    reset();
  };

  const reset = () => {
    runId.current++;
    setStage(-1);
    setErrorPath(false);
    setOutcomes(null);
    setRunning(false);
    setTab("request");
  };

  const run = async () => {
    if (!parsed.ok || running) return;
    const id = ++runId.current;
    const fast = prefersReducedMotion();
    const wait = (ms: number) => sleep(fast ? 0 : ms);
    setRunning(true);
    setOutcomes(null);
    setErrorPath(false);
    setTab("request");
    const results: Outcome[] = parsed.records.map((rec, i) => ({ rec, errors: validateImportRecord(rec, EXISTING_EXTERNAL_IDS, lang), stagingId: guid(i) }));
    let next = 10;
    results.forEach((r) => !r.errors.length && (r.customerNo = `C${String(next++).padStart(5, "0")}`));
    const anyError = results.some((r) => r.errors.length);
    const allError = results.every((r) => r.errors.length);

    for (const s of [0, 1, 2, 3]) {
      if (runId.current !== id) return;
      setStage(s);
      setSelected(s);
      if (s === 1) setTab("accepted");
      await wait(650);
    }
    if (anyError) {
      setErrorPath(true);
      setStage(4);
      setSelected(4);
      await wait(700);
    }
    if (!allError) {
      for (const s of [5, 6]) {
        if (runId.current !== id) return;
        setStage(s);
        setSelected(s);
        await wait(650);
      }
    }
    if (runId.current !== id) return;
    setOutcomes(results);
    setTab("result");
    setRunning(false);
  };

  const endpoint = "POST /api/birya/integration/v1.0/companies({id})/customerImports";
  const accepted =
    parsed.ok &&
    parsed.records.map((r, i) => ({
      "@odata.etag": `W/"JzE5OzEyNz${i}"`,
      id: guid(i),
      ...r,
      status: "Pending",
    }));

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.title}</p>
          <p className="text-[0.8125rem] text-muted">{t.sub}</p>
        </div>
        <SimulatedBadge>{t.badge}</SimulatedBadge>
      </div>

      {/* Architecture rail */}
      <div className="border-b border-line p-5 md:p-6">
        <ol className="grid grid-cols-1 gap-2 md:grid-cols-7 md:gap-0">
          {nodes.map((n, i) => {
            const isError = i === 4;
            const reached = stage >= i && (!isError || errorPath) && !(errorPath && i > 4 && stage < i);
            const current = stage === i;
            return (
              <li key={n.name} className="relative flex md:flex-col md:items-center">
                {i < nodes.length - 1 && (
                  <span aria-hidden className="absolute left-[18px] top-9 h-[calc(100%-1rem)] w-px bg-line md:left-1/2 md:top-[18px] md:h-px md:w-full">
                    <span
                      className={cn("block h-full w-full origin-top bg-accent transition-transform duration-500 md:origin-left", stage > i ? "scale-100" : "scale-0", errorPath && i === 3 && "bg-caution")}
                      style={{ transform: undefined }}
                    />
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(i)}
                  aria-pressed={selected === i}
                  className="group/n relative z-10 flex items-center gap-3 py-1 text-left md:flex-col md:gap-2 md:text-center"
                >
                  <span
                    className={cn(
                      "flex size-9 shrink-0 items-center justify-center rounded-full border bg-bg font-mono text-[0.6875rem] transition-all duration-300",
                      current && "scale-110 shadow-[0_0_0_6px_color-mix(in_oklab,var(--accent)_12%,transparent)]",
                      reached ? (isError ? "border-caution text-caution" : "border-accent text-accent") : "border-line-strong text-muted",
                      selected === i && !reached && "border-fg/60 text-fg",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={cn("max-w-[9rem] text-[0.75rem] leading-tight transition-colors md:px-1", selected === i ? "text-fg" : "text-muted group-hover/n:text-fg2")}>
                    {n.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <AnimatePresence mode="wait">
          <motion.div
            key={selected}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="mt-6 flex gap-4 rounded-lg border border-line bg-bg/60 p-4"
            aria-live="polite"
          >
            <span className="text-[0.8125rem] tabular-nums text-muted">{String(selected + 1).padStart(2, "0")}</span>
            <p className="text-[0.9rem] leading-relaxed text-fg2">
              <strong className="font-medium text-fg">{nodes[selected].name}. </strong>
              {nodes[selected].detail}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Payload + responses */}
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="border-b border-line p-5 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label={t.samplesLabel}>
            {Object.keys(SAMPLES).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => choose(k)}
                aria-pressed={sample === k}
                className={cn("rounded-lg border px-3 py-1.5 text-[0.8125rem] transition-colors", sample === k ? "border-fg/40 bg-sunken font-medium text-fg" : "border-line text-fg2 hover:border-line-strong hover:text-fg")}
              >
                {t.samples[k]}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[0.8125rem] font-semibold text-fg">{t.body}</span>
            <button type="button" onClick={() => setEditing((e) => !e)} className="flex items-center gap-1.5 text-[0.8125rem] text-muted transition-colors hover:text-fg">
              {editing ? <Check size={12} /> : <Pencil size={12} />} {editing ? t.done : t.edit}
            </button>
          </div>
          {editing ? (
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setSample("");
              }}
              spellCheck={false}
              aria-label={t.editLabel}
              className="thin-scroll h-56 w-full resize-none rounded-lg border border-line bg-bg p-3 font-mono text-[0.75rem] leading-relaxed text-fg outline-none focus:border-accent/60"
              data-lenis-prevent
            />
          ) : (
            <JsonView value={text} className="h-56 rounded-lg border border-line bg-bg p-3" label={t.body} />
          )}
          {!parsed.ok && <p className="mt-2 font-mono text-[0.6875rem] text-negative">⚠ {t.invalid}: {parsed.error}</p>}
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={run}
              disabled={!parsed.ok || running}
              className="inline-flex items-center gap-2 rounded-lg bg-fg px-4 py-2 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40"
            >
              <Play size={14} /> {running ? t.processing : t.run}
            </button>
            <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm text-fg2 hover:border-fg/40">
              <RotateCcw size={14} /> {t.reset}
            </button>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-3 flex gap-1 border-b border-line" role="tablist">
            {(["request", "accepted", "result"] as const).map((k) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                type="button"
                onClick={() => setTab(k)}
                className={cn("-mb-px border-b-2 px-3 py-2 text-[0.8125rem]", tab === k ? "border-fg font-medium text-fg" : "border-transparent text-muted hover:text-fg")}
              >
                {t.tabs[k]}
              </button>
            ))}
          </div>
          {tab === "request" && (
            <div className="font-mono text-[0.75rem] leading-relaxed">
              <p className="break-all text-accent">{endpoint}</p>
              <p className="mt-2 text-muted">Authorization: Bearer ‹entra-id-token›</p>
              <p className="text-muted">Content-Type: application/json</p>
              <p className="mt-4 text-fg2">
                {parsed.ok ? t.willInsert(parsed.records.length) : t.fix}
              </p>
            </div>
          )}
          {tab === "accepted" && accepted && <JsonView value={accepted.length === 1 ? accepted[0] : { value: accepted }} className="h-64 rounded-lg border border-line bg-bg p-3" label="201 Created" />}
          {tab === "result" && (
            <div className="space-y-3" aria-live="polite">
              {!outcomes && <p className="text-[0.875rem] text-muted">{t.empty}</p>}
              {outcomes?.map((o) => (
                <div key={o.stagingId} className={cn("rounded-lg border p-3", o.errors.length ? "border-caution/40 bg-caution/5" : "border-accent/40 bg-accent/5")}>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.6875rem]">
                    <span className="text-fg">{o.rec.externalId ?? "—"}</span>
                    <span className={o.errors.length ? "text-caution" : "text-accent"}>{t.status}: {o.errors.length ? t.error : t.imported}</span>
                  </div>
                  {o.errors.length ? (
                    <ul className="mt-2 space-y-1 text-[0.8125rem] text-fg2">
                      {o.errors.map((e) => (
                        <li key={e}>⚠ {e}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-[0.8125rem] text-fg2">
                      {t.created(`${o.rec.name}, ${o.rec.city}`)[0]}
                      <span className="font-mono text-accent">{o.customerNo}</span>
                      {t.created(`${o.rec.name}, ${o.rec.city}`)[1]}
                    </p>
                  )}
                </div>
              ))}
              {outcomes && (
                <p className="font-mono text-[0.6875rem] text-muted">
                  {t.summary(outcomes.filter((o) => !o.errors.length).length, outcomes.filter((o) => o.errors.length).length)}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

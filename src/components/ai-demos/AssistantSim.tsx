"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUp, Check, CircleSlash, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { plan, TOOLS, WORDS, type Plan, type Table } from "./assistant-engine";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { WolfMark } from "@/components/brand/WolfMark";
import { useLang, useT } from "@/i18n/client";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type Msg =
  | { role: "user"; text: string; id: number }
  | { role: "agent"; text: string; table?: Table; id: number; approval?: "pending" | "approved" | "rejected"; plan?: Plan; meta?: string };

type Log = { step: Step; detail: string; t: number; tone?: "ok" | "warn" };

const STEPS = ["request", "intent", "tool", "api", "response"] as const;
type Step = (typeof STEPS)[number] | "decision";

const TEXT = {
  en: {
    title: "ERP Assistant", sub: "Business Central · fictional company · approved tools only", badge: "Simulated — not connected to a live ERP",
    hello: "Hello — I’m a simulated Business Central assistant. I can only use five approved tools against a fictional company. Pick a question or ask in your own words.",
    outside: "That’s outside my approved tools, so I won’t guess. I can look up orders by customer, overdue balances, item availability, a summary of open orders, or prepare a draft quote for approval.",
    cancelledReply: "Understood — cancelled. No data was changed.", drafted: (no: string) => `Draft quote SQ-1031 is ready for customer ${no}. It has not been sent. (Simulated — no ERP record exists.)`,
    readOnly: "read-only", byYou: "approved by you", needs: "This would create a record. Your approval is needed.", approve: "Approve draft", cancel: "Cancel", approved: "Approved", cancelled: "Cancelled", working: "Working",
    ask: "Ask the simulated assistant", placeholder: "Ask about orders, customers or stock…", send: "Send",
    happened: "What happened", happenedSub: "The steps the assistant took — not its private reasoning.", paused: "{t.paused}",
    steps: { request: "Read your question", intent: "Worked out what you need", tool: "Chose an approved tool", api: "Asked the ERP", response: "Prepared the answer", decision: "Waited for your decision" } as Record<Step, string>,
    log: { none: "no approved intent matched", entities: "no entities", write: "WRITE → approval required", read: "read-only ✓", rejected: "rejected · no API call · nothing changed", approved: "approved by user · audit entry written", rows: "rows", simulated: "simulated" },
    hood: "Under the hood", inspector: "Inspector", tabs: { tools: "Tools", schema: "Schema", request: "Request", raw: "Response" }, noSchema: "// ask a question to see the tool definition", noRaw: "// no response yet", noRequest: "No request yet.", secrets: "The model never sees credentials — the tool server holds them.",
  },
  sl: {
    title: "Pomočnik za ERP", sub: "Business Central · izmišljeno podjetje · samo odobrena orodja", badge: "Simulacija, ni povezano s pravim ERP‑jem",
    hello: "Pozdravljeni! Sem simuliran pomočnik za Business Central. Uporabljam samo pet odobrenih orodij nad podatki izmišljenega podjetja. Izberite vprašanje ali vprašajte po svoje.",
    outside: "Tega moja odobrena orodja ne pokrivajo, zato ne ugibam. Poiščem lahko naročila stranke, zapadle salde, zalogo artikla, povzetek odprtih naročil ali pripravim osnutek ponudbe za odobritev.",
    cancelledReply: "Razumem, preklicano. Podatki se niso spremenili.", drafted: (no: string) => `Osnutek ponudbe SQ-1031 za stranko ${no} je pripravljen. Stranki ni bil poslan. (Simulacija: v ERP‑ju ni zapisa.)`,
    readOnly: "samo branje", byYou: "odobrili ste", needs: "To bi ustvarilo zapis. Potrebna je vaša odobritev.", approve: "Odobri osnutek", cancel: "Prekliči", approved: "Odobreno", cancelled: "Preklicano", working: "Delam",
    ask: "Vprašajte simuliranega pomočnika", placeholder: "Vprašajte o naročilih, strankah ali zalogi …", send: "Pošlji",
    happened: "Kaj se je zgodilo", happenedSub: "Koraki, ki jih je pomočnik opravil, ne njegovo notranje sklepanje.", paused: "Zaustavljeno: brez vaše odobritve se nič ne zapiše.",
    steps: { request: "Prebral vprašanje", intent: "Ugotovil, kaj potrebujete", tool: "Izbral odobreno orodje", api: "Vprašal ERP", response: "Pripravil odgovor", decision: "Počakal na vašo odločitev" },
    log: { none: "noben odobren namen ne ustreza", entities: "brez podatkov", write: "PISANJE → potrebna odobritev", read: "samo branje ✓", rejected: "zavrnjeno · brez klica API · brez sprememb", approved: "uporabnik je odobril · zapisano v revizijsko sled", rows: "vrstic", simulated: "simulirano" },
    hood: "Pod pokrovom", inspector: "Pregled", tabs: { tools: "Orodja", schema: "Shema", request: "Zahtevek", raw: "Odgovor" }, noSchema: "// postavite vprašanje za prikaz definicije orodja", noRaw: "// še ni odgovora", noRequest: "Zahtevka še ni.", secrets: "Model nikoli ne vidi poverilnic, hrani jih strežnik z orodji.",
  },
  ru: {
    title: "Помощник для ERP", sub: "Business Central · вымышленная компания · только разрешённые инструменты", badge: "Симуляция, не связана с настоящей ERP",
    hello: "Здравствуйте! Я симуляция помощника для Business Central. У меня пять разрешённых инструментов и данные вымышленной компании. Выберите вопрос или спросите своими словами.",
    outside: "Это за пределами моих разрешённых инструментов, поэтому гадать не буду. Могу найти заказы клиента, просроченную оплату, остаток товара, сводку открытых заказов или подготовить черновик предложения.",
    cancelledReply: "Понял, отменено. Данные не изменились.", drafted: (no: string) => `Черновик предложения SQ-1031 для клиента ${no} готов. Клиенту он не отправлен. (Симуляция: записи в ERP нет.)`,
    readOnly: "только чтение", byYou: "вы одобрили", needs: "Это создаст запись. Нужно ваше согласие.", approve: "Одобрить черновик", cancel: "Отменить", approved: "Одобрено", cancelled: "Отменено", working: "Работаю",
    ask: "Спросите помощника", placeholder: "Спросите о заказах, клиентах или остатках…", send: "Отправить",
    happened: "Что произошло", happenedSub: "Шаги, которые сделал помощник, а не его внутренние рассуждения.", paused: "Пауза: без вашего согласия ничего не записывается.",
    steps: { request: "Прочитал вопрос", intent: "Понял, что вам нужно", tool: "Выбрал разрешённый инструмент", api: "Запросил ERP", response: "Подготовил ответ", decision: "Дождался вашего решения" },
    log: { none: "подходящего инструмента нет", entities: "без уточнений", write: "ЗАПИСЬ → нужно согласие", read: "только чтение ✓", rejected: "отклонено · без вызова API · без изменений", approved: "одобрено пользователем · записано в журнал", rows: "строк", simulated: "симуляция" },
    hood: "Что внутри", inspector: "Просмотр", tabs: { tools: "Инструменты", schema: "Схема", request: "Запрос", raw: "Ответ" }, noSchema: "// задайте вопрос, чтобы увидеть описание инструмента", noRaw: "// ответа пока нет", noRequest: "Запроса пока нет.", secrets: "Модель никогда не видит учётных данных, они хранятся на сервере инструментов.",
  },
};

/** Simulated ERP AI assistant: chat, execution log and inspector. */
export function AssistantSim() {
  const t = useT(TEXT);
  const w = useT(WORDS);
  const lang = useLang();
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "agent",
      id: 0,
      text: t.hello,
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(-1);
  const [log, setLog] = useState<Log[]>([]);
  const [current, setCurrent] = useState<Plan | null>(null);
  const [inspect, setInspect] = useState<"schema" | "request" | "raw" | "tools">("tools");
  const uid = useRef(1);
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy]);

  const ask = async (q: string) => {
    if (!q.trim() || busy) return;
    const fast = prefersReducedMotion();
    const wait = (ms: number) => sleep(fast ? 0 : ms);
    setInput("");
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", text: q, id: uid.current++ }]);
    setLog([]);
    let at = 0;
    const push = (l: Omit<Log, "t">, dt: number) => {
      at += dt;
      setLog((x) => [...x, { ...l, t: at }]);
    };

    setStep(0);
    push({ step: "request", detail: `"${q.length > 70 ? q.slice(0, 70) + "…" : q}"` }, 0);
    await wait(500);

    const p = plan(q, lang);
    setStep(1);
    if (!p) {
      push({ step: "intent", detail: `${t.log.none} · confidence < 0.5`, tone: "warn" }, 38);
      await wait(500);
      setMsgs((m) => [
        ...m,
        {
          role: "agent",
          id: uid.current++,
          text: t.outside,
        },
      ]);
      setStep(-1);
      setBusy(false);
      return;
    }
    setCurrent(p);
    push({ step: "intent", detail: `${p.intent} · ${Object.entries(p.entities).map(([k, v]) => `${k}=${v}`).join(" ") || t.log.entities} · conf ${p.confidence.toFixed(2)}` }, 41);
    await wait(600);

    setStep(2);
    setInspect("schema");
    push(
      {
        step: "tool",
        detail: `${p.tool}(${Object.entries(p.args).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(", ")}) · ${p.write ? t.log.write : t.log.read}`,
        tone: p.write ? "warn" : "ok",
      },
      22,
    );
    await wait(650);

    if (p.write) {
      setMsgs((m) => [...m, { role: "agent", id: uid.current++, text: p.summary, approval: "pending", plan: p }]);
      setStep(2);
      setBusy(false);
      return;
    }

    setStep(3);
    setInspect("request");
    push({ step: "api", detail: `${p.http.split("?")[0]} → 200 OK · ${p.latency} ms (${t.log.simulated})`, tone: "ok" }, p.latency);
    await wait(700);

    setStep(4);
    setInspect("raw");
    push({ step: "response", detail: `${t.log.rows}: ${p.table?.rows.length ?? 0}`, tone: "ok" }, 64);
    await wait(300);
    setMsgs((m) => [...m, { role: "agent", id: uid.current++, text: p.summary, table: p.table, meta: `${w.tools[p.tool as keyof typeof w.tools].title} · ${t.readOnly} · ${p.latency} ms` }]);
    setBusy(false);
  };

  const decide = async (id: number, approve: boolean) => {
    const msg = msgs.find((m) => m.id === id);
    if (!msg || msg.role !== "agent" || !msg.plan) return;
    setMsgs((m) => m.map((x) => (x.id === id ? { ...x, approval: approve ? "approved" : "rejected" } : x)) as Msg[]);
    if (!approve) {
      setLog((l) => [...l, { step: "decision", detail: t.log.rejected, t: (l.at(-1)?.t ?? 0) + 1, tone: "warn" }]);
      setMsgs((m) => [...m, { role: "agent", id: uid.current++, text: t.cancelledReply }]);
      setStep(-1);
      return;
    }
    setBusy(true);
    setLog((l) => [...l, { step: "decision", detail: t.log.approved, t: (l.at(-1)?.t ?? 0) + 1, tone: "ok" }]);
    setStep(3);
    setInspect("request");
    await sleep(prefersReducedMotion() ? 0 : 650);
    setLog((l) => [...l, { step: "api", detail: `${msg.plan!.http} → 201 Created (${t.log.simulated})`, t: (l.at(-1)?.t ?? 0) + 188, tone: "ok" }]);
    setStep(4);
    setMsgs((m) => [
      ...m,
      {
        role: "agent",
        id: uid.current++,
        text: t.drafted(String(msg.plan!.args.customer_number)),
        table: { columns: w.columns.quote, rows: [["SQ-1031", String(msg.plan!.args.customer_number), w.status.Draft, 0]] },
        meta: `${w.tools.draft_sales_quote.title} · ${t.byYou}`,
      },
    ]);
    setBusy(false);
  };

  // Plain-language timeline built from the execution log.
  const timeline = [...STEPS, ...(log.some((l) => l.step === "decision") ? (["decision"] as const) : [])].map((name, i) => {
    const entry = [...log].reverse().find((l) => l.step === name);
    const state: "done" | "active" | "warn" | "idle" = entry ? (entry.tone === "warn" ? "warn" : "done") : busy && i === step + 1 ? "active" : "idle";
    return { name, entry, state };
  });
  const waitingApproval = msgs.some((m) => m.role === "agent" && m.approval === "pending");

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-3.5">
        <span className="flex size-9 items-center justify-center rounded-full bg-fg text-bg">
          <WolfMark size={16} />
        </span>
        <div className="min-w-0">
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.title}</p>
          <p className="text-[0.8125rem] text-muted">{t.sub}</p>
        </div>
        <span className="ml-auto">
          <SimulatedBadge>{t.badge}</SimulatedBadge>
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {/* Conversation */}
        <div className="flex h-[36rem] flex-col border-b border-line lg:border-b-0 lg:border-r">
          <div ref={scroller} className="thin-scroll flex-1 space-y-5 overflow-y-auto px-5 py-6" data-lenis-prevent aria-live="polite">
            {msgs.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className={cn("flex gap-3", m.role === "user" && "justify-end")}>
                {m.role === "agent" && (
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-sunken">
                    <WolfMark size={12} />
                  </span>
                )}
                <div className={cn("max-w-[85%] text-[0.9375rem] leading-relaxed", m.role === "user" ? "rounded-2xl rounded-br-md bg-fg px-4 py-2.5 text-bg" : "min-w-0 text-fg")}>
                  {m.role === "agent" && m.meta && (
                    <p className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-line bg-sunken/70 px-2.5 py-1 text-[0.75rem] text-fg2">
                      <ShieldCheck size={13} className="text-positive" /> {m.meta}
                    </p>
                  )}
                  <p className={m.role === "agent" ? "rounded-2xl rounded-tl-md bg-sunken px-4 py-2.5" : undefined}>{m.text}</p>
                  {m.role === "agent" && m.table && <MiniTable t={m.table} />}
                  {m.role === "agent" && m.approval === "pending" && (
                    <div className="mt-2.5 rounded-xl border border-caution/40 bg-caution-soft p-3.5">
                      <p className="flex items-center gap-2 text-[0.8125rem] font-medium text-caution">
                        <ShieldAlert size={15} /> {t.needs}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => decide(m.id, true)} className="rounded-full bg-fg px-3.5 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85">
                          {t.approve}
                        </button>
                        <button type="button" onClick={() => decide(m.id, false)} className="rounded-full border border-line-strong px-3.5 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-fg/40 hover:text-fg">
                          {t.cancel}
                        </button>
                      </div>
                    </div>
                  )}
                  {m.role === "agent" && (m.approval === "approved" || m.approval === "rejected") && (
                    <p className={cn("mt-2 inline-flex items-center gap-1.5 text-[0.75rem] font-medium", m.approval === "approved" ? "text-positive" : "text-muted")}>
                      {m.approval === "approved" ? <Check size={13} /> : <CircleSlash size={13} />} {m.approval === "approved" ? t.approved : t.cancelled}
                    </p>
                  )}
                </div>
              </motion.div>
            ))}
            {busy && (
              <div className="flex items-center gap-3">
                <span className="flex size-7 items-center justify-center rounded-full border border-line bg-sunken">
                  <WolfMark size={12} />
                </span>
                <span className="inline-flex items-center gap-1 rounded-2xl rounded-tl-md bg-sunken px-4 py-3" aria-label={t.working}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              </div>
            )}
          </div>
          <div className="border-t border-line p-4">
            <div className="thin-scroll mb-3 flex gap-2 overflow-x-auto pb-1" data-lenis-prevent>
              {w.suggested.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={busy}
                  onClick={() => ask(q)}
                  className="shrink-0 rounded-xl border border-line bg-bg px-3 py-2 text-left text-[0.8125rem] text-fg2 transition-colors hover:border-line-strong hover:text-fg disabled:opacity-40"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="flex items-center gap-2 rounded-2xl border border-line-strong bg-bg py-1.5 pl-4 pr-1.5 transition-[border-color,box-shadow] focus-within:border-fg/40 focus-within:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_12%,transparent)]"
            >
              <label htmlFor="ask-erp" className="sr-only">
                {t.ask}
              </label>
              <input
                id="ask-erp"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.placeholder}
                className="h-9 flex-1 bg-transparent text-[0.9375rem] outline-none placeholder:text-subtle"
                autoComplete="off"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label={t.send} className="flex size-9 items-center justify-center rounded-xl bg-fg text-bg transition-opacity disabled:opacity-25">
                <ArrowUp size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* What happened + under the hood */}
        <div className="flex h-[36rem] flex-col bg-sunken/40">
          <div className="border-b border-line p-5">
            <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.happened}</p>
            <p className="mb-4 text-[0.8125rem] text-muted">{t.happenedSub}</p>
            <ol className="space-y-0" role="log">
              {timeline.map((row, i) => (
                <li key={row.name} className="relative grid grid-cols-[1.5rem_1fr] gap-3 pb-3.5 last:pb-0">
                  {i < timeline.length - 1 && <span aria-hidden className={cn("absolute left-[0.6875rem] top-6 h-[calc(100%-1.25rem)] w-px", row.state === "done" ? "bg-fg/30" : "bg-line")} />}
                  <span
                    className={cn(
                      "relative z-[1] mt-0.5 flex size-[1.375rem] items-center justify-center rounded-full border text-[0.625rem]",
                      row.state === "done" && "border-fg bg-fg text-bg",
                      row.state === "warn" && "border-caution bg-caution-soft text-caution",
                      row.state === "active" && "border-fg/40 bg-elevated text-fg",
                      row.state === "idle" && "border-line bg-elevated text-subtle",
                    )}
                  >
                    {row.state === "done" ? <Check size={12} strokeWidth={2.5} /> : row.state === "active" ? <Loader2 size={12} className="animate-spin" /> : row.state === "warn" ? "!" : i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className={cn("text-[0.875rem] font-medium", row.state === "idle" ? "text-muted" : "text-fg")}>
                      {t.steps[row.name]}
                      {row.entry && <span className="ml-2 text-[0.75rem] font-normal tabular-nums text-subtle">+{row.entry.t} ms</span>}
                    </p>
                    {row.entry && <p className="mt-0.5 truncate font-mono text-[0.6875rem] text-muted" title={row.entry.detail}>{row.entry.detail}</p>}
                  </div>
                </li>
              ))}
            </ol>
            {waitingApproval && <p className="mt-3 text-[0.8125rem] text-caution">{t.paused}</p>}
          </div>
          <div className="flex min-h-0 flex-1 flex-col p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[0.8125rem] font-medium text-fg2">{t.hood}</p>
              <div className="inline-flex rounded-lg border border-line bg-sunken p-0.5" role="tablist" aria-label={t.inspector}>
                {(["tools", "schema", "request", "raw"] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={inspect === k}
                    onClick={() => setInspect(k)}
                    className={cn("rounded-md px-2.5 py-1 text-[0.75rem] font-medium transition-colors", inspect === k ? "bg-elevated text-fg shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-fg")}
                  >
                    {t.tabs[k]}
                  </button>
                ))}
              </div>
            </div>
            <div className="min-h-0 flex-1">
              {inspect === "tools" && (
                <ul className="thin-scroll h-full space-y-1.5 overflow-y-auto" data-lenis-prevent>
                  {TOOLS.map(({ name }) => (
                    <li key={name} className="flex items-start gap-3 rounded-xl border border-line bg-elevated p-3">
                      {name === "draft_sales_quote" ? <ShieldAlert size={15} className="mt-0.5 shrink-0 text-caution" /> : <ShieldCheck size={15} className="mt-0.5 shrink-0 text-positive" />}
                      <span>
                        <span className="block text-[0.8125rem] font-medium text-fg">{w.tools[name].title}</span>
                        <span className="text-[0.75rem] leading-snug text-muted">{w.tools[name].text}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {inspect === "schema" && <JsonView value={current?.schema ?? t.noSchema} className="h-full rounded-xl border border-line bg-elevated p-3" />}
              {inspect === "request" && (
                <div className="h-full rounded-xl border border-line bg-elevated p-3.5 text-[0.75rem] leading-relaxed">
                  {current ? (
                    <>
                      <p className="break-all font-mono text-fg">{current.http}</p>
                      <p className="mt-2 font-mono text-muted">Authorization: Bearer ‹read-only service token›</p>
                      <p className="font-mono text-muted">Accept: application/json</p>
                      <p className="mt-3 text-fg2">{t.secrets}</p>
                    </>
                  ) : (
                    <p className="text-muted">{t.noRequest}</p>
                  )}
                </div>
              )}
              {inspect === "raw" && <JsonView value={current?.raw ?? t.noRaw} className="h-full rounded-xl border border-line bg-elevated p-3" />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniTable({ t }: { t: Table }) {
  return (
    <div className="thin-scroll mt-2 overflow-x-auto rounded-xl border border-line bg-elevated" data-lenis-prevent>
      <table className="w-full text-left text-[0.8125rem]">
        <thead>
          <tr className="border-b border-line bg-sunken/60">
            {t.columns.map((c) => (
              <th key={c} className="whitespace-nowrap px-3 py-2 text-[0.75rem] font-medium text-muted">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {t.rows.map((r, i) => (
            <tr key={i} className="border-b border-line last:border-0">
              {r.map((c, j) => (
                <td key={j} className={cn("whitespace-nowrap px-3 py-2 tabular-nums", j === 0 ? "font-medium text-fg" : "text-fg2")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, Check, CircleSlash, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { plan, SUGGESTED, TOOLS, type Plan, type Table } from "./assistant-engine";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { WolfMark } from "@/components/brand/WolfMark";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type Msg =
  | { role: "user"; text: string; id: number }
  | { role: "agent"; text: string; table?: Table; id: number; approval?: "pending" | "approved" | "rejected"; plan?: Plan; meta?: string };

type Log = { step: string; detail: string; t: number; tone?: "ok" | "warn" };

const STEPS = ["REQUEST", "INTENT DETECTION", "TOOL SELECTION", "API CALL", "STRUCTURED RESPONSE"];
const FRIENDLY: Record<string, string> = {
  REQUEST: "Read your question",
  "INTENT DETECTION": "Worked out what you need",
  "TOOL SELECTION": "Chose an approved tool",
  "API CALL": "Asked the ERP",
  "STRUCTURED RESPONSE": "Prepared the answer",
  "HUMAN DECISION": "Waited for your decision",
};
const toolName = (t: string) => t.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

/** Simulated ERP AI assistant: chat, execution log and inspector. */
export function AssistantSim({ variant = "case" }: { variant?: "case" | "lab" }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "agent",
      id: 0,
      text: "Hello — I'm a simulated Business Central assistant. I can only use five approved tools against a fictional company. Pick a prompt or ask in your own words.",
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
    let t = 0;
    const push = (l: Omit<Log, "t">, dt: number) => {
      t += dt;
      setLog((x) => [...x, { ...l, t }]);
    };

    setStep(0);
    push({ step: "REQUEST", detail: `"${q.length > 70 ? q.slice(0, 70) + "…" : q}"` }, 0);
    await wait(500);

    const p = plan(q);
    setStep(1);
    if (!p) {
      push({ step: "INTENT DETECTION", detail: "no approved intent matched · confidence < 0.5", tone: "warn" }, 38);
      await wait(500);
      setMsgs((m) => [
        ...m,
        {
          role: "agent",
          id: uid.current++,
          text: "That's outside my approved tools, so I won't guess. I can look up sales orders by customer, overdue balances, item availability, an open-order summary, or prepare a draft quote for approval.",
        },
      ]);
      setStep(-1);
      setBusy(false);
      return;
    }
    setCurrent(p);
    push({ step: "INTENT DETECTION", detail: `${p.intent} · ${Object.entries(p.entities).map(([k, v]) => `${k}=${v}`).join(" ") || "no entities"} · conf ${p.confidence.toFixed(2)}` }, 41);
    await wait(600);

    setStep(2);
    setInspect("schema");
    push(
      {
        step: "TOOL SELECTION",
        detail: `${p.tool}(${Object.entries(p.args).map(([k, v]) => `${k}=${JSON.stringify(v)}`).join(", ")}) · policy: ${p.write ? "WRITE → approval required" : "read-only ✓"}`,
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
    push({ step: "API CALL", detail: `${p.http.split("?")[0]} → 200 OK · ${p.latency} ms (simulated)`, tone: "ok" }, p.latency);
    await wait(700);

    setStep(4);
    setInspect("raw");
    push({ step: "STRUCTURED RESPONSE", detail: `${p.table?.rows.length ?? 0} row(s) → summary + table`, tone: "ok" }, 64);
    await wait(300);
    setMsgs((m) => [...m, { role: "agent", id: uid.current++, text: p.summary, table: p.table, meta: `${toolName(p.tool)} · read-only · ${p.latency} ms` }]);
    setBusy(false);
  };

  const decide = async (id: number, approve: boolean) => {
    const msg = msgs.find((m) => m.id === id);
    if (!msg || msg.role !== "agent" || !msg.plan) return;
    setMsgs((m) => m.map((x) => (x.id === id ? { ...x, approval: approve ? "approved" : "rejected" } : x)) as Msg[]);
    if (!approve) {
      setLog((l) => [...l, { step: "HUMAN DECISION", detail: "rejected · no API call made · nothing changed", t: (l.at(-1)?.t ?? 0) + 1, tone: "warn" }]);
      setMsgs((m) => [...m, { role: "agent", id: uid.current++, text: "Understood — cancelled. No data was changed." }]);
      setStep(-1);
      return;
    }
    setBusy(true);
    setLog((l) => [...l, { step: "HUMAN DECISION", detail: "approved by user · audit entry written", t: (l.at(-1)?.t ?? 0) + 1, tone: "ok" }]);
    setStep(3);
    setInspect("request");
    await sleep(prefersReducedMotion() ? 0 : 650);
    setLog((l) => [...l, { step: "API CALL", detail: `${msg.plan!.http} → 201 Created (simulated)`, t: (l.at(-1)?.t ?? 0) + 188, tone: "ok" }]);
    setStep(4);
    setMsgs((m) => [
      ...m,
      {
        role: "agent",
        id: uid.current++,
        text: `Draft quote SQ-1031 prepared for customer ${msg.plan!.args.customer_number} with status Draft. It has not been sent to the customer. (Simulated — no ERP record exists.)`,
        table: { columns: ["Quote", "Customer", "Status", "Lines"], rows: [["SQ-1031", String(msg.plan!.args.customer_number), "Draft", 0]] },
        meta: `${toolName(msg.plan!.tool)} · approved by you`,
      },
    ]);
    setBusy(false);
  };

  // Plain-language timeline built from the execution log.
  const timeline = [...STEPS, ...(log.some((l) => l.step === "HUMAN DECISION") ? ["HUMAN DECISION"] : [])].map((name, i) => {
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
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{variant === "lab" ? "Agent Playground" : "ERP Assistant"}</p>
          <p className="text-[0.8125rem] text-muted">Business Central · fictional company · approved tools only</p>
        </div>
        <span className="ml-auto">
          <SimulatedBadge>Simulated — not connected to a live ERP</SimulatedBadge>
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
                        <ShieldAlert size={15} /> This would create a record. Your approval is needed.
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button type="button" onClick={() => decide(m.id, true)} className="rounded-full bg-fg px-3.5 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85">
                          Approve draft
                        </button>
                        <button type="button" onClick={() => decide(m.id, false)} className="rounded-full border border-line-strong px-3.5 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-fg/40 hover:text-fg">
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                  {m.role === "agent" && (m.approval === "approved" || m.approval === "rejected") && (
                    <p className={cn("mt-2 inline-flex items-center gap-1.5 text-[0.75rem] font-medium", m.approval === "approved" ? "text-positive" : "text-muted")}>
                      {m.approval === "approved" ? <Check size={13} /> : <CircleSlash size={13} />} {m.approval === "approved" ? "Approved" : "Cancelled"}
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
                <span className="inline-flex items-center gap-1 rounded-2xl rounded-tl-md bg-sunken px-4 py-3" aria-label="Working">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </span>
              </div>
            )}
          </div>
          <div className="border-t border-line p-4">
            <div className="thin-scroll mb-3 flex gap-2 overflow-x-auto pb-1" data-lenis-prevent>
              {SUGGESTED.map((q) => (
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
              <label htmlFor={`ask-${variant}`} className="sr-only">
                Ask the simulated assistant
              </label>
              <input
                id={`ask-${variant}`}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about orders, customers or stock…"
                className="h-9 flex-1 bg-transparent text-[0.9375rem] outline-none placeholder:text-subtle"
                autoComplete="off"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="flex size-9 items-center justify-center rounded-xl bg-fg text-bg transition-opacity disabled:opacity-25">
                <ArrowUp size={16} />
              </button>
            </form>
          </div>
        </div>

        {/* What happened + under the hood */}
        <div className="flex h-[36rem] flex-col bg-sunken/40">
          <div className="border-b border-line p-5">
            <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">What happened</p>
            <p className="mb-4 text-[0.8125rem] text-muted">The steps the assistant took — not its private reasoning.</p>
            <ol className="space-y-0" role="log">
              {timeline.map((t, i) => (
                <li key={t.name} className="relative grid grid-cols-[1.5rem_1fr] gap-3 pb-3.5 last:pb-0">
                  {i < timeline.length - 1 && <span aria-hidden className={cn("absolute left-[0.6875rem] top-6 h-[calc(100%-1.25rem)] w-px", t.state === "done" ? "bg-fg/30" : "bg-line")} />}
                  <span
                    className={cn(
                      "relative z-[1] mt-0.5 flex size-[1.375rem] items-center justify-center rounded-full border text-[0.625rem]",
                      t.state === "done" && "border-fg bg-fg text-bg",
                      t.state === "warn" && "border-caution bg-caution-soft text-caution",
                      t.state === "active" && "border-fg/40 bg-elevated text-fg",
                      t.state === "idle" && "border-line bg-elevated text-subtle",
                    )}
                  >
                    {t.state === "done" ? <Check size={12} strokeWidth={2.5} /> : t.state === "active" ? <Loader2 size={12} className="animate-spin" /> : t.state === "warn" ? "!" : i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className={cn("text-[0.875rem] font-medium", t.state === "idle" ? "text-muted" : "text-fg")}>
                      {FRIENDLY[t.name]}
                      {t.entry && <span className="ml-2 text-[0.75rem] font-normal tabular-nums text-subtle">+{t.entry.t} ms</span>}
                    </p>
                    {t.entry && <p className="mt-0.5 truncate font-mono text-[0.6875rem] text-muted" title={t.entry.detail}>{t.entry.detail}</p>}
                  </div>
                </li>
              ))}
            </ol>
            {waitingApproval && <p className="mt-3 text-[0.8125rem] text-caution">Paused — nothing is written until you approve.</p>}
          </div>
          <div className="flex min-h-0 flex-1 flex-col p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-[0.8125rem] font-medium text-fg2">Under the hood</p>
              <div className="inline-flex rounded-lg border border-line bg-sunken p-0.5" role="tablist" aria-label="Inspector">
                {(
                  [
                    ["tools", "Tools"],
                    ["schema", "Schema"],
                    ["request", "Request"],
                    ["raw", "Response"],
                  ] as const
                ).map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={inspect === k}
                    onClick={() => setInspect(k)}
                    className={cn("rounded-md px-2.5 py-1 text-[0.75rem] font-medium transition-colors", inspect === k ? "bg-elevated text-fg shadow-[0_0_0_1px_var(--line)]" : "text-muted hover:text-fg")}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
            <div className="min-h-0 flex-1">
              {inspect === "tools" && (
                <ul className="thin-scroll h-full space-y-1.5 overflow-y-auto" data-lenis-prevent>
                  {TOOLS.map((t) => (
                    <li key={t.name} className="flex items-start gap-3 rounded-xl border border-line bg-elevated p-3">
                      {t.name === "draft_sales_quote" ? <ShieldAlert size={15} className="mt-0.5 shrink-0 text-caution" /> : <ShieldCheck size={15} className="mt-0.5 shrink-0 text-positive" />}
                      <span>
                        <span className="block text-[0.8125rem] font-medium text-fg">{toolName(t.name)}</span>
                        <span className="text-[0.75rem] leading-snug text-muted">{t.description}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {inspect === "schema" && <JsonView value={current?.schema ?? "// ask a question to see the tool definition"} className="h-full rounded-xl border border-line bg-elevated p-3" />}
              {inspect === "request" && (
                <div className="h-full rounded-xl border border-line bg-elevated p-3.5 text-[0.75rem] leading-relaxed">
                  {current ? (
                    <>
                      <p className="break-all font-mono text-fg">{current.http}</p>
                      <p className="mt-2 font-mono text-muted">Authorization: Bearer ‹read-only service token›</p>
                      <p className="font-mono text-muted">Accept: application/json</p>
                      <p className="mt-3 text-fg2">The model never sees credentials — the tool server holds them.</p>
                    </>
                  ) : (
                    <p className="text-muted">No request yet.</p>
                  )}
                </div>
              )}
              {inspect === "raw" && <JsonView value={current?.raw ?? "// no response yet"} className="h-full rounded-xl border border-line bg-elevated p-3" />}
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

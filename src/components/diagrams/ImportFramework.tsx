"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, RotateCcw, Pencil, Check } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { EXISTING_EXTERNAL_IDS, validateImportRecord, type ImportRecord } from "@/lib/importValidation";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type Node = { name: string; detail: string };

const SAMPLES: Record<string, { label: string; payload: ImportRecord[] }> = {
  valid: { label: "Valid record", payload: [{ externalId: "CUST-001", name: "Example Enterprise", vatRegistrationNo: "SI12345678", city: "Maribor" }] },
  missing: { label: "Missing name", payload: [{ externalId: "CUST-002", name: "", vatRegistrationNo: "SI87654321", city: "Celje" }] },
  vat: { label: "Invalid VAT", payload: [{ externalId: "CUST-003", name: "Drava Tech d.o.o.", vatRegistrationNo: "SI1234", city: "Ptuj" }] },
  duplicate: { label: "Duplicate", payload: [{ externalId: "CUST-042", name: "Example Enterprise", vatRegistrationNo: "SI12345678", city: "Maribor" }] },
  batch: {
    label: "Batch × 4",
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
    const results: Outcome[] = parsed.records.map((rec, i) => ({ rec, errors: validateImportRecord(rec, EXISTING_EXTERNAL_IDS), stagingId: guid(i) }));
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
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">Customer import</p>
          <p className="text-[0.8125rem] text-muted">Send a record through the staged import · Business Central (demo)</p>
        </div>
        <SimulatedBadge>Simulated run — fictional data, no live ERP</SimulatedBadge>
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
                      current && "scale-110 shadow-[0_0_0_6px_color-mix(in oklab, var(--accent) 12%, transparent)]",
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
          <div className="mb-3 flex flex-wrap gap-1.5" role="group" aria-label="Sample payloads">
            {Object.entries(SAMPLES).map(([k, s]) => (
              <button
                key={k}
                type="button"
                onClick={() => choose(k)}
                aria-pressed={sample === k}
                className={cn("rounded-lg border px-3 py-1.5 text-[0.8125rem] transition-colors", sample === k ? "border-fg/40 bg-sunken font-medium text-fg" : "border-line text-fg2 hover:border-line-strong hover:text-fg")}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-[0.8125rem] font-semibold text-fg">Request body · JSON</span>
            <button type="button" onClick={() => setEditing((e) => !e)} className="flex items-center gap-1.5 text-[0.8125rem] text-muted transition-colors hover:text-fg">
              {editing ? <Check size={12} /> : <Pencil size={12} />} {editing ? "Done" : "Edit payload"}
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
              aria-label="Edit JSON payload"
              className="thin-scroll h-56 w-full resize-none rounded-lg border border-line bg-bg p-3 font-mono text-[0.75rem] leading-relaxed text-fg outline-none focus:border-accent/60"
              data-lenis-prevent
            />
          ) : (
            <JsonView value={text} className="h-56 rounded-lg border border-line bg-bg p-3" label="Request payload" />
          )}
          {!parsed.ok && <p className="mt-2 font-mono text-[0.6875rem] text-negative">⚠ Invalid JSON: {parsed.error}</p>}
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={run}
              disabled={!parsed.ok || running}
              className="inline-flex items-center gap-2 rounded-lg bg-fg px-4 py-2 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85 transition-opacity disabled:opacity-40"
            >
              <Play size={14} /> {running ? "Processing…" : "Run import"}
            </button>
            <button type="button" onClick={reset} className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2 text-sm text-fg2 hover:border-fg/40">
              <RotateCcw size={14} /> Reset
            </button>
          </div>
        </div>

        <div className="p-5">
          <div className="mb-3 flex gap-1 border-b border-line" role="tablist">
            {(
              [
                ["request", "HTTP request"],
                ["accepted", "201 Created"],
                ["result", "Processing result"],
              ] as const
            ).map(([k, l]) => (
              <button
                key={k}
                role="tab"
                aria-selected={tab === k}
                type="button"
                onClick={() => setTab(k)}
                className={cn("-mb-px border-b-2 px-3 py-2 text-[0.8125rem]", tab === k ? "border-fg font-medium text-fg" : "border-transparent text-muted hover:text-fg")}
              >
                {l}
              </button>
            ))}
          </div>
          {tab === "request" && (
            <div className="font-mono text-[0.75rem] leading-relaxed">
              <p className="break-all text-accent">{endpoint}</p>
              <p className="mt-2 text-muted">Authorization: Bearer ‹entra-id-token›</p>
              <p className="text-muted">Content-Type: application/json</p>
              <p className="mt-4 text-fg2">
                {parsed.ok ? `${parsed.records.length} record(s) will be inserted into the staging table — one POST per record, or a $batch request.` : "Fix the JSON to continue."}
              </p>
            </div>
          )}
          {tab === "accepted" && accepted && <JsonView value={accepted.length === 1 ? accepted[0] : { value: accepted }} className="h-64 rounded-lg border border-line bg-bg p-3" label="Accepted response" />}
          {tab === "result" && (
            <div className="space-y-3" aria-live="polite">
              {!outcomes && <p className="text-[0.875rem] text-muted">Run the import to see what the Job Queue would do with each record.</p>}
              {outcomes?.map((o) => (
                <div key={o.stagingId} className={cn("rounded-lg border p-3", o.errors.length ? "border-caution/40 bg-caution/5" : "border-accent/40 bg-accent/5")}>
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[0.6875rem]">
                    <span className="text-fg">{o.rec.externalId ?? "—"}</span>
                    <span className={o.errors.length ? "text-caution" : "text-accent"}>STATUS: {o.errors.length ? "Error" : "Imported"}</span>
                  </div>
                  {o.errors.length ? (
                    <ul className="mt-2 space-y-1 text-[0.8125rem] text-fg2">
                      {o.errors.map((e) => (
                        <li key={e}>⚠ {e}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-[0.8125rem] text-fg2">
                      Customer <span className="font-mono text-accent">{o.customerNo}</span> created — {o.rec.name}, {o.rec.city}. Validate() triggers ran; number series assigned.
                    </p>
                  )}
                </div>
              ))}
              {outcomes && (
                <p className="font-mono text-[0.6875rem] text-muted">
                  {outcomes.filter((o) => !o.errors.length).length} imported · {outcomes.filter((o) => o.errors.length).length} kept in staging with errors — correct and re-queue without re-sending.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

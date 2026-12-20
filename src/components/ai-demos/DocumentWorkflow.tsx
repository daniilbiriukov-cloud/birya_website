"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, FileText, Mail, Receipt, RotateCcw, ShieldAlert, X } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type Field = { key: string; label: string; value: string; conf: number };
type Rule = { label: string; pass: boolean; note?: string };
type Doc = {
  id: string;
  title: string;
  icon: typeof FileText;
  type: string;
  source: string;
  preview: string[];
  fields: Field[];
  rules: Rule[];
  risk: string[];
  route: "approval" | "review" | "mandatory";
  why: string;
};

const DOCS: Doc[] = [
  {
    id: "invoice",
    title: "Supplier invoice",
    icon: FileText,
    type: "supplier_invoice",
    source: "ap-inbox@arden.example · PDF, 1 page",
    preview: ["VELTA METALS d.d.", "INVOICE INV-2026-0417", "Date: 12 Dec 2026 · Due: 11 Jan 2027", "PO reference: PO-20918", "Steel brackets SB-40 × 400 … €4,032.79", "VAT 22% … €887.21", "TOTAL DUE … €4,920.00"],
    fields: [
      { key: "vendor", label: "Vendor", value: "Velta Metals d.d.", conf: 0.99 },
      { key: "invoiceNo", label: "Invoice no.", value: "INV-2026-0417", conf: 0.98 },
      { key: "invoiceDate", label: "Invoice date", value: "2026-12-12", conf: 0.97 },
      { key: "poNumber", label: "PO number", value: "PO-20918", conf: 0.96 },
      { key: "net", label: "Net amount", value: "4032.79", conf: 0.97 },
      { key: "vat", label: "VAT", value: "887.21", conf: 0.95 },
      { key: "total", label: "Total", value: "4920.00", conf: 0.98 },
    ],
    rules: [
      { label: "Vendor exists in ERP", pass: true },
      { label: "PO-20918 open and matches vendor", pass: true },
      { label: "Net + VAT = Total", pass: true },
      { label: "Not a duplicate invoice number", pass: true },
      { label: "Bank details unchanged", pass: true },
    ],
    risk: [],
    route: "approval",
    why: "All fields ≥ 0.92 and all rules passed. Amount exceeds the €2,500 policy threshold, so the budget owner approves.",
  },
  {
    id: "expense",
    title: "Expense receipt",
    icon: Receipt,
    type: "expense_receipt",
    source: "mobile upload · photo, low light",
    preview: ["KAVARNA CENTRAL", "Maribor", "2× lunch menu", "1× mineral water", "TOTAL  4?.80 EUR", "(date unreadable)"],
    fields: [
      { key: "merchant", label: "Merchant", value: "Kavarna Central", conf: 0.93 },
      { key: "total", label: "Total", value: "48.80", conf: 0.58 },
      { key: "date", label: "Receipt date", value: "", conf: 0.21 },
      { key: "currency", label: "Currency", value: "EUR", conf: 0.99 },
    ],
    rules: [
      { label: "Receipt date present", pass: false, note: "missing" },
      { label: "Amount within daily limit", pass: true },
      { label: "Merchant category allowed", pass: true },
    ],
    risk: [],
    route: "review",
    why: "Total has confidence 0.58 and the date is missing. The workflow asks a person instead of guessing.",
  },
  {
    id: "email",
    title: "Bank-detail change email",
    icon: Mail,
    type: "vendor_bank_change",
    source: "accounts@kronberg-hydraulics.example · email",
    preview: ["From: accounts@kronberg-hydraulics.example", "Subject: Updated bank details — urgent", "Please use our new account for all", "future payments, effective immediately:", "IBAN DE44 5001 0517 5407 3249 31", "Kind regards, Accounts team"],
    fields: [
      { key: "vendor", label: "Vendor", value: "Kronberg Hydraulics GmbH", conf: 0.94 },
      { key: "iban", label: "New IBAN", value: "DE44 5001 0517 5407 3249 31", conf: 0.97 },
      { key: "effective", label: "Effective", value: "immediately", conf: 0.9 },
    ],
    rules: [
      { label: "Vendor exists in ERP", pass: true },
      { label: "IBAN checksum valid", pass: true },
      { label: "Matches vendor master bank account", pass: false, note: "differs" },
      { label: "Sender domain verified", pass: false, note: "lookalike risk" },
    ],
    risk: ["bank_account_change", "urgency_language"],
    route: "mandatory",
    why: "Bank-detail changes are high-risk by policy. Regardless of model confidence, a person must verify by calling the vendor on a known number.",
  },
];

const STAGES = ["Received", "Classified", "AI extraction", "Validation", "Confidence & risk", "Human approval", "Structured output"];

export function DocumentWorkflow() {
  const [docId, setDocId] = useState(DOCS[0].id);
  const doc = DOCS.find((d) => d.id === docId)!;
  const [stage, setStage] = useState(-1);
  const [fields, setFields] = useState<Field[]>(doc.fields);
  const [decision, setDecision] = useState<null | "approved" | "rejected">(null);
  const [running, setRunning] = useState(false);
  const run_ = useRef(0);

  const select = (id: string) => {
    run_.current++;
    setDocId(id);
    setFields(DOCS.find((d) => d.id === id)!.fields);
    setStage(-1);
    setDecision(null);
    setRunning(false);
  };

  const run = async () => {
    const id = ++run_.current;
    setRunning(true);
    setDecision(null);
    setFields(doc.fields);
    for (let s = 0; s <= 5; s++) {
      if (run_.current !== id) return;
      setStage(s);
      await sleep(prefersReducedMotion() ? 0 : s === 2 ? 1100 : 650);
    }
    setRunning(false);
  };

  const decide = async (d: "approved" | "rejected") => {
    setDecision(d);
    await sleep(prefersReducedMotion() ? 0 : 400);
    setStage(6);
  };

  const weakest = Math.min(...fields.map((f) => f.conf));
  const failed = doc.rules.filter((r) => !r.pass);
  const needsCorrection = doc.route === "review" && fields.some((f) => f.conf < 0.6 && f.conf !== 1);

  const output = useMemo(
    () => ({
      documentType: doc.type,
      status: decision === "rejected" ? "rejected" : doc.route === "mandatory" ? "approved_after_verification" : "approved",
      fields: Object.fromEntries(fields.map((f) => [f.key, f.value || null])),
      routing: { decision: doc.route, minFieldConfidence: Number(weakest.toFixed(2)), failedRules: failed.map((r) => r.label), riskFlags: doc.risk },
      audit: [
        { step: "ai_extraction", model: "llm (simulated)", at: "2026-12-18T10:42:03Z" },
        ...fields.filter((f) => f.conf === 1).map((f) => ({ step: "human_correction", field: f.key })),
        { step: "human_decision", decision, by: "reviewer@arden.example" },
      ],
    }),
    [doc, fields, decision, weakest, failed],
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">Document processing</p>
          <p className="text-[0.8125rem] text-muted">Pick a document and follow it from inbox to ERP</p>
        </div>
        <SimulatedBadge>Simulated processing — sample documents</SimulatedBadge>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
        {DOCS.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={docId === d.id}
            onClick={() => select(d.id)}
            className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[0.75rem] transition-colors", docId === d.id ? "border-accent/60 text-accent" : "border-line text-fg2 hover:text-fg")}
          >
            <d.icon size={13} /> {d.title}
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={run} disabled={running} className="rounded-lg bg-fg px-4 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40">
            {stage >= 0 ? "Re-run" : "Process document"}
          </button>
          <button type="button" onClick={() => select(docId)} aria-label="Reset" className="rounded-full border border-line-strong px-2.5 text-fg2">
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Stage rail */}
      <ol className="grid grid-cols-7 border-b border-line">
        {STAGES.map((s, i) => (
          <li key={s} className={cn("relative px-1 py-3 text-center text-[0.6875rem] font-medium leading-tight sm:text-[0.75rem]", stage >= i ? (i === 5 && stage === 5 ? "text-caution" : "text-fg") : "text-subtle")}>
            <span className={cn("absolute inset-x-0 bottom-0 h-px origin-left transition-transform duration-500", stage >= i ? "scale-x-100" : "scale-x-0", i === 5 && stage === 5 ? "bg-caution" : "bg-fg")} />
            {s}
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Document */}
        <div className="border-b border-line p-5 lg:border-b-0 lg:border-r">
          <p className="mb-3 text-[0.8125rem] font-semibold text-fg">{doc.source}</p>
          <div className="relative overflow-hidden rounded-lg border border-line bg-[var(--bg-sunken)] p-5 font-mono text-[0.75rem] leading-6 text-fg2">
            {stage === 2 && <div aria-hidden className="absolute inset-x-0 h-16 bg-gradient-to-b from-accent/0 via-accent/15 to-accent/0" style={{ animation: "scan 1.1s linear infinite" }} />}
            {doc.preview.map((l, i) => (
              <p key={i} className={cn(i === 0 && "text-fg", stage >= 2 && /€|IBAN|TOTAL|PO|INV|Date/.test(l) && "bg-accent/10 text-accent")}>
                {l}
              </p>
            ))}
          </div>
          <div className="mt-4 font-mono text-[0.6875rem]">
            <p className={cn("transition-opacity", stage >= 1 ? "opacity-100" : "opacity-30")}>
              <span className="text-muted">CLASSIFIED AS </span>
              <span className="text-accent">{doc.type}</span>
              <span className="text-muted"> · schema {doc.type}.v1</span>
            </p>
            {doc.risk.length > 0 && stage >= 4 && (
              <p className="mt-1 text-negative">
                RISK FLAGS: {doc.risk.join(", ")}
              </p>
            )}
          </div>
        </div>

        {/* Extraction + decisions */}
        <div className="p-5">
          <p className="mb-3 text-[0.8125rem] font-semibold text-fg">Extracted fields · confidence</p>
          <ul className="space-y-2">
            {fields.map((f, i) => {
              const shown = stage >= 2;
              const low = f.conf < 0.92;
              return (
                <motion.li
                  key={f.key}
                  initial={false}
                  animate={{ opacity: shown ? 1 : 0.25 }}
                  transition={{ delay: shown ? i * 0.08 : 0 }}
                  className="grid grid-cols-[7rem_1fr_4.5rem] items-center gap-3 text-[0.8125rem]"
                >
                  <span className="text-fg2">{f.label}</span>
                  {needsCorrection && stage === 5 && f.conf < 0.6 && !decision ? (
                    <input
                      aria-label={`Correct ${f.label}`}
                      defaultValue={f.value}
                      placeholder={f.key === "date" ? "YYYY-MM-DD" : ""}
                      onBlur={(e) => setFields((fs) => fs.map((x) => (x.key === f.key ? { ...x, value: e.target.value, conf: 1 } : x)))}
                      className="rounded-lg border border-caution/50 bg-bg px-2 py-1 font-mono text-[0.75rem] text-fg outline-none focus:border-caution"
                    />
                  ) : (
                    <span className={cn("truncate font-mono text-[0.75rem]", shown ? "text-fg" : "text-muted")}>{shown ? f.value || "—" : "········"}</span>
                  )}
                  <span className="flex items-center gap-1.5">
                    <span className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                      <span className={cn("block h-full transition-[width] duration-700", f.conf === 1 ? "bg-fg" : low ? "bg-caution" : "bg-accent")} style={{ width: shown ? `${f.conf * 100}%` : "0%" }} />
                    </span>
                    <span className={cn("w-7 text-right font-mono text-[0.625rem]", f.conf === 1 ? "text-fg" : low ? "text-caution" : "text-muted")}>{shown ? (f.conf === 1 ? "✓H" : f.conf.toFixed(2)) : ""}</span>
                  </span>
                </motion.li>
              );
            })}
          </ul>

          <div className={cn("mt-5 grid gap-1 transition-opacity", stage >= 3 ? "opacity-100" : "opacity-25")}>
            <p className="mb-1 text-[0.8125rem] font-semibold text-fg">Deterministic validation</p>
            {doc.rules.map((r) => (
              <p key={r.label} className="flex items-center gap-2 text-[0.8125rem]">
                {r.pass ? <Check size={13} className="text-accent" /> : <X size={13} className="text-negative" />}
                <span className={r.pass ? "text-fg2" : "text-fg"}>{r.label}</span>
                {r.note && <span className="font-mono text-[0.625rem] text-negative">· {r.note}</span>}
              </p>
            ))}
          </div>

          <AnimatePresence>
            {stage >= 4 && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn("mt-5 rounded-lg border p-3", doc.route === "mandatory" ? "border-negative/50 bg-negative/5" : doc.route === "review" ? "border-caution/50 bg-caution/5" : "border-accent/40 bg-accent/5")}>
                <p className="flex items-center gap-2 font-mono text-[0.6875rem]">
                  <ShieldAlert size={13} className={doc.route === "mandatory" ? "text-negative" : doc.route === "review" ? "text-caution" : "text-accent"} />
                  Route: {doc.route === "mandatory" ? "mandatory human approval" : doc.route === "review" ? "human review" : "approval by budget owner"} · min conf {weakest.toFixed(2)}
                </p>
                <p className="mt-1.5 text-[0.8125rem] text-fg2">{doc.why}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {stage === 5 && !decision && (
            <div className="mt-4 rounded-lg border border-line p-3">
              <p className="text-[0.8125rem] text-fg2">
                {doc.route === "mandatory" ? "Verification checklist: call vendor on the number in the vendor master (not the email), confirm the change, then approve." : needsCorrection ? "Correct the highlighted fields, then approve." : "Approve to post the invoice to the ERP."}
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => decide("approved")} className="rounded-lg bg-fg px-3.5 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85">
                  {doc.route === "mandatory" ? "Verified — approve" : "Approve"}
                </button>
                <button type="button" onClick={() => decide("rejected")} className="rounded-full border border-line-strong px-3.5 py-1.5 text-xs text-fg2">
                  Reject
                </button>
              </div>
            </div>
          )}

          {stage === 6 && (
            <div className="mt-4">
              <p className="mb-2 text-[0.8125rem] font-semibold text-fg">Structured output → ERP {decision === "rejected" ? "(not posted)" : ""}</p>
              <JsonView value={output} className="h-56 rounded-lg border border-line bg-bg p-3" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

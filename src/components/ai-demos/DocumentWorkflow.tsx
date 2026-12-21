"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, FileText, Mail, Receipt, RotateCcw, ShieldAlert, X } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { useLang, useT } from "@/i18n/client";
import { LOCALE, type Localized } from "@/i18n/config";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type Field = { key: string; value: string; conf: number };
type DocId = "invoice" | "expense" | "email";
type Doc = {
  id: DocId;
  icon: typeof FileText;
  type: string;
  source: string;
  fields: Field[];
  /** Result of each rule, in the order of the texts below. */
  rules: Array<{ id: string; pass: boolean }>;
  risk: string[];
  route: "approval" | "review" | "mandatory";
};

const DOCS: Doc[] = [
  {
    id: "invoice",
    icon: FileText,
    type: "supplier_invoice",
    source: "ap-inbox@arden.example · PDF",
    fields: [
      { key: "vendor", value: "Velta Metals d.d.", conf: 0.99 },
      { key: "invoiceNo", value: "INV-2026-0417", conf: 0.98 },
      { key: "invoiceDate", value: "2026-12-12", conf: 0.97 },
      { key: "poNumber", value: "PO-20918", conf: 0.96 },
      { key: "net", value: "4032.79", conf: 0.97 },
      { key: "vat", value: "887.21", conf: 0.95 },
      { key: "total", value: "4920.00", conf: 0.98 },
    ],
    rules: [
      { id: "vendor_exists", pass: true },
      { id: "po_matches", pass: true },
      { id: "sums_match", pass: true },
      { id: "not_duplicate", pass: true },
      { id: "bank_unchanged", pass: true },
    ],
    risk: [],
    route: "approval",
  },
  {
    id: "expense",
    icon: Receipt,
    type: "expense_receipt",
    source: "mobile upload · JPG",
    fields: [
      { key: "merchant", value: "Kavarna Central", conf: 0.93 },
      { key: "total", value: "48.80", conf: 0.58 },
      { key: "date", value: "", conf: 0.21 },
      { key: "currency", value: "EUR", conf: 0.99 },
    ],
    rules: [
      { id: "date_present", pass: false },
      { id: "daily_limit", pass: true },
      { id: "category_allowed", pass: true },
    ],
    risk: [],
    route: "review",
  },
  {
    id: "email",
    icon: Mail,
    type: "vendor_bank_change",
    source: "accounts@kronberg-hydraulics.example",
    fields: [
      { key: "vendor", value: "Kronberg Hydraulics GmbH", conf: 0.94 },
      { key: "iban", value: "DE44 5001 0517 5407 3249 31", conf: 0.97 },
      { key: "effective", value: "immediately", conf: 0.9 },
    ],
    rules: [
      { id: "vendor_exists", pass: true },
      { id: "iban_checksum", pass: true },
      { id: "matches_master_account", pass: false },
      { id: "sender_verified", pass: false },
    ],
    risk: ["bank_account_change", "urgency_language"],
    route: "mandatory",
  },
];

type DocText = {
  title: string;
  preview: string[];
  /** Lines of the preview the model takes its values from. */
  marked: number[];
  fields: Record<string, string>;
  rules: Array<[label: string, note?: string]>;
  why: string;
};
type Words = {
  title: string; sub: string; badge: string; run: string; again: string; reset: string;
  stages: string[]; classified: string; schema: string; risk: string; extracted: string; correct: (field: string) => string; dateFormat: string; validation: string;
  route: string; routes: Record<Doc["route"], string>; minConf: string;
  todo: { mandatory: string; correct: string; approve: string }; verified: string; approve: string; reject: string; output: string; notPosted: string;
  docs: Record<DocId, DocText>;
};

const TEXT: Localized<Words> = {
  en: {
    title: "Document processing", sub: "Pick a document and follow it from inbox to ERP", badge: "Simulated processing — sample documents", run: "Process document", again: "Run again", reset: "Reset",
    stages: ["Received", "Sorted", "AI reads", "Rules check", "Confidence & risk", "Person approves", "Saved to ERP"], classified: "Recognised as", schema: "schema", risk: "Risk flags", extracted: "Extracted fields · confidence", correct: (f) => `Correct ${f}`, dateFormat: "YYYY-MM-DD", validation: "Checked against fixed rules",
    route: "Route", routes: { mandatory: "mandatory human approval", review: "human review", approval: "approval by budget owner" }, minConf: "lowest confidence",
    todo: { mandatory: "Checklist: call the supplier on the number in your supplier records (not the one in the email), confirm the change, then approve.", correct: "Correct the highlighted fields, then approve.", approve: "Approve to post the invoice to the ERP." }, verified: "Verified — approve", approve: "Approve", reject: "Reject", output: "Structured output → ERP", notPosted: "(not posted)",
    docs: {
      invoice: {
        title: "Supplier invoice", marked: [1, 2, 3, 4, 5, 6],
        preview: ["VELTA METALS d.d.", "INVOICE INV-2026-0417", "Date: 12 Dec 2026 · Due: 11 Jan 2027", "PO reference: PO-20918", "Steel brackets SB-40 × 400 … €4,032.79", "VAT 22% … €887.21", "TOTAL DUE … €4,920.00"],
        fields: { vendor: "Supplier", invoiceNo: "Invoice no.", invoiceDate: "Invoice date", poNumber: "PO number", net: "Net amount", vat: "VAT", total: "Total" },
        rules: [["Supplier exists in ERP"], ["PO-20918 is open and matches the supplier"], ["Net + VAT = total"], ["Not a duplicate invoice number"], ["Bank details unchanged"]],
        why: "All fields ≥ 0.92 and all rules passed. The amount is above the €2,500 limit, so the budget owner approves.",
      },
      expense: {
        title: "Expense receipt", marked: [4],
        preview: ["KAVARNA CENTRAL", "Maribor", "2× lunch menu", "1× mineral water", "TOTAL  4?.80 EUR", "(date unreadable)"],
        fields: { merchant: "Merchant", total: "Total", date: "Receipt date", currency: "Currency" },
        rules: [["Receipt date present", "missing"], ["Amount within daily limit"], ["Merchant category allowed"]],
        why: "The total has confidence 0.58 and the date is missing. The workflow asks a person instead of guessing.",
      },
      email: {
        title: "Bank-detail change email", marked: [4],
        preview: ["From: accounts@kronberg-hydraulics.example", "Subject: Updated bank details — urgent", "Please use our new account for all", "future payments, effective immediately:", "IBAN DE44 5001 0517 5407 3249 31", "Kind regards, Accounts team"],
        fields: { vendor: "Supplier", iban: "New IBAN", effective: "Effective" },
        rules: [["Supplier exists in ERP"], ["IBAN checksum valid"], ["Matches the account on file", "differs"], ["Sender domain verified", "lookalike risk"]],
        why: "Changes to bank details are high-risk by policy. However sure the model is, a person must call the supplier on a known number.",
      },
    },
  },
  sl: {
    title: "Obdelava dokumentov", sub: "Izberite dokument in mu sledite od prejema do ERP‑ja", badge: "Simulirana obdelava, vzorčni dokumenti", run: "Obdelaj dokument", again: "Zaženi znova", reset: "Ponastavi",
    stages: ["Prejeto", "Razvrščeno", "UI bere", "Pravila preverijo", "Zaupanje in tveganje", "Človek odobri", "Zapis v ERP"], classified: "Prepoznano kot", schema: "shema", risk: "Opozorila", extracted: "Prebrana polja · zaupanje", correct: (f) => `Popravi: ${f}`, dateFormat: "LLLL-MM-DD", validation: "Preverjeno po stalnih pravilih",
    route: "Pot", routes: { mandatory: "obvezna odobritev človeka", review: "pregled človeka", approval: "odobritev skrbnika proračuna" }, minConf: "najnižje zaupanje",
    todo: { mandatory: "Pred odobritvijo pokličite dobavitelja na številko iz svoje evidence (ne iz e-pošte) in potrdite spremembo.", correct: "Popravite označena polja, nato odobrite.", approve: "Odobrite, da se račun zapiše v ERP." }, verified: "Preverjeno, odobri", approve: "Odobri", reject: "Zavrni", output: "Urejen rezultat → ERP", notPosted: "(ni zapisano)",
    docs: {
      invoice: {
        title: "Prejeti račun", marked: [1, 2, 3, 4, 5, 6],
        preview: ["VELTA METALS d.d.", "RAČUN INV-2026-0417", "Datum: 12. 12. 2026 · Zapade: 11. 1. 2027", "Naročilnica: PO-20918", "Jekleni nosilci SB-40 × 400 … 4.032,79 €", "DDV 22 % … 887,21 €", "ZA PLAČILO … 4.920,00 €"],
        fields: { vendor: "Dobavitelj", invoiceNo: "Št. računa", invoiceDate: "Datum računa", poNumber: "Naročilnica", net: "Neto znesek", vat: "DDV", total: "Skupaj" },
        rules: [["Dobavitelj obstaja v ERP‑ju"], ["PO-20918 je odprta in ustreza dobavitelju"], ["Neto + DDV = skupaj"], ["Številka računa ni dvojnik"], ["Bančni račun je nespremenjen"]],
        why: "Vsa polja ≥ 0,92 in vsa pravila izpolnjena. Znesek presega mejo 2.500 €, zato odobri skrbnik proračuna.",
      },
      expense: {
        title: "Potni račun", marked: [4],
        preview: ["KAVARNA CENTRAL", "Maribor", "2× dnevno kosilo", "1× mineralna voda", "SKUPAJ  4?,80 EUR", "(datum ni berljiv)"],
        fields: { merchant: "Prodajalec", total: "Skupaj", date: "Datum računa", currency: "Valuta" },
        rules: [["Datum računa je naveden", "manjka"], ["Znesek v dnevni omejitvi"], ["Dovoljena vrsta prodajalca"]],
        why: "Skupni znesek ima zaupanje 0,58, datum manjka. Tok vpraša človeka, namesto da bi ugibal.",
      },
      email: {
        title: "E-pošta: nov bančni račun", marked: [4],
        preview: ["Od: accounts@kronberg-hydraulics.example", "Zadeva: Novi bančni podatki, nujno", "Prosimo, za vsa prihodnja plačila", "takoj uporabite naš novi račun:", "IBAN DE44 5001 0517 5407 3249 31", "Lep pozdrav, računovodstvo"],
        fields: { vendor: "Dobavitelj", iban: "Novi IBAN", effective: "Velja od" },
        rules: [["Dobavitelj obstaja v ERP‑ju"], ["Kontrolna številka IBAN je pravilna"], ["Ujema se z računom v evidenci", "drugačen"], ["Domena pošiljatelja preverjena", "podobna pravi"]],
        why: "Sprememba bančnih podatkov je po pravilih zelo tvegana. Ne glede na zaupanje modela mora človek poklicati dobavitelja na znano številko.",
      },
    },
  },
  ru: {
    title: "Обработка документов", sub: "Выберите документ и проследите его путь от почты до ERP", badge: "Симуляция, примеры документов", run: "Обработать", again: "Ещё раз", reset: "Сбросить",
    stages: ["Получен", "Рассортирован", "ИИ читает", "Правила проверяют", "Уверенность и риск", "Человек решает", "Запись в ERP"], classified: "Распознан как", schema: "схема", risk: "Признаки риска", extracted: "Считанные поля · уверенность", correct: (f) => `Исправить: ${f}`, dateFormat: "ГГГГ-ММ-ДД", validation: "Проверка по чётким правилам",
    route: "Маршрут", routes: { mandatory: "обязательное согласование человеком", review: "проверка человеком", approval: "согласование владельцем бюджета" }, minConf: "самая низкая уверенность",
    todo: { mandatory: "Позвоните поставщику по номеру из своей базы (не из письма), подтвердите изменение и только потом одобряйте.", correct: "Исправьте отмеченные поля, затем одобрите.", approve: "Одобрите, чтобы записать счёт в ERP." }, verified: "Проверено, одобрить", approve: "Одобрить", reject: "Отклонить", output: "Готовые данные → ERP", notPosted: "(не записано)",
    docs: {
      invoice: {
        title: "Счёт поставщика", marked: [1, 2, 3, 4, 5, 6],
        preview: ["VELTA METALS d.d.", "СЧЁТ INV-2026-0417", "Дата: 12.12.2026 · Оплатить до: 11.01.2027", "Заказ: PO-20918", "Стальные кронштейны SB-40 × 400 … 4 032,79 €", "НДС 22 % … 887,21 €", "К ОПЛАТЕ … 4 920,00 €"],
        fields: { vendor: "Поставщик", invoiceNo: "Номер счёта", invoiceDate: "Дата счёта", poNumber: "Заказ №", net: "Без НДС", vat: "НДС", total: "Итого" },
        rules: [["Поставщик есть в ERP"], ["PO-20918 открыт и относится к поставщику"], ["Без НДС + НДС = итого"], ["Номер счёта не повторяется"], ["Банковские реквизиты не менялись"]],
        why: "Все поля ≥ 0,92, все правила выполнены. Сумма выше порога 2 500 €, поэтому согласует владелец бюджета.",
      },
      expense: {
        title: "Чек на расходы", marked: [4],
        preview: ["KAVARNA CENTRAL", "Maribor", "2× обеденное меню", "1× минеральная вода", "ИТОГО  4?,80 EUR", "(дата не читается)"],
        fields: { merchant: "Продавец", total: "Итого", date: "Дата чека", currency: "Валюта" },
        rules: [["Дата чека указана", "нет"], ["Сумма в пределах дневного лимита"], ["Разрешённый тип продавца"]],
        why: "Уверенность в сумме 0,58, даты нет. Процесс спрашивает человека, а не гадает.",
      },
      email: {
        title: "Письмо о смене реквизитов", marked: [4],
        preview: ["От: accounts@kronberg-hydraulics.example", "Тема: Новые реквизиты, срочно", "Просим все будущие платежи", "сразу направлять на новый счёт:", "IBAN DE44 5001 0517 5407 3249 31", "С уважением, бухгалтерия"],
        fields: { vendor: "Поставщик", iban: "Новый IBAN", effective: "Действует" },
        rules: [["Поставщик есть в ERP"], ["Контрольная сумма IBAN верна"], ["Совпадает со счётом в базе", "отличается"], ["Домен отправителя проверен", "похож на настоящий"]],
        why: "Смена реквизитов по правилам считается очень рискованной. Как бы ни была уверена модель, человек должен позвонить поставщику по известному номеру.",
      },
    },
  },
};

export function DocumentWorkflow() {
  const t = useT(TEXT);
  const locale = LOCALE[useLang()];
  const conf = (v: number) => v.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const [docId, setDocId] = useState<DocId>("invoice");
  const doc = DOCS.find((d) => d.id === docId)!;
  const words = t.docs[docId];
  const [stage, setStage] = useState(-1);
  const [fields, setFields] = useState<Field[]>(doc.fields);
  const [decision, setDecision] = useState<null | "approved" | "rejected">(null);
  const [running, setRunning] = useState(false);
  const run_ = useRef(0);

  const select = (id: DocId) => {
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
      routing: { decision: doc.route, minFieldConfidence: Number(weakest.toFixed(2)), failedRules: failed.map((r) => r.id), riskFlags: doc.risk },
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
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.title}</p>
          <p className="text-[0.8125rem] text-muted">{t.sub}</p>
        </div>
        <SimulatedBadge>{t.badge}</SimulatedBadge>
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
            <d.icon size={13} /> {t.docs[d.id].title}
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={run} disabled={running} className="rounded-lg bg-fg px-4 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40">
            {stage >= 0 ? t.again : t.run}
          </button>
          <button type="button" onClick={() => select(docId)} aria-label={t.reset} className="rounded-full border border-line-strong px-2.5 text-fg2">
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      {/* Stage rail: seven names side by side, on phones seven bars and the name of the current one */}
      <div className="border-b border-line px-5 py-3 sm:hidden">
        <div className="grid grid-cols-7 gap-1.5" aria-hidden>
          {t.stages.map((s, i) => (
            <span key={s} className={cn("h-1 rounded-full transition-colors duration-500", stage < i ? "bg-line" : i === 5 && stage === 5 ? "bg-caution" : "bg-accent")} />
          ))}
        </div>
        <p className="mt-2 flex items-baseline justify-between gap-3 text-[0.75rem]">
          <span className={cn("font-medium", stage === 5 ? "text-caution" : "text-fg")}>{t.stages[Math.min(Math.max(stage, 0), 6)]}</span>
          <span className="tabular-nums text-muted">{Math.min(Math.max(stage, 0), 6) + 1} / 7</span>
        </p>
      </div>
      <ol className="hidden grid-cols-7 border-b border-line sm:grid">
        {t.stages.map((s, i) => (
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
            {words.preview.map((l, i) => (
              <p key={i} className={cn(i === 0 && "text-fg", stage >= 2 && words.marked.includes(i) && "bg-accent/10 text-accent")}>
                {l}
              </p>
            ))}
          </div>
          <div className="mt-4 font-mono text-[0.6875rem]">
            <p className={cn("transition-opacity", stage >= 1 ? "opacity-100" : "opacity-30")}>
              <span className="text-muted">{t.classified} </span>
              <span className="text-accent">{doc.type}</span>
              <span className="text-muted"> · {t.schema} {doc.type}.v1</span>
            </p>
            {doc.risk.length > 0 && stage >= 4 && (
              <p className="mt-1 text-negative">
                {t.risk}: {doc.risk.join(", ")}
              </p>
            )}
          </div>
        </div>

        {/* Extraction + decisions */}
        <div className="p-5">
          <p className="mb-3 text-[0.8125rem] font-semibold text-fg">{t.extracted}</p>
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
                  <span className="text-fg2">{words.fields[f.key]}</span>
                  {needsCorrection && stage === 5 && f.conf < 0.6 && !decision ? (
                    <input
                      aria-label={t.correct(words.fields[f.key])}
                      defaultValue={f.value}
                      placeholder={f.key === "date" ? t.dateFormat : ""}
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
                    <span className={cn("w-7 text-right font-mono text-[0.625rem]", f.conf === 1 ? "text-fg" : low ? "text-caution" : "text-muted")}>{shown ? (f.conf === 1 ? "✓" : conf(f.conf)) : ""}</span>
                  </span>
                </motion.li>
              );
            })}
          </ul>

          <div className={cn("mt-5 grid gap-1 transition-opacity", stage >= 3 ? "opacity-100" : "opacity-25")}>
            <p className="mb-1 text-[0.8125rem] font-semibold text-fg">{t.validation}</p>
            {doc.rules.map((r, i) => (
              <p key={r.id} className="flex items-center gap-2 text-[0.8125rem]">
                {r.pass ? <Check size={13} className="text-accent" /> : <X size={13} className="text-negative" />}
                <span className={r.pass ? "text-fg2" : "text-fg"}>{words.rules[i][0]}</span>
                {words.rules[i][1] && <span className="text-[0.75rem] text-negative">· {words.rules[i][1]}</span>}
              </p>
            ))}
          </div>

          <AnimatePresence>
            {stage >= 4 && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn("mt-5 rounded-lg border p-3", doc.route === "mandatory" ? "border-negative/50 bg-negative/5" : doc.route === "review" ? "border-caution/50 bg-caution/5" : "border-accent/40 bg-accent/5")}>
                <p className="flex items-center gap-2 text-[0.8125rem] font-medium">
                  <ShieldAlert size={13} className={doc.route === "mandatory" ? "text-negative" : doc.route === "review" ? "text-caution" : "text-accent"} />
                  {t.route}: {t.routes[doc.route]} · {t.minConf} {conf(weakest)}
                </p>
                <p className="mt-1.5 text-[0.8125rem] text-fg2">{words.why}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {stage === 5 && !decision && (
            <div className="mt-4 rounded-lg border border-line p-3">
              <p className="text-[0.8125rem] text-fg2">
                {doc.route === "mandatory" ? t.todo.mandatory : needsCorrection ? t.todo.correct : t.todo.approve}
              </p>
              <div className="mt-3 flex gap-2">
                <button type="button" onClick={() => decide("approved")} className="rounded-lg bg-fg px-3.5 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85">
                  {doc.route === "mandatory" ? t.verified : t.approve}
                </button>
                <button type="button" onClick={() => decide("rejected")} className="rounded-lg border border-line-strong px-3.5 py-1.5 text-[0.8125rem] text-fg2">
                  {t.reject}
                </button>
              </div>
            </div>
          )}

          {stage === 6 && (
            <div className="mt-4">
              <p className="mb-2 text-[0.8125rem] font-semibold text-fg">{t.output} {decision === "rejected" ? t.notPosted : ""}</p>
              <JsonView value={output} className="h-56 rounded-lg border border-line bg-bg p-3" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { BUDGETS, PROJECT_CATEGORIES, TIMELINES, validateContact, type ContactPayload, type FieldErrors } from "@/lib/contact";
import { site } from "@/data/site";
import { useT } from "@/i18n/client";
import type { Localized } from "@/i18n/config";
import { cn } from "@/lib/utils";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; reason: "off" | "failed" | "many" };

type Text = {
  name: string; company: string; email: string; help: string; helpPlaceholder: string; about: string; aboutHint: string; aboutPlaceholder: string;
  budget: string; budgetPlaceholder: string; timing: string; timingPlaceholder: string; optional: string; send: string; sending: string; privacy: string;
  thanks: string; reply: string; again: string; subject: string;
  categories: string[]; budgets: string[]; timelines: string[];
  errors: Record<keyof FieldErrors, string>; tooLong: string;
  off: [string, string]; failed: [string, string]; many: [string, string];
};

/** Labels stand in the same order as the values in lib/contact.ts. */
const TEXT: Localized<Text> = {
  en: {
    name: "Your name", company: "Company", email: "Email", help: "What would you like help with?", helpPlaceholder: "Choose the closest option",
    about: "Tell us a little about it", aboutHint: "What happens today, and what would you like to be different?", aboutPlaceholder: "For example: we re-type orders from our web shop into the ERP every morning…",
    budget: "Budget", budgetPlaceholder: "Not sure yet is fine", timing: "Timing", timingPlaceholder: "When would you like to start?", optional: "Optional",
    send: "Send message", sending: "Sending…", privacy: "We only use your details to reply to this message.",
    thanks: "Thank you — message received.", reply: "We’ll reply to the email address you gave us.", again: "Send another message", subject: "Project enquiry",
    categories: [...PROJECT_CATEGORIES], budgets: [...BUDGETS], timelines: [...TIMELINES],
    errors: { name: "Please enter your name.", company: "Company name is too long.", email: "Please enter a valid email address.", category: "Choose the option that fits best — “Not sure yet” is fine.", description: "A couple of sentences help us prepare — at least 20 characters." },
    tooLong: "This is too long.",
    off: ["Your message wasn’t sent.", "Online sending isn’t switched on in this version of the site. Please email us instead — nothing you typed has been lost: "],
    failed: ["The message could not be delivered.", "Please try again or email us at "],
    many: ["Too many messages at once.", "Please try again later or email us at "],
  },
  sl: {
    name: "Vaše ime", company: "Podjetje", email: "E-pošta", help: "Pri čem vam lahko pomagamo?", helpPlaceholder: "Izberite najbližjo možnost",
    about: "Povejte nam nekaj več", aboutHint: "Kako je danes in kaj bi radi spremenili?", aboutPlaceholder: "Na primer: vsako jutro ročno prepisujemo naročila iz spletne trgovine v ERP …",
    budget: "Proračun", budgetPlaceholder: "Lahko še ne veste", timing: "Časovni okvir", timingPlaceholder: "Kdaj bi radi začeli?", optional: "Neobvezno",
    send: "Pošlji sporočilo", sending: "Pošiljam …", privacy: "Vaše podatke uporabimo samo za odgovor na to sporočilo.",
    thanks: "Hvala, sporočilo smo prejeli.", reply: "Odgovorili bomo na e-naslov, ki ste ga vpisali.", again: "Pošlji še eno sporočilo", subject: "Povpraševanje",
    categories: ["Povezovanje sistemov", "Izboljšava našega ERP‑ja", "Poročila in nadzorne plošče", "Avtomatizacija procesa", "Pomočnik z umetno inteligenco", "Ureditev naših podatkov", "Še ne vem"],
    budgets: ["Še ne vem", "Do 5.000 €", "5.000–15.000 €", "15.000–40.000 €", "40.000 € ali več"],
    timelines: ["Samo raziskujemo", "V enem mesecu", "V 1–3 mesecih", "V 3–6 mesecih", "Kasneje letos"],
    errors: { name: "Vpišite svoje ime.", company: "Ime podjetja je predolgo.", email: "Vpišite veljaven e-naslov.", category: "Izberite, kar se najbolj prilega. Tudi »Še ne vem« je v redu.", description: "Nekaj stavkov nam pomaga pri pripravi, vsaj 20 znakov." },
    tooLong: "Besedilo je predolgo.",
    off: ["Sporočilo ni bilo poslano.", "Pošiljanje v tej različici strani še ni vklopljeno. Pišite nam po e-pošti, vaše besedilo ni izgubljeno: "],
    failed: ["Sporočila ni bilo mogoče dostaviti.", "Poskusite znova ali nam pišite na "],
    many: ["Preveč sporočil naenkrat.", "Poskusite pozneje ali nam pišite na "],
  },
  ru: {
    name: "Ваше имя", company: "Компания", email: "Эл. почта", help: "С чем вам помочь?", helpPlaceholder: "Выберите самое близкое",
    about: "Расскажите немного подробнее", aboutHint: "Как всё устроено сейчас и что хочется изменить?", aboutPlaceholder: "Например: каждое утро мы вручную переносим заказы из интернет-магазина в ERP…",
    budget: "Бюджет", budgetPlaceholder: "Можно пока не знать", timing: "Сроки", timingPlaceholder: "Когда хотите начать?", optional: "Необязательно",
    send: "Отправить", sending: "Отправляю…", privacy: "Мы используем ваши данные только для ответа на это сообщение.",
    thanks: "Спасибо, сообщение получено.", reply: "Мы ответим на адрес, который вы указали.", again: "Отправить ещё одно", subject: "Запрос по проекту",
    categories: ["Связать системы", "Улучшить нашу ERP", "Отчёты и дашборды", "Автоматизировать процесс", "ИИ-помощник", "Навести порядок в данных", "Пока не знаю"],
    budgets: ["Пока не знаю", "До 5 000 €", "5 000–15 000 €", "15 000–40 000 €", "40 000 € и больше"],
    timelines: ["Просто изучаем", "В течение месяца", "Через 1–3 месяца", "Через 3–6 месяцев", "Позже в этом году"],
    errors: { name: "Укажите, пожалуйста, имя.", company: "Слишком длинное название.", email: "Укажите действующий адрес почты.", category: "Выберите самое близкое. «Пока не знаю» тоже подходит.", description: "Пара предложений поможет нам подготовиться, минимум 20 знаков." },
    tooLong: "Слишком длинный текст.",
    off: ["Сообщение не отправлено.", "В этой версии сайта отправка ещё не включена. Напишите нам на почту, ваш текст не пропал: "],
    failed: ["Не удалось доставить сообщение.", "Попробуйте ещё раз или напишите на "],
    many: ["Слишком много сообщений подряд.", "Попробуйте позже или напишите на "],
  },
};

const empty = { name: "", company: "", email: "", category: "", description: "", budget: "", timeline: "", website: "" };

export function ContactForm() {
  const t = useT(TEXT);
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const set = (k: keyof typeof empty) => (val: string) => {
    setV((s) => ({ ...s, [k]: val }));
    if (touched[k]) setErrors(validateContact({ ...v, [k]: val }));
  };
  const blur = (k: string) => {
    setTouched((all) => ({ ...all, [k]: true }));
    setErrors(validateContact(v));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateContact(v);
    setErrors(errs);
    setTouched({ name: true, email: true, category: true, description: true, company: true });
    if (Object.keys(errs).length) {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const payload: ContactPayload = { ...v, startedAt: startedAt.current };
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus({ kind: "sent" });
        setV(empty);
        setTouched({});
        return;
      }
      if (res.status === 422 && data.fields) {
        setErrors(data.fields);
        setStatus({ kind: "idle" });
        return;
      }
      setStatus({ kind: "error", reason: res.status === 429 ? "many" : data.error === "not_configured" || res.status === 404 || res.status === 405 ? "off" : "failed" });
    } catch {
      setStatus({ kind: "error", reason: "off" });
    }
  };

  const err = (k: keyof FieldErrors) => {
    const code = touched[k] ? errors[k] : undefined;
    return code && (code === "long" ? t.tooLong : t.errors[k]);
  };

  if (status.kind === "sent") {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-8" role="status">
        <span className="flex size-12 items-center justify-center rounded-full bg-accent-fill text-on-accent">
          <Check size={20} />
        </span>
        <h3 className="display-md mt-8">{t.thanks}</h3>
        <p className="mt-3 max-w-md text-fg2">{t.reply}</p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-8 text-[0.9375rem] text-muted underline underline-offset-4 hover:text-fg">
          {t.again}
        </button>
      </motion.div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative">
      <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label={t.name} required error={err("name")} id="f-name">
          <input id="f-name" name="name" autoComplete="name" value={v.name} onChange={(e) => set("name")(e.target.value)} onBlur={() => blur("name")} aria-invalid={!!err("name")} aria-describedby={err("name") ? "f-name-err" : undefined} className={inputCls(!!err("name"))} />
        </Field>
        <Field label={t.company} hint={t.optional} error={err("company")} id="f-company">
          <input id="f-company" name="company" autoComplete="organization" value={v.company} onChange={(e) => set("company")(e.target.value)} onBlur={() => blur("company")} aria-invalid={!!err("company")} className={inputCls(!!err("company"))} />
        </Field>
        <Field label={t.email} required error={err("email")} id="f-email" className="sm:col-span-2">
          <input id="f-email" name="email" type="email" autoComplete="email" inputMode="email" value={v.email} onChange={(e) => set("email")(e.target.value)} onBlur={() => blur("email")} aria-invalid={!!err("email")} aria-describedby={err("email") ? "f-email-err" : undefined} className={inputCls(!!err("email"))} />
        </Field>
        <div className="sm:col-span-2">
          <Dropdown
            label={t.help}
            name="category"
            required
            placeholder={t.helpPlaceholder}
            options={PROJECT_CATEGORIES.map((value, i) => ({ value, label: t.categories[i] }))}
            value={v.category}
            onChange={(val) => {
              set("category")(val);
              setTouched((all) => ({ ...all, category: true }));
              setErrors(validateContact({ ...v, category: val }));
            }}
            invalid={!!err("category")}
            describedBy={err("category") ? "f-category-err" : undefined}
          />
          {err("category") && <ErrorText id="f-category-err">{err("category")}</ErrorText>}
        </div>
        <Field label={t.about} required error={err("description")} id="f-description" className="sm:col-span-2" hint={t.aboutHint}>
          <textarea
            id="f-description"
            name="description"
            rows={5}
            value={v.description}
            onChange={(e) => set("description")(e.target.value)}
            onBlur={() => blur("description")}
            aria-invalid={!!err("description")}
            aria-describedby={err("description") ? "f-description-err" : "f-description-hint"}
            placeholder={t.aboutPlaceholder}
            className={cn(inputCls(!!err("description")), "resize-y placeholder:text-subtle")}
          />
        </Field>
        <Dropdown label={t.budget} hint={t.optional} name="budget" placeholder={t.budgetPlaceholder} options={BUDGETS.map((value, i) => ({ value, label: t.budgets[i] }))} value={v.budget} onChange={set("budget")} />
        <Dropdown label={t.timing} hint={t.optional} name="timeline" placeholder={t.timingPlaceholder} options={TIMELINES.map((value, i) => ({ value, label: t.timelines[i] }))} value={v.timeline} onChange={set("timeline")} />
      </div>

      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="f-website">Website</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website")(e.target.value)} />
      </div>

      <AnimatePresence>
        {status.kind === "error" && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden" role="alert">
            <div className="mt-6 flex gap-3 rounded-xl bg-caution-soft p-4 text-[0.9375rem] text-fg2">
              <Info size={18} className="mt-0.5 shrink-0 text-caution" />
              <p>
                <span className="font-medium text-fg">{t[status.reason][0]}</span>{" "}
                {t[status.reason][1]}
                <a className="font-medium text-fg underline underline-offset-4" href={`mailto:${site.email}?subject=${encodeURIComponent(`${t.subject} · ${t.categories[(PROJECT_CATEGORIES as readonly string[]).indexOf(v.category)] ?? "BIRYA"}`)}&body=${encodeURIComponent(v.description)}`}>
                  {site.email}
                </a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
        <p className="max-w-xs text-[0.8125rem] leading-relaxed text-muted">{t.privacy}</p>
        <Button type="submit" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? t.sending : t.send}
        </Button>
      </div>
    </form>
  );
}

export function inputCls(invalid: boolean) {
  return cn(
    "block w-full rounded-xl border bg-bg/60 px-4 py-3 text-[1rem] text-fg outline-none transition-[border-color,box-shadow] focus:border-accent focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_22%,transparent)]",
    invalid ? "border-negative" : "border-line-strong/70 hover:border-line-strong",
  );
}

function Field({ label, required, error, id, children, className, hint }: { label: string; required?: boolean; error?: string; id: string; children: React.ReactNode; className?: string; hint?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-[0.875rem] font-medium text-fg">
        <span className="whitespace-nowrap">
          {label}
          {required && <span className="text-muted"> *</span>}
        </span>
        {hint && <span id={`${id}-hint`} className="text-[0.8125rem] font-normal text-muted">{hint}</span>}
      </label>
      {children}
      {error && <ErrorText id={`${id}-err`}>{error}</ErrorText>}
    </div>
  );
}

function ErrorText({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-1.5 text-[0.8125rem] text-negative">
      {children}
    </p>
  );
}

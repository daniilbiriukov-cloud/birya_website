"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Loader2, Info } from "lucide-react";
import { Dropdown } from "@/components/ui/Dropdown";
import { BUDGETS, PROJECT_CATEGORIES, TIMELINES, validateContact, type ContactPayload, type FieldErrors } from "@/lib/contact";
import { site } from "@/data/site";
import { cn } from "@/lib/utils";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent" } | { kind: "error"; message: string; notConfigured?: boolean };

const empty = { name: "", company: "", email: "", category: "", description: "", budget: "", timeline: "", website: "" };

export function ContactForm() {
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
    setTouched((t) => ({ ...t, [k]: true }));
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
      setStatus({ kind: "error", notConfigured: data.error === "not_configured" || res.status === 404 || res.status === 405, message: data.message ?? "Something went wrong while sending." });
    } catch {
      setStatus({ kind: "error", notConfigured: true, message: "The message could not be sent from here." });
    }
  };

  const err = (k: keyof FieldErrors) => (touched[k] ? errors[k] : undefined);

  if (status.kind === "sent") {
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-8" role="status">
        <span className="flex size-12 items-center justify-center rounded-full bg-fg text-bg">
          <Check size={20} />
        </span>
        <h3 className="display-md mt-8">Thank you — message received.</h3>
        <p className="mt-3 max-w-md text-fg2">We&apos;ll reply to the email address you gave us.</p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-8 text-[0.9375rem] text-muted underline underline-offset-4 hover:text-fg">
          Send another message
        </button>
      </motion.div>
    );
  }

  return (
    <form ref={formRef} onSubmit={submit} noValidate className="relative">
      <div className="grid grid-cols-1 gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field label="Your name" required error={err("name")} id="f-name">
          <input id="f-name" name="name" autoComplete="name" value={v.name} onChange={(e) => set("name")(e.target.value)} onBlur={() => blur("name")} aria-invalid={!!err("name")} aria-describedby={err("name") ? "f-name-err" : undefined} className={inputCls(!!err("name"))} />
        </Field>
        <Field label="Company" hint="Optional" error={err("company")} id="f-company">
          <input id="f-company" name="company" autoComplete="organization" value={v.company} onChange={(e) => set("company")(e.target.value)} onBlur={() => blur("company")} aria-invalid={!!err("company")} className={inputCls(!!err("company"))} />
        </Field>
        <Field label="Email" required error={err("email")} id="f-email" className="sm:col-span-2">
          <input id="f-email" name="email" type="email" autoComplete="email" inputMode="email" value={v.email} onChange={(e) => set("email")(e.target.value)} onBlur={() => blur("email")} aria-invalid={!!err("email")} aria-describedby={err("email") ? "f-email-err" : undefined} className={inputCls(!!err("email"))} />
        </Field>
        <div className="sm:col-span-2">
          <Dropdown
            label="What would you like help with?"
            name="category"
            required
            placeholder="Choose the closest option"
            options={PROJECT_CATEGORIES.map((c) => ({ value: c, label: c }))}
            value={v.category}
            onChange={(val) => {
              set("category")(val);
              setTouched((t) => ({ ...t, category: true }));
              setErrors(validateContact({ ...v, category: val }));
            }}
            invalid={!!err("category")}
            describedBy={err("category") ? "f-category-err" : undefined}
          />
          {err("category") && <ErrorText id="f-category-err">{err("category")}</ErrorText>}
        </div>
        <Field label="Tell us a little about it" required error={err("description")} id="f-description" className="sm:col-span-2" hint="What happens today, and what would you like to be different?">
          <textarea
            id="f-description"
            name="description"
            rows={5}
            value={v.description}
            onChange={(e) => set("description")(e.target.value)}
            onBlur={() => blur("description")}
            aria-invalid={!!err("description")}
            aria-describedby={err("description") ? "f-description-err" : "f-description-hint"}
            placeholder="For example: we re-type orders from our web shop into the ERP every morning…"
            className={cn(inputCls(!!err("description")), "resize-y placeholder:text-subtle")}
          />
        </Field>
        <Dropdown label="Budget" hint="Optional" name="budget" placeholder="Not sure yet is fine" options={BUDGETS.map((c) => ({ value: c, label: c }))} value={v.budget} onChange={set("budget")} />
        <Dropdown label="Timing" hint="Optional" name="timeline" placeholder="When would you like to start?" options={TIMELINES.map((c) => ({ value: c, label: c }))} value={v.timeline} onChange={set("timeline")} />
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
                <span className="font-medium text-fg">{status.notConfigured ? "Your message wasn't sent." : status.message}</span>{" "}
                {status.notConfigured ? "Online sending isn't switched on in this version of the site. Please email us instead — nothing you typed has been lost: " : "Please try again or email us at "}
                <a className="font-medium text-fg underline underline-offset-4" href={`mailto:${site.email}?subject=${encodeURIComponent(`Project enquiry · ${v.category || "BIRYA"}`)}&body=${encodeURIComponent(v.description)}`}>
                  {site.email}
                </a>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-5">
        <p className="max-w-xs text-[0.8125rem] leading-relaxed text-muted">We only use your details to reply to this message.</p>
        <button type="submit" disabled={status.kind === "sending"} className="group/s inline-flex items-center gap-2 rounded-full bg-fg px-6 py-3.5 font-medium text-bg shadow-[var(--shadow-md)] transition-transform hover:-translate-y-px disabled:opacity-70">
          {status.kind === "sending" ? "Sending…" : "Send message"}
          {status.kind === "sending" ? <Loader2 size={16} className="animate-spin" /> : <ArrowUpRight size={16} className="transition-transform group-hover/s:-translate-y-0.5 group-hover/s:translate-x-0.5" />}
        </button>
      </div>
    </form>
  );
}

export function inputCls(invalid: boolean) {
  return cn(
    "block w-full rounded-xl border bg-bg/60 px-4 py-3 text-[1rem] text-fg outline-none transition-[border-color,box-shadow] focus:border-fg/50 focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_14%,transparent)]",
    invalid ? "border-negative" : "border-line-strong/70 hover:border-line-strong",
  );
}

function Field({ label, required, error, id, children, className, hint }: { label: string; required?: boolean; error?: string; id: string; children: React.ReactNode; className?: string; hint?: string }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between gap-3 text-[0.875rem] font-medium text-fg">
        <span>
          {label}
          {required && <span className="text-muted"> *</span>}
        </span>
        {hint && <span id={`${id}-hint`} className="text-right text-[0.8125rem] font-normal text-muted">{hint}</span>}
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

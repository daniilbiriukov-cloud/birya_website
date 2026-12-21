/** Values stay in English in every language, so enquiries arrive in one form; the labels are in ContactForm. */
export const PROJECT_CATEGORIES = ["Connecting systems", "Improving our ERP", "Reporting & dashboards", "Automating a process", "An AI assistant", "Organising our data", "Not sure yet"] as const;
export const BUDGETS = ["Not sure yet", "Under €5k", "€5k – €15k", "€15k – €40k", "€40k or more"] as const;
export const TIMELINES = ["Just exploring", "Within a month", "In 1–3 months", "In 3–6 months", "Later this year"] as const;

export type ContactPayload = {
  name: string;
  company?: string;
  email: string;
  category: string;
  description: string;
  budget?: string;
  timeline?: string;
  website?: string; // honeypot
  startedAt?: number;
};

/** What is wrong with a field, as a code; ContactForm says it in the language of the page. */
export type FieldError = "missing" | "invalid" | "short" | "long";
export type FieldErrors = Partial<Record<"name" | "company" | "email" | "category" | "description", FieldError>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared validation — runs in the browser and again on the server. */
export function validateContact(p: Partial<ContactPayload>): FieldErrors {
  const e: FieldErrors = {};
  if (!p.name || p.name.trim().length < 2) e.name = "missing";
  if (p.name && p.name.length > 120) e.name = "long";
  if (!p.email || !EMAIL.test(p.email.trim())) e.email = "invalid";
  if (!p.category || !(PROJECT_CATEGORIES as readonly string[]).includes(p.category)) e.category = "missing";
  if (!p.description || p.description.trim().length < 20) e.description = "short";
  if (p.description && p.description.length > 5000) e.description = "long";
  if (p.company && p.company.length > 160) e.company = "long";
  return e;
}

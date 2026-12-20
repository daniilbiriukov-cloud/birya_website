export const PROJECT_CATEGORIES = [
  "Connecting systems",
  "Improving our ERP",
  "Reporting & dashboards",
  "Automating a process",
  "An AI assistant",
  "Organising our data",
  "Not sure yet",
] as const;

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

export type FieldErrors = Partial<Record<keyof ContactPayload, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Shared validation — runs in the browser and again on the server. */
export function validateContact(p: Partial<ContactPayload>): FieldErrors {
  const e: FieldErrors = {};
  if (!p.name || p.name.trim().length < 2) e.name = "Please enter your name.";
  if (p.name && p.name.length > 120) e.name = "Name is too long.";
  if (!p.email || !EMAIL.test(p.email.trim())) e.email = "Please enter a valid email address.";
  if (!p.category || !(PROJECT_CATEGORIES as readonly string[]).includes(p.category)) e.category = "Choose the option that fits best — “Not sure yet” is fine.";
  if (!p.description || p.description.trim().length < 20) e.description = "A couple of sentences help us prepare — at least 20 characters.";
  if (p.description && p.description.length > 5000) e.description = "Please keep it under 5,000 characters.";
  if (p.company && p.company.length > 160) e.company = "Company name is too long.";
  return e;
}

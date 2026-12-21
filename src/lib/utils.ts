import { LOCALE, type Lang } from "@/i18n/config";

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[`*_~]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatDate(iso: string, lang: Lang) {
  return new Date(iso + "T00:00:00Z").toLocaleDateString(LOCALE[lang], {
    day: "numeric",
    month: lang === "en" ? "short" : "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** 18420 → "€18,420" / "18.420 €" / "18 420 €" */
export const euro = (n: number, lang: Lang, digits = 0) => n.toLocaleString(LOCALE[lang], { style: "currency", currency: "EUR", minimumFractionDigits: digits, maximumFractionDigits: digits });

export function pad(n: number, size = 2) {
  return String(n).padStart(size, "0");
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Deterministic PRNG so sample datasets render identically on server and client. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

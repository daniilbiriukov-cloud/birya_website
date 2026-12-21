/** Languages of the site. English lives at the root (/about), the others under their code (/sl/about, /ru/about). */
export const LANGS = ["en", "sl", "ru"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";
/** Languages served by app/[lang]. */
export const PREFIXED = ["sl", "ru"] as const satisfies readonly Lang[];

export const LANG_NAME: Record<Lang, string> = { en: "English", sl: "Slovenščina", ru: "Русский" };
export const LOCALE: Record<Lang, string> = { en: "en-GB", sl: "sl-SI", ru: "ru-RU" };

/** The same text in every language. A missing translation is a type error. */
export type Localized<T> = Record<Lang, T>;

export const isLang = (v: string | undefined): v is Lang => (LANGS as readonly string[]).includes(v ?? "");

/** "/sl/about" → { lang: "sl", path: "/about" } */
export function splitPath(pathname: string): { lang: Lang; path: string } {
  const [, first, ...rest] = pathname.split("/");
  const lang = PREFIXED.find((l) => l === first);
  return lang ? { lang, path: `/${rest.join("/")}` } : { lang: DEFAULT_LANG, path: pathname || "/" };
}

/** Address of a page in a language: localPath("sl", "/about") → "/sl/about". External links and #anchors stay as they are. */
export function localPath(lang: Lang, href: string): string {
  if (lang === DEFAULT_LANG || !href.startsWith("/") || href.startsWith("//")) return href;
  return href === "/" ? `/${lang}` : `/${lang}${href.startsWith("/#") ? href.slice(1) : href}`;
}

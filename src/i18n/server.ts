import "server-only";
import { cache } from "react";
import { DEFAULT_LANG, type Lang, type Localized } from "./config";

/** Language of the page being rendered: every page sets it first, server components below read it. */
const current = cache((): { lang: Lang } => ({ lang: DEFAULT_LANG }));

export const setLang = (lang: Lang) => {
  current().lang = lang;
  return lang;
};
export const getLang = () => current().lang;

/** Texts of a server component: `const t = getT(TEXT)` where TEXT = { en, sl, ru }. */
export const getT = <T,>(text: Localized<T>): T => text[getLang()];

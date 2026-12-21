"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { DEFAULT_LANG, splitPath, type Lang, type Localized } from "./config";

const LangContext = createContext<Lang>(DEFAULT_LANG);

export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** For the 404 page, one document for every address: the language comes from the address itself. */
export function AddressLangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(DEFAULT_LANG);
  useEffect(() => {
    const l = splitPath(window.location.pathname).lang;
    setLang(l);
    document.documentElement.lang = l;
  }, []);
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Texts of a client component: `const t = useT(TEXT)` where TEXT = { en, sl, ru }. */
export const useT = <T,>(text: Localized<T>): T => text[useContext(LangContext)];

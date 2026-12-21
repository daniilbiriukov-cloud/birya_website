import type { Metadata } from "next";
import { fontVariables } from "@/app/fonts";
import { AddressLangProvider, LangProvider } from "@/i18n/client";
import { pageMeta } from "@/i18n/metadata";
import { setLang } from "@/i18n/server";
import { DEFAULT_LANG, type Lang } from "@/i18n/config";
import { loaderBootScript, themeBootScript } from "@/lib/boot-scripts";
import { site, siteText } from "@/data/site";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Loader } from "./Loader";
import { SmoothScroll } from "./SmoothScroll";
import "@/styles/globals.css";

const SKIP = { en: "Skip to content", sl: "Preskoči na vsebino", ru: "Перейти к содержанию" };

/** Everything around a page. Both root layouts, app/(en) and app/[lang], render it, and so does the 404 page (without `lang`). */
export function Shell({ lang: known, children }: { lang?: Lang; children: React.ReactNode }) {
  const lang = setLang(known ?? DEFAULT_LANG);
  const body = (
    <>
      <a href="#main" className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-fg px-4 py-2 text-sm text-bg focus:translate-y-0">
        {SKIP[lang]}
      </a>
      <div className="backdrop" aria-hidden />
      <Loader />
      <SmoothScroll />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
  return (
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript + loaderBootScript }} />
        <noscript>
          <style>{`.site-loader{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        {known ? <LangProvider lang={known}>{body}</LangProvider> : <AddressLangProvider>{body}</AddressLangProvider>}
      </body>
    </html>
  );
}

/** Metadata shared by all pages of a language. */
export function rootMeta(lang: Lang): Metadata {
  const t = siteText[lang];
  return {
    metadataBase: new URL(site.url),
    ...pageMeta(lang, "/", { title: { default: t.title, template: "%s — BIRYA®" }, description: t.description, openGraph: { title: t.title } }),
    applicationName: "BIRYA",
    authors: [{ name: site.founder.name }],
    creator: site.founder.name,
    keywords: ["AI agents", "Microsoft Dynamics 365 Business Central", "ERP integration", "API integration", "Power BI", "business intelligence", "data engineering", "process automation", "technology consultancy Europe"],
    twitter: { card: "summary_large_image" }, // title, text and picture come from openGraph
  };
}

import type { Metadata } from "next";
import { siteText } from "@/data/site";
import { DEFAULT_LANG, LANGS, LOCALE, localPath, type Lang } from "./config";

/** Title, description, share picture (made by scripts/share-images.mjs) and the links between the language versions of a page. */
export function pageMeta(lang: Lang, path: string, m: { title?: Metadata["title"]; description?: string; openGraph?: Metadata["openGraph"] }): Metadata {
  return {
    ...m,
    alternates: {
      canonical: localPath(lang, path),
      languages: { ...Object.fromEntries(LANGS.map((l) => [l, localPath(l, path)])), "x-default": localPath(DEFAULT_LANG, path) },
    },
    openGraph: {
      type: "website",
      siteName: "BIRYA",
      locale: LOCALE[lang].replace("-", "_"),
      url: localPath(lang, path),
      images: [{ url: `/og/${lang}.jpg`, width: 1200, height: 630, alt: siteText[lang].title }],
      ...(m.description ? { description: m.description } : {}),
      ...m.openGraph,
    },
  };
}

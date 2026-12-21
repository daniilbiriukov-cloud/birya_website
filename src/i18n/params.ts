import { notFound } from "next/navigation";
import { isLang, type Lang } from "./config";

export type LangParams = { params: Promise<{ lang: string }> };
export type LangSlugParams = { params: Promise<{ lang: string; slug: string }> };
export type SlugParams = { params: Promise<{ slug: string }> };

/** Language of a route under app/[lang]. */
export async function langOf(params: Promise<{ lang: string }>): Promise<Lang> {
  const { lang } = await params;
  return isLang(lang) ? lang : notFound();
}

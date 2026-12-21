import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { projectSlugs } from "@/data/projects";
import { DEFAULT_LANG, LANGS, localPath, type Lang } from "@/i18n/config";
import { getArticles } from "@/lib/articles";

export const dynamic = "force-static";

/** Every page in every language, each entry pointing at its other language versions. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const at = (lang: Lang, path: string) => base + localPath(lang, path).replace(/^\/$/, "");
  const now = new Date("2026-12-21");
  const pages: Array<{ path: string; lastModified: Date; priority: number }> = [
    ...["/", "/solutions", "/work", "/about", "/journal", "/contact", "/brand"].map((path) => ({ path, lastModified: now, priority: path === "/" ? 1 : 0.7 })),
    ...projectSlugs.map((slug) => ({ path: `/work/${slug}`, lastModified: now, priority: 0.8 })),
    ...(await getArticles(DEFAULT_LANG)).map((a) => ({ path: `/journal/${a.slug}`, lastModified: new Date(a.date), priority: 0.6 })),
  ];
  return pages.flatMap(({ path, ...rest }) =>
    LANGS.map((lang) => ({
      url: at(lang, path),
      ...rest,
      alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, at(l, path)])) },
    })),
  );
}

import type { MetadataRoute } from "next";
import { site } from "@/data/site";
import { projects } from "@/data/projects";
import { experiments } from "@/data/lab";
import { getArticles } from "@/lib/articles";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = site.url.replace(/\/$/, "");
  const now = new Date("2026-12-18");
  const statics = ["", "/solutions", "/work", "/about", "/journal", "/contact", "/lab", "/lab/journal", "/brand"].map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const articles = (await getArticles()).map((a) => ({ url: `${base}/journal/${a.slug}`, lastModified: new Date(a.date), priority: 0.6 }));
  return [
    ...statics,
    ...projects.map((p) => ({ url: `${base}/work/${p.slug}`, lastModified: now, priority: 0.8 })),
    ...experiments.map((e) => ({ url: `${base}/lab/${e.slug}`, lastModified: now, priority: 0.6 })),
    ...articles,
  ];
}

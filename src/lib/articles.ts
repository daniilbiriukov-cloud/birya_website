import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { DEFAULT_LANG, type Lang } from "@/i18n/config";
import { slugify } from "./utils";

/** English articles are the originals; a translation has the same file name in src/content/<lang>/articles. */
const ORIGINALS = path.join(process.cwd(), "src/content/articles");
const fileOf = (lang: Lang, slug: string) => (lang === DEFAULT_LANG ? path.join(ORIGINALS, `${slug}.mdx`) : path.join(process.cwd(), "src/content", lang, "articles", `${slug}.mdx`));
/** Text of an article in a language. Until it is translated, the English original stands in. */
const read = (lang: Lang, slug: string) => fs.readFile(fileOf(lang, slug), "utf8").catch(() => fs.readFile(fileOf(DEFAULT_LANG, slug), "utf8"));

export type ArticleMeta = {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  tags: string[];
  readingTime: number;
  words: number;
};

export type Heading = { id: string; text: string; level: 2 | 3 };

function parseFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) throw new Error("Article is missing frontmatter");
  const data: Record<string, string | string[]> = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    let v = kv[2].trim();
    if (v.startsWith("[") && v.endsWith("]")) {
      data[kv[1]] = v
        .slice(1, -1)
        .split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else {
      v = v.replace(/^["']|["']$/g, "");
      data[kv[1]] = v;
    }
  }
  return { data, body: raw.slice(m[0].length) };
}

const stripCode = (s: string) => s.replace(/```[\s\S]*?```/g, "");

function toMeta(slug: string, raw: string): { meta: ArticleMeta; body: string } {
  const { data, body } = parseFrontmatter(raw);
  const words = stripCode(body).replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return {
    body,
    meta: {
      slug,
      title: String(data.title),
      date: String(data.date),
      category: String(data.category ?? "Field notes"),
      excerpt: String(data.excerpt ?? ""),
      tags: Array.isArray(data.tags) ? data.tags : [],
      words,
      readingTime: Math.max(1, Math.round(words / 220)),
    },
  };
}

export const articleSlugs = async () => (await fs.readdir(ORIGINALS)).filter((f) => f.endsWith(".mdx")).map((f) => f.replace(/\.mdx$/, ""));

export async function getArticles(lang: Lang): Promise<ArticleMeta[]> {
  const metas = await Promise.all((await articleSlugs()).map(async (slug) => toMeta(slug, await read(lang, slug)).meta));
  return metas.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getArticle(lang: Lang, slug: string) {
  try {
    const raw = await read(lang, slug);
    const { meta, body } = toMeta(slug, raw);
    const headings: Heading[] = [];
    for (const m of stripCode(body).matchAll(/^(##|###)\s+(.+)$/gm)) {
      const text = m[2].replace(/[`*_]/g, "").trim();
      headings.push({ id: slugify(text), text, level: m[1].length as 2 | 3 });
    }
    return { meta, body, headings };
  } catch {
    return null;
  }
}

export async function getRelated(lang: Lang, slug: string, n = 3) {
  const all = await getArticles(lang);
  const current = all.find((a) => a.slug === slug);
  return all
    .filter((a) => a.slug !== slug)
    .map((a) => ({ a, score: (current ? a.tags.filter((t) => current.tags.includes(t)).length : 0) + (a.category === current?.category ? 1 : 0) }))
    .sort((x, y) => y.score - x.score || y.a.date.localeCompare(x.a.date))
    .slice(0, n)
    .map((x) => x.a);
}

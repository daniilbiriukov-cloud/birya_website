import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import { slugify } from "./utils";

const DIR = path.join(process.cwd(), "src/content/articles");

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

export async function getArticles(): Promise<ArticleMeta[]> {
  const files = (await fs.readdir(DIR)).filter((f) => f.endsWith(".mdx"));
  const metas = await Promise.all(
    files.map(async (f) => toMeta(f.replace(/\.mdx$/, ""), await fs.readFile(path.join(DIR, f), "utf8")).meta),
  );
  return metas.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getArticle(slug: string) {
  try {
    const raw = await fs.readFile(path.join(DIR, `${slug}.mdx`), "utf8");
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

export async function getRelated(slug: string, n = 3) {
  const all = await getArticles();
  const current = all.find((a) => a.slug === slug);
  return all
    .filter((a) => a.slug !== slug)
    .map((a) => ({ a, score: (current ? a.tags.filter((t) => current.tags.includes(t)).length : 0) + (a.category === current?.category ? 1 : 0) }))
    .sort((x, y) => y.score - x.score || y.a.date.localeCompare(x.a.date))
    .slice(0, n)
    .map((x) => x.a);
}

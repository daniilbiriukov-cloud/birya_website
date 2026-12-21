import type { ReactNode } from "react";
import { Code } from "@/components/ui/Code";
import { FlowSteps } from "@/components/ui/FlowSteps";
import Link from "@/i18n/Link";
import { getT } from "@/i18n/server";
import { slugify } from "@/lib/utils";

const NOTE = { en: "Note", sl: "Opomba", ru: "Заметка" };

function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object" && "props" in node) return textOf((node as { props: { children?: ReactNode } }).props.children);
  return "";
}

function H2({ children }: { children?: ReactNode }) {
  const id = slugify(textOf(children));
  return (
    <h2 id={id} className="group/h">
      <a href={`#${id}`} className="!no-underline !text-inherit">
        {children}
        <span className="ml-3 text-[0.8em] text-subtle opacity-0 transition-opacity group-hover/h:opacity-100">#</span>
      </a>
    </h2>
  );
}

function H3({ children }: { children?: ReactNode }) {
  return <h3 id={slugify(textOf(children))}>{children}</h3>;
}

type PreProps = { children?: { props?: { className?: string; children?: string; title?: string } } };

async function Pre(props: PreProps) {
  const codeEl = props.children?.props;
  const lang = codeEl?.className?.replace("language-", "") ?? "text";
  const code = typeof codeEl?.children === "string" ? codeEl.children : textOf(codeEl?.children as ReactNode);
  return <Code code={code} lang={lang} title={`example.${EXT[lang] ?? "txt"}`} className="not-prose my-8" />;
}

const EXT: Record<string, string> = { python: "py", typescript: "ts", json: "json", al: "al", sql: "sql", dax: "dax", powerquery: "pq", http: "http", bash: "sh", yaml: "yml" };

/** Architecture diagram for articles: a labelled flow of steps (shares the site's FlowSteps). */
function FlowDiagram({ steps, caption, highlight }: { steps: string[]; caption?: string; highlight?: number[] }) {
  return (
    <div className="not-prose my-10">
      <FlowSteps steps={steps} caption={caption} highlight={highlight} />
    </div>
  );
}

function Callout({ title, children }: { title?: string; children?: ReactNode }) {
  return (
    <aside className="my-8 rounded-2xl border border-accent/30 bg-accent-soft p-6 text-[0.98rem]">
      <p className="mb-2 text-[0.875rem] font-semibold text-accent">{title ?? getT(NOTE)}</p>
      <div className="space-y-3 text-fg2">{children}</div>
    </aside>
  );
}

/** Links inside the site stay in the language of the article. */
const A = ({ href = "", children }: { href?: string; children?: ReactNode }) => <Link href={href}>{children}</Link>;

/** The one sentence of a section worth remembering. Use sparingly: about one per section. */
function Key({ children }: { children?: ReactNode }) {
  return <span className="key">{children}</span>;
}

export const mdxComponents = { h2: H2, h3: H3, pre: Pre, a: A, FlowDiagram, Callout, Key };

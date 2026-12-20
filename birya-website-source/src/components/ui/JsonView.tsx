"use client";
import { cn } from "@/lib/utils";

const TOKEN = /("(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

/** Tiny client-side JSON colouriser for dynamic payloads (static code uses Shiki). */
export function JsonView({ value, className, label }: { value: unknown; className?: string; label?: string }) {
  const text = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  const parts: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    if (m.index > last) parts.push(<span key={i++} className="text-subtle">{text.slice(last, m.index)}</span>);
    const tok = m[0];
    let cls = "text-warm";
    if (tok.startsWith('"')) cls = m[3] ? "text-fg" : "text-accent";
    else if (/true|false/.test(tok)) cls = "text-positive";
    else if (tok === "null") cls = "text-muted";
    parts.push(
      <span key={i++} className={cls}>
        {tok}
      </span>,
    );
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(<span key={i++} className="text-subtle">{text.slice(last)}</span>);
  return (
    <pre
      className={cn("thin-scroll overflow-auto font-mono text-[0.75rem] leading-relaxed", className)}
      aria-label={label}
      tabIndex={0}
      data-lenis-prevent
    >
      <code>{parts}</code>
    </pre>
  );
}

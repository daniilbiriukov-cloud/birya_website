import { highlight } from "@/lib/shiki";
import { CopyButton } from "./CopyButton";
import { cn } from "@/lib/utils";

type Props = {
  code: string;
  lang?: string;
  title?: string;
  numbers?: boolean;
  className?: string;
};

const LANG_LABEL: Record<string, string> = {
  al: "AL · Business Central",
  json: "JSON",
  python: "Python",
  typescript: "TypeScript",
  tsx: "TSX",
  sql: "SQL",
  dax: "DAX",
  powerquery: "Power Query M",
  http: "HTTP",
  bash: "Shell",
  yaml: "YAML",
};

/** Server-rendered, Shiki-highlighted code block. */
export async function Code({ code, lang = "text", title, numbers = false, className }: Props) {
  const clean = code.replace(/^\n+|\s+$/g, "");
  const html = await highlight(clean, lang);
  return (
    <figure className={cn("code-block group/code relative overflow-hidden rounded-xl border border-line bg-elevated", className)} data-numbers={numbers}>
      <figcaption className="flex items-center justify-between gap-4 border-b border-line bg-sunken/60 px-4 py-2.5">
        <span className="truncate font-mono text-[0.75rem] text-fg2">{title ?? "snippet"}</span>
        <span className="flex items-center gap-3">
          <span className="text-[0.75rem] text-muted">{LANG_LABEL[lang] ?? lang}</span>
          <CopyButton text={clean} />
        </span>
      </figcaption>
      <div className="thin-scroll" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}

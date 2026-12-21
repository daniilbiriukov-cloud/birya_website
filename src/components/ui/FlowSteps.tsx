import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** A simple left-to-right flow of named steps. Wraps on narrow screens instead of scrolling. */
export function FlowSteps({ steps, caption, highlight = [] }: { steps: string[]; caption?: string; highlight?: number[] }) {
  return (
    <figure>
      <ol className="flex flex-wrap items-center gap-y-3 rounded-2xl border border-line bg-sunken/50 p-4 sm:p-5">
        {steps.map((s, i) => (
          <li key={s + i} className="flex items-center">
            <span
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-[0.875rem] font-medium shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
                highlight.includes(i) ? "border-accent-fill bg-accent-soft text-fg" : "border-line bg-elevated text-fg2",
              )}
            >
              <span className={cn("flex size-5 items-center justify-center rounded-full text-[0.6875rem] tabular-nums", highlight.includes(i) ? "bg-accent-fill text-on-accent" : "bg-sunken text-muted")}>
                {i + 1}
              </span>
              {s}
            </span>
            {i < steps.length - 1 && <ChevronRight size={16} className="mx-1.5 shrink-0 text-subtle" aria-hidden />}
          </li>
        ))}
      </ol>
      {caption && <figcaption className="mt-3 text-[0.8125rem] text-muted">{caption}</figcaption>}
    </figure>
  );
}

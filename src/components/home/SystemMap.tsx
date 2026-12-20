"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const NODES = [
  {
    id: "AI",
    name: "Intelligence",
    line: "Models that reason over business context — and only act through approved tools.",
    detail: ["LLM tool calling", "MCP servers", "Approval gates", "Evaluation sets"],
    href: "/solutions#agents",
  },
  {
    id: "ERP",
    name: "Systems of record",
    line: "The operational core. Extended cleanly, integrated deliberately, never forked.",
    detail: ["Business Central", "AL extensions", "API pages", "Job Queue"],
    href: "/solutions#erp",
  },
  {
    id: "API",
    name: "Contracts",
    line: "One reliable language between platforms — versioned, authenticated, observable.",
    detail: ["REST / OData v4", "OAuth 2.0", "Webhooks", "Canonical events"],
    href: "/solutions#integration",
  },
  {
    id: "DATA",
    name: "Foundations",
    line: "Pipelines and models that make analytics and AI trustworthy, not just possible.",
    detail: ["ELT pipelines", "Quality gates", "Star schemas", "Semantic models"],
    href: "/solutions#data",
  },
  {
    id: "AUTOMATION",
    name: "Execution",
    line: "Processes that run themselves — with people kept on the decisions that matter.",
    detail: ["Document AI", "Validation rules", "Routing policies", "Audit trails"],
    href: "/solutions#process",
  },
];

// Display order: top of the stack (what people touch) to the bottom (what everything stands on).
const ORDER = ["AI", "AUTOMATION", "API", "ERP", "DATA"];
const PLAIN: Record<string, { title: string; who: string }> = {
  AI: { title: "AI assistants & agents", who: "What people talk to" },
  AUTOMATION: { title: "Automated processes", who: "What runs on its own" },
  API: { title: "Integrations", who: "How systems talk" },
  ERP: { title: "ERP & business systems", who: "Where the business runs" },
  DATA: { title: "Data foundations", who: "What everything stands on" },
};

/** The capabilities as one layered system — select a layer to see what it does. */
export function SystemMap() {
  const layers = ORDER.map((id) => NODES.find((n) => n.id === id)!);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  const node = layers[active];

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
      <div className="lg:col-span-7">
        <ol className="relative space-y-2.5" aria-label="BIRYA capability layers">
          {layers.map((n, i) => {
            const on = i === active;
            return (
              <li key={n.id} style={{ paddingInline: `${(reduced ? 0 : Math.abs(i - 2)) * 2.5}%` }}>
                <button
                  type="button"
                  aria-pressed={on}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => setActive(i)}
                  className={cn(
                    "group/l grid w-full grid-cols-[2rem_1fr_auto] items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-[background-color,border-color,box-shadow,transform] duration-500 ease-[var(--ease-expo)]",
                    on ? "border-fg bg-fg text-bg shadow-[var(--shadow-lg)]" : "border-line bg-elevated hover:border-line-strong",
                  )}
                >
                  <span className={cn("text-[0.8125rem] tabular-nums", on ? "text-bg/60" : "text-subtle")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <span className="block text-[1rem] font-semibold tracking-[-0.01em]">{PLAIN[n.id].title}</span>
                    <span className={cn("block text-[0.8125rem]", on ? "text-bg/65" : "text-muted")}>{PLAIN[n.id].who}</span>
                  </span>
                  <ArrowRight size={16} className={cn("transition-all duration-300", on ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0 group-hover/l:opacity-60")} />
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="lg:col-span-5">
        <p className="eyebrow mb-5">Layer {active + 1} of {layers.length}</p>
        <AnimatePresence mode="wait">
          <motion.div
            key={node.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            aria-live="polite"
          >
            <h3 className="display-md">{PLAIN[node.id].title}</h3>
            <p className="mt-5 max-w-md text-[1.125rem] leading-relaxed text-fg2">{node.line}</p>
            <ul className="mt-7 flex flex-wrap gap-2">
              {node.detail.map((d) => (
                <li key={d} className="rounded-full border border-line bg-elevated px-3 py-1.5 text-[0.8125rem] text-fg2">
                  {d}
                </li>
              ))}
            </ul>
            <Link href={node.href} className="group/l mt-8 inline-flex items-center gap-2 text-[0.9375rem] font-medium">
              <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/l:border-fg">Explore this capability</span>
              <ArrowRight size={15} className="transition-transform duration-300 group-hover/l:translate-x-1" />
            </Link>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

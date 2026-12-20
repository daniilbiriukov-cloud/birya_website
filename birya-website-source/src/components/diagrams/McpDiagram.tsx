import { ArrowRight, Bot, Database, KeyRound, MessagesSquare, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { icon: MessagesSquare, title: "Where people ask", text: "A chat window, Microsoft Teams or the ERP itself.", tech: "MCP host", link: "asks the model" },
  { icon: Bot, title: "The assistant", text: "Understands the question, picks a tool and writes the answer.", tech: "LLM + MCP client", link: "requests a tool" },
  { icon: Wrench, title: "Approved tools", text: "A short list of typed tools. Anything that writes data needs your approval.", tech: "MCP server", link: "checks access", strong: true },
  { icon: KeyRound, title: "Permission check", text: "A dedicated identity with the least privilege the tools need.", tech: "Microsoft Entra ID", link: "reads data" },
  { icon: Database, title: "Business Central", text: "Standard API endpoints — orders, customers, items.", tech: "API v2.0 · OData v4" },
];

/** How an assistant reaches ERP data through MCP — a left-to-right flow that stacks on small screens. */
export function McpDiagram() {
  return (
    <figure className="rounded-2xl border border-line bg-sunken/50 p-4 sm:p-6">
      <ol className="grid grid-cols-1 gap-3 lg:grid-cols-5 lg:gap-6">
        {STEPS.map((s, i) => (
          <li key={s.title} className="relative flex flex-col lg:flex-row lg:items-stretch">
            <div className={cn("flex flex-1 flex-col rounded-xl border bg-elevated p-4", s.strong ? "border-fg/30 shadow-[0_0_0_3px_color-mix(in_oklab,var(--fg)_6%,transparent)]" : "border-line")}>
              <span className={cn("mb-3 flex size-8 items-center justify-center rounded-lg", s.strong ? "bg-fg text-bg" : "bg-sunken text-fg2")}>
                <s.icon size={16} />
              </span>
              <p className="text-[0.9375rem] font-semibold leading-snug tracking-[-0.01em]">{s.title}</p>
              <p className="mt-1.5 flex-1 text-[0.8125rem] leading-relaxed text-fg2">{s.text}</p>
              <p className="mt-3 text-[0.75rem] text-muted">{s.tech}</p>
            </div>
            {s.link && (
              <div className="flex items-center justify-center gap-2 py-1.5 text-[0.75rem] text-muted lg:w-0 lg:flex-col lg:py-0" aria-hidden>
                <span className="lg:absolute lg:right-0 lg:top-1/2 lg:z-[1] lg:flex lg:size-6 lg:-translate-y-1/2 lg:translate-x-6 lg:items-center lg:justify-center lg:rounded-full lg:border lg:border-line lg:bg-elevated">
                  <ArrowRight size={13} className="rotate-90 lg:rotate-0" />
                </span>
                <span className="lg:hidden">{s.link}</span>
              </div>
            )}
          </li>
        ))}
      </ol>
      <figcaption className="mt-5 text-center text-[0.8125rem] text-muted">
        The model never holds credentials or calls the ERP directly — it can only ask for the tools the server offers.
      </figcaption>
    </figure>
  );
}

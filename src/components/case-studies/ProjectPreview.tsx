import type { DemoId } from "@/data/projects";
import { cn } from "@/lib/utils";

/** Realistic, theme-aware miniature of each case study's software — HTML/CSS only. */
export function Window({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-line bg-elevated shadow-[var(--shadow-md)]", className)}>
      <div className="flex items-center gap-2 border-b border-line bg-sunken/70 px-3 py-2">
        <span className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="size-1.5 rounded-full bg-line-strong" />
          ))}
        </span>
        <span className="ml-1 truncate text-[0.6875rem] font-medium text-fg2">{title}</span>
      </div>
      <div className="p-3 text-[0.6875rem] leading-tight">{children}</div>
    </div>
  );
}

export const Pill = ({ tone, children }: { tone: "ok" | "warn" | "neutral"; children: React.ReactNode }) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[0.625rem] font-medium",
      tone === "ok" && "bg-positive/10 text-positive",
      tone === "warn" && "bg-caution-soft text-caution",
      tone === "neutral" && "bg-sunken text-muted",
    )}
  >
    <span className={cn("size-1 rounded-full", tone === "ok" ? "bg-positive" : tone === "warn" ? "bg-caution" : "bg-subtle")} />
    {children}
  </span>
);

function ImportPreview() {
  const rows: Array<[string, string, "ok" | "warn" | "neutral", string]> = [
    ["CUST-101", "Pohorje Systems", "ok", "Imported"],
    ["CUST-102", "Koper Freight", "warn", "Error"],
    ["CUST-103", "Bled Analytics", "ok", "Imported"],
    ["CUST-104", "Drava Tech", "neutral", "Pending"],
  ];
  return (
    <Window title="Business Central · Customer imports">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_8.5rem]">
        <div className="min-w-0">
          <div className="mb-2 flex gap-1.5">
            <span className="rounded-md bg-fg px-2 py-1 text-[0.625rem] text-bg">Process</span>
            <span className="rounded-md border border-line px-2 py-1 text-[0.625rem] text-fg2">Re-queue</span>
          </div>
          {rows.map(([id, n, t, l]) => (
            <div key={id} className="flex items-center justify-between gap-2 border-b border-line py-1.5 last:border-0">
              <span className="w-14 font-mono text-[0.625rem] text-muted">{id}</span>
              <span className="flex-1 truncate text-fg">{n}</span>
              <Pill tone={t}>{l}</Pill>
            </div>
          ))}
        </div>
        <div className="hidden rounded-lg border border-line bg-sunken/60 p-2 sm:block">
          <p className="font-medium text-fg">Why it failed</p>
          <p className="mt-1 text-[0.625rem] leading-snug text-muted">VAT number HR123… is not a valid Slovenian format (SI + 8 digits).</p>
          <p className="mt-2 text-[0.625rem] text-accent">Correct & re-queue →</p>
        </div>
      </div>
    </Window>
  );
}

function AssistantPreview() {
  return (
    <Window title="ERP Assistant">
      <div className="space-y-2">
        <div className="ml-auto w-fit max-w-[75%] rounded-2xl rounded-br-md bg-fg px-2.5 py-1.5 text-bg">Latest orders for customer 10000?</div>
        <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-sunken/60 px-2.5 py-2 text-fg">
          <p>Northgate Supplies has 4 recent orders. The latest is open at €18,420.</p>
          <div className="mt-1.5 overflow-hidden rounded-md border border-line bg-elevated">
            {[
              ["SO-104582", "Open", "€18,420"],
              ["SO-104571", "Released", "€7,310"],
            ].map(([a, b, c]) => (
              <div key={a} className="flex justify-between border-b border-line px-2 py-1 text-[0.625rem] last:border-0">
                <span className="font-mono text-muted">{a}</span>
                <span className="text-fg2">{b}</span>
                <span className="text-fg">{c}</span>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[0.5625rem] text-muted">Source: Sales orders · read-only</p>
        </div>
        <div className="flex items-center justify-between rounded-full border border-line px-2.5 py-1.5 text-muted">
          Ask about orders, stock, invoices…<span className="size-3.5 rounded-full bg-fg" />
        </div>
      </div>
    </Window>
  );
}

function DashboardPreview() {
  const pts = [32, 36, 34, 41, 44, 43, 49, 52, 50, 57, 61, 64];
  const prev = [30, 31, 33, 34, 36, 37, 39, 41, 42, 45, 47, 49];
  const toD = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${(i / 11) * 200} ${70 - v}`).join(" ");
  return (
    <Window title="Business Performance Overview">
      <div className="grid grid-cols-3 gap-1.5">
        {[
          ["Revenue", "€50.7M", "+8.5%", true],
          ["Gross margin", "48.8%", "+1.1 pts", true],
          ["Op. costs", "€43.7M", "+6.5%", false],
        ].map(([k, v, d, good]) => (
          <div key={k as string} className="rounded-lg border border-line p-1.5">
            <p className="text-[0.5625rem] text-muted">{k}</p>
            <p className="mt-0.5 text-[0.8125rem] font-semibold text-fg">{v}</p>
            <p className={good ? "text-[0.5625rem] text-positive" : "text-[0.5625rem] text-negative"}>{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-lg border border-line p-1.5">
        <p className="mb-1 text-[0.5625rem] font-medium text-fg">Monthly revenue vs previous year</p>
        <svg viewBox="0 0 200 72" className="h-16 w-full" preserveAspectRatio="none" aria-hidden>
          {[18, 36, 54].map((y) => (
            <line key={y} x1="0" x2="200" y1={y} y2={y} stroke="var(--viz-grid)" />
          ))}
          <path d={toD(prev)} fill="none" stroke="var(--viz-context)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          <path d={toD(pts)} fill="none" stroke="var(--viz-1)" strokeWidth="1.8" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </Window>
  );
}

function EcosystemPreview() {
  const nodes = [
    ["CRM", "12%", "18%"],
    ["ERP", "88%", "18%"],
    ["HR system", "12%", "82%"],
    ["Finance", "88%", "82%"],
  ];
  return (
    <Window title="Integration map">
      <div className="relative h-36">
        <svg className="absolute inset-0 h-full w-full" aria-hidden>
          {nodes.map(([n, x, y]) => (
            <line key={n} x1={x} y1={y} x2="50%" y2="50%" stroke="var(--line-strong)" strokeDasharray="3 3" />
          ))}
        </svg>
        {nodes.map(([n, x, y]) => (
          <span key={n} className="absolute -translate-x-1/2 -translate-y-1/2 rounded-md border border-line bg-elevated px-2 py-1 text-fg shadow-[var(--shadow-sm)]" style={{ left: x, top: y }}>
            {n}
          </span>
        ))}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-fg px-2.5 py-1.5 text-center text-bg">
          Integration
          <br />
          <span className="text-[0.5625rem] opacity-70">2 delivered · 0 failed</span>
        </span>
      </div>
    </Window>
  );
}

function WorkflowPreview() {
  return (
    <Window title="Invoice review">
      <div className="grid grid-cols-[6.5rem_1fr] gap-2.5">
        <div className="rounded-md border border-line bg-sunken/60 p-2">
          <p className="font-semibold text-fg">INVOICE</p>
          <p className="text-[0.5625rem] text-muted">Velta Metals d.d.</p>
          {[80, 60, 70, 45].map((w, i) => (
            <div key={i} className="mt-1.5 h-1 rounded bg-line-strong" style={{ width: `${w}%` }} />
          ))}
          <p className="mt-2 text-right font-semibold text-fg">€4,920.00</p>
        </div>
        <div className="space-y-1.5">
          {[
            ["Supplier", "Velta Metals", 0.99],
            ["Total", "€4,920.00", 0.98],
            ["PO number", "PO-20918", 0.96],
            ["Due date", "11 Jan 2027", 0.71],
          ].map(([k, v, c]) => (
            <div key={String(k)} className="grid grid-cols-[3.6rem_1fr_2rem] items-center gap-1.5">
              <span className="text-muted">{k}</span>
              <span className="truncate text-fg">{v}</span>
              <span className={cn("text-right font-mono text-[0.5625rem]", Number(c) < 0.9 ? "text-caution" : "text-muted")}>{Number(c).toFixed(2)}</span>
            </div>
          ))}
          <div className="flex gap-1.5 pt-1">
            <span className="rounded-md bg-fg px-2 py-1 text-bg">Approve</span>
            <span className="rounded-md border border-line px-2 py-1 text-fg2">Edit</span>
          </div>
        </div>
      </div>
    </Window>
  );
}

function PipelinePreview() {
  const steps = [
    ["Collect", "1,248"],
    ["Clean", "1,247"],
    ["Model", "1,247"],
    ["Report", "Fresh 4 min"],
  ];
  return (
    <Window title="Data pipeline · nightly run">
      <div className="flex items-stretch gap-1.5">
        {steps.map(([s, v], i) => (
          <div key={s} className="flex flex-1 items-center gap-1.5">
            <div className="flex-1 rounded-lg border border-line p-2">
              <p className="text-[0.5625rem] text-muted">{String(i + 1).padStart(2, "0")}</p>
              <p className="font-medium text-fg">{s}</p>
              <p className="mt-1 text-[0.5625rem] text-fg2">{v}</p>
            </div>
            {i < steps.length - 1 && <span className="text-subtle">→</span>}
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between rounded-lg bg-caution-soft px-2.5 py-1.5 text-caution">
        <span>1 record held back · unknown country code “XX”</span>
        <span className="font-medium">Review</span>
      </div>
      <div className="mt-2 flex gap-1">
        {Array.from({ length: 24 }, (_, i) => (
          <span key={i} className={cn("h-3 flex-1 rounded-sm", i === 17 ? "bg-caution/60" : "bg-positive/30")} />
        ))}
      </div>
      <p className="mt-1 text-[0.5625rem] text-muted">Last 24 runs</p>
    </Window>
  );
}

const MAP: Record<DemoId, () => React.JSX.Element> = {
  import: ImportPreview,
  assistant: AssistantPreview,
  dashboard: DashboardPreview,
  ecosystem: EcosystemPreview,
  workflow: WorkflowPreview,
  pipeline: PipelinePreview,
};

export function ProjectPreview({ demo, className }: { demo: DemoId; className?: string }) {
  const P = MAP[demo];
  return (
    <div className={cn("select-none", className)} aria-hidden>
      <P />
    </div>
  );
}

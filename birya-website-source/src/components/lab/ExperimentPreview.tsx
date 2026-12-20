import type { LabDemoId } from "@/data/lab";
import { Pill, Window } from "@/components/case-studies/ProjectPreview";
import { cn } from "@/lib/utils";

/** A small, realistic product preview per experiment (HTML/SVG only, theme-aware). */
export function ExperimentPreview({ demo }: { demo: LabDemoId }) {
  switch (demo) {
    case "agent":
      return (
        <Window title="Assistant · Business Central (demo)">
          <div className="space-y-2">
            <p className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-fg px-2.5 py-1.5 text-bg">Which customers have overdue balances?</p>
            <div className="max-w-[88%] space-y-1.5 rounded-2xl rounded-bl-md border border-line bg-sunken/60 px-2.5 py-2">
              <p className="flex items-center gap-1 text-[0.5625rem] text-muted">
                <span className="size-1 rounded-full bg-positive" /> Used get_overdue_customers · read-only
              </p>
              <p className="text-fg">Three customers are overdue, €41.2k in total.</p>
              {[
                ["Adriatic Logistics", "€18.4k", "34 days"],
                ["Ljubljana Retail", "€14.1k", "21 days"],
                ["Sava Components", "€8.7k", "12 days"],
              ].map(([n, v, d]) => (
                <p key={n} className="flex justify-between gap-2 border-t border-line pt-1 text-[0.625rem]">
                  <span className="truncate text-fg2">{n}</span>
                  <span className="tabular-nums text-fg">
                    {v} <span className="text-muted">· {d}</span>
                  </span>
                </p>
              ))}
            </div>
          </div>
        </Window>
      );
    case "api":
      return (
        <Window title="Integration map">
          <svg viewBox="0 0 220 112" className="h-[7.25rem] w-full" aria-hidden>
            {[
              [36, 22, "CRM"],
              [36, 90, "Web shop"],
              [184, 22, "Payroll"],
              [184, 90, "Bank"],
            ].map(([x, y, l], i) => (
              <g key={String(l)}>
                <path d={`M${x} ${y} C ${110} ${y}, ${110} ${y}, 110 56`} fill="none" stroke="var(--line-strong)" strokeWidth="1" />
                <circle r="2" fill="var(--viz-1)">
                  <animateMotion dur={`${3 + i * 0.6}s`} repeatCount="indefinite" path={`M${x} ${y} C ${110} ${y}, ${110} ${y}, 110 56`} />
                </circle>
                <rect x={Number(x) - 26} y={Number(y) - 9} width="52" height="18" rx="5" fill="var(--bg-elevated)" stroke="var(--line-strong)" />
                <text x={x} y={Number(y) + 3.5} textAnchor="middle" fill="var(--fg-2)" style={{ fontFamily: "var(--font-sans)", fontSize: 8 }}>
                  {l}
                </text>
              </g>
            ))}
            <rect x="80" y="44" width="60" height="24" rx="7" fill="var(--fg)" />
            <text x="110" y="59" textAnchor="middle" fill="var(--bg)" style={{ fontFamily: "var(--font-sans)", fontSize: 8.5, fontWeight: 600 }}>
              ERP
            </text>
          </svg>
        </Window>
      );
    case "erp":
      return (
        <Window title="Customers · Business Central (demo)">
          <div className="mb-2 flex items-center gap-1.5">
            {["New", "Edit", "Statistics"].map((a, i) => (
              <span key={a} className={cn("rounded-md px-1.5 py-0.5 text-[0.5625rem]", i === 0 ? "bg-fg text-bg" : "border border-line text-fg2")}>
                {a}
              </span>
            ))}
            <span className="ml-auto rounded-md border border-line px-1.5 py-0.5 text-[0.5625rem] text-muted">Search…</span>
          </div>
          <div className="grid grid-cols-[2.6rem_1fr_auto] gap-x-2 border-b border-line pb-1 text-[0.5625rem] text-muted">
            <span>No.</span>
            <span>Name</span>
            <span>Balance</span>
          </div>
          {[
            ["10000", "Adriatic Logistics", "€18,420", true],
            ["20000", "Ljubljana Retail", "€14,050", false],
            ["30000", "Sava Components", "€8,700", false],
            ["40000", "Kras Foods", "€2,310", false],
          ].map(([no, n, b, on]) => (
            <div key={String(no)} className={cn("grid grid-cols-[2.6rem_1fr_auto] gap-x-2 border-b border-line py-1 text-[0.625rem] last:border-0", on && "-mx-1 rounded bg-sunken px-1")}>
              <span className="text-[var(--viz-1)] underline decoration-line-strong underline-offset-2">{no}</span>
              <span className="truncate text-fg2">{n}</span>
              <span className="tabular-nums text-fg">{b}</span>
            </div>
          ))}
        </Window>
      );
    case "data":
      return (
        <Window title="Scenario Planner">
          <div className="mb-2 grid grid-cols-2 gap-1.5">
            {[
              ["Revenue", "€51.9M", "+2.4%"],
              ["Op. margin", "14.6%", "+0.8 pts"],
            ].map(([k, v, d]) => (
              <div key={k} className="rounded-lg border border-line p-1.5">
                <p className="text-[0.5625rem] text-muted">{k}</p>
                <p className="text-[0.8125rem] font-semibold text-fg">{v}</p>
                <p className="text-[0.5625rem] text-positive">{d} vs baseline</p>
              </div>
            ))}
          </div>
          <p className="mb-1 flex justify-between text-[0.5625rem] text-fg2">
            <span>Volume growth</span>
            <span className="font-medium text-fg">+12%</span>
          </p>
          <span className="relative block h-1 rounded-full bg-line">
            <span className="absolute inset-y-0 left-0 w-[63%] rounded-full bg-fg" />
            <span className="absolute left-[63%] top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-fg bg-elevated" />
          </span>
        </Window>
      );
    case "workflow":
      return (
        <Window title="Invoice approval · flow">
          <div className="flex items-center gap-1">
            {[
              ["Invoice", "Trigger"],
              ["Read", "AI step"],
              ["Approve", "Person"],
              ["Post", "ERP"],
            ].map(([t, k], i) => (
              <div key={t} className="flex min-w-0 flex-1 items-center gap-1">
                <div className={cn("min-w-0 flex-1 rounded-lg border px-1.5 py-1.5", i === 2 ? "border-fg/40 bg-sunken" : "border-line bg-elevated")}>
                  <p className="text-[0.5rem] text-muted">{k}</p>
                  <p className="truncate text-[0.625rem] font-medium text-fg">{t}</p>
                </div>
                {i < 3 && <span className="h-px w-1.5 shrink-0 bg-line-strong" aria-hidden />}
              </div>
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between rounded-lg border border-line bg-sunken/60 px-2 py-1.5">
            <span className="text-[0.625rem] text-fg2">Waiting for approval · €2,480.00</span>
            <Pill tone="warn">Needs review</Pill>
          </div>
        </Window>
      );
    case "generative":
      return (
        <Window title="Generative study · Pearl">
          <div className="relative -m-3 h-[8.75rem] overflow-hidden">
            <div
              className="absolute -inset-1/4 animate-[drift_18s_ease-in-out_infinite_alternate]"
              style={{
                background:
                  "radial-gradient(38% 48% at 28% 38%, var(--g-3), transparent 70%), radial-gradient(42% 52% at 72% 58%, var(--g-4), transparent 70%), radial-gradient(30% 36% at 55% 22%, var(--g-5), transparent 70%), radial-gradient(26% 30% at 40% 80%, var(--g-6), transparent 70%), var(--g-base)",
              }}
            />
            <div className="grain absolute inset-0" />
            <div className="absolute inset-x-3 bottom-2.5 flex items-center gap-2 text-[0.5625rem] text-fg2">
              <span>Drift</span>
              <span className="relative h-0.5 flex-1 rounded-full bg-fg/15">
                <span className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-fg/70" />
              </span>
              <span>Grain</span>
              <span className="relative h-0.5 flex-1 rounded-full bg-fg/15">
                <span className="absolute inset-y-0 left-0 w-1/4 rounded-full bg-fg/70" />
              </span>
            </div>
          </div>
        </Window>
      );
  }
}

"use client";

import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

const ITEMS = [
  {
    n: "01",
    title: "Connect",
    line: "Bring disconnected systems together.",
    text: "Your ERP, CRM, HR and finance tools exchange information automatically — no more re-typing or exporting spreadsheets between them.",
    art: "connect",
  },
  {
    n: "02",
    title: "Intelligent",
    line: "Apply AI and automation to meaningful business processes.",
    text: "Repetitive work like reading documents, checking data and routing approvals runs by itself, while people keep the decisions that matter.",
    art: "intelligent",
  },
  {
    n: "03",
    title: "Insightful",
    line: "Transform business data into better decisions.",
    text: "Clear, trustworthy reporting that leadership can rely on — one definition for every number, available when it is needed.",
    art: "insightful",
  },
] as const;

function Art({ kind, on }: { kind: (typeof ITEMS)[number]["art"]; on: boolean }) {
  const draw = (delay: number): React.CSSProperties => ({
    strokeDasharray: 1,
    strokeDashoffset: on ? 0 : 1,
    transition: `stroke-dashoffset 1.6s cubic-bezier(.16,1,.3,1) ${delay}s`,
  });
  const pop = (delay: number): React.CSSProperties => ({
    opacity: on ? 1 : 0,
    transform: on ? "none" : "scale(.6)",
    transformBox: "fill-box",
    transformOrigin: "center",
    transition: `all .8s cubic-bezier(.16,1,.3,1) ${delay}s`,
  });
  const box = "fill-[var(--bg-elevated)] stroke-[var(--line-strong)]";
  if (kind === "connect")
    return (
      <svg viewBox="0 0 280 150" className="h-auto w-full" aria-hidden>
        {[
          [40, 40, "ERP"],
          [40, 112, "CRM"],
          [240, 40, "HR"],
          [240, 112, "Finance"],
        ].map(([x, y, l], i) => (
          <g key={String(l)} style={pop(0.1 + i * 0.08)}>
            <rect x={Number(x) - 30} y={Number(y) - 15} width="60" height="30" rx="8" className={box} />
            <text x={Number(x)} y={Number(y) + 4} textAnchor="middle" className="fill-[var(--fg-2)]" style={{ fontFamily: "var(--font-sans)", fontSize: 11 }}>
              {l}
            </text>
          </g>
        ))}
        {[
          "M70 40 C 110 40, 110 75, 140 75",
          "M70 112 C 110 112, 110 75, 140 75",
          "M210 40 C 170 40, 170 75, 140 75",
          "M210 112 C 170 112, 170 75, 140 75",
        ].map((d, i) => (
          <path key={d} d={d} pathLength={1} fill="none" className="stroke-[var(--fg)]" strokeOpacity="0.35" style={draw(0.35 + i * 0.1)} />
        ))}
        <circle cx="140" cy="75" r="9" className="fill-[var(--fg)]" style={pop(0.9)} />
        <circle cx="140" cy="75" r="18" fill="none" className="stroke-[var(--accent)]" strokeOpacity="0.4" style={pop(1.05)} />
      </svg>
    );
  if (kind === "intelligent")
    return (
      <svg viewBox="0 0 280 150" className="h-auto w-full" aria-hidden>
        <g style={pop(0.1)}>
          <rect x="20" y="22" width="76" height="100" rx="8" className={box} />
          {[44, 56, 68, 80, 92].map((y, i) => (
            <rect key={y} x="32" y={y} width={i === 0 ? 34 : 52 - (i % 2) * 14} height="4" rx="2" className="fill-[var(--line-strong)]" />
          ))}
        </g>
        <path d="M100 72 H 150" pathLength={1} className="stroke-[var(--fg)]" strokeOpacity="0.35" style={draw(0.4)} />
        <g style={pop(0.6)}>
          <rect x="152" y="40" width="108" height="64" rx="10" className={box} />
          {[
            ["Supplier", "Velta"],
            ["Total", "€4,920"],
            ["PO", "matched"],
          ].map(([k, v], i) => (
            <g key={k}>
              <text x="164" y={60 + i * 15} className="fill-[var(--muted)]" style={{ fontFamily: "var(--font-sans)", fontSize: 9.5 }}>
                {k}
              </text>
              <text x="248" y={60 + i * 15} textAnchor="end" className="fill-[var(--fg)]" style={{ fontFamily: "var(--font-sans)", fontSize: 9.5, fontWeight: 500 }}>
                {v}
              </text>
            </g>
          ))}
        </g>
        <g style={pop(1)}>
          <circle cx="252" cy="36" r="11" className="fill-[var(--positive)]" />
          <path d="M247 36 l3.5 3.5 l6 -7" fill="none" stroke="var(--bg-elevated)" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 280 150" className="h-auto w-full" aria-hidden>
      <line x1="20" y1="128" x2="260" y2="128" className="stroke-[var(--line-strong)]" />
      {[38, 52, 46, 64, 70, 84, 92].map((h, i) => (
        <rect
          key={i}
          x={30 + i * 32}
          y={128 - h}
          width="18"
          height={h}
          rx="3"
          className={i === 6 ? "fill-[var(--fg)]" : "fill-[var(--line-strong)]"}
          style={{ transformBox: "fill-box", transformOrigin: "bottom", transform: on ? "scaleY(1)" : "scaleY(0)", transition: `transform 1s cubic-bezier(.16,1,.3,1) ${0.1 + i * 0.07}s` }}
        />
      ))}
      <path d="M39 80 L71 70 L103 74 L135 58 L167 50 L199 40 L231 26" pathLength={1} fill="none" className="stroke-[var(--accent)]" strokeWidth="1.8" style={draw(0.6)} />
      <circle cx="231" cy="26" r="4" className="fill-[var(--accent)]" style={pop(1.4)} />
    </svg>
  );
}

/** "What BIRYA does" in three plain-language value propositions. */
export function ValueProps() {
  const [ref, inView] = useInView<HTMLDivElement>({ threshold: 0.2 });
  return (
    <div ref={ref} className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
      {ITEMS.map((it, i) => (
        <article key={it.n} className="group/v flex flex-col bg-bg p-7 transition-colors duration-500 hover:bg-elevated md:p-9">
          <div className="flex items-baseline justify-between">
            <span className="eyebrow">{it.n}</span>
            <span className="h-px w-10 bg-line-strong transition-all duration-500 group-hover/v:w-16 group-hover/v:bg-fg" aria-hidden />
          </div>
          <div className={cn("my-8 transition-opacity duration-700", inView ? "opacity-100" : "opacity-0")} style={{ transitionDelay: `${i * 0.12}s` }}>
            <Art kind={it.art} on={inView} />
          </div>
          <h3 className="font-display text-[1.75rem] leading-tight tracking-[-0.02em]">{it.title}</h3>
          <p className="mt-2 text-[1.0625rem] font-medium leading-snug text-fg">{it.line}</p>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">{it.text}</p>
        </article>
      ))}
    </div>
  );
}

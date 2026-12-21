import { cn } from "@/lib/utils";

export function SectionLabel({ children, className, dot = false }: { children: React.ReactNode; className?: string; dot?: boolean }) {
  return (
    <p className={cn("label flex items-center gap-2", className)}>
      {dot && <span className="size-1.5 rounded-full bg-accent" aria-hidden />}
      {children}
    </p>
  );
}

type Tone = "default" | "accent" | "warm" | "caution" | "negative" | "positive";

export function Badge({ children, tone = "default", className }: { children: React.ReactNode; tone?: Tone | "signal" | "bronze" | "amber" | "danger"; className?: string }) {
  const map: Record<string, string> = {
    default: "border-line bg-elevated text-fg2",
    accent: "border-transparent bg-accent-soft text-accent",
    signal: "border-transparent bg-accent-soft text-accent",
    warm: "border-transparent bg-warm-soft text-warm",
    bronze: "border-transparent bg-warm-soft text-warm",
    caution: "border-transparent bg-caution-soft text-caution",
    amber: "border-transparent bg-caution-soft text-caution",
    negative: "border-transparent bg-negative/10 text-negative",
    danger: "border-transparent bg-negative/10 text-negative",
    positive: "border-transparent bg-positive/10 text-positive",
  };
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[0.75rem] font-medium leading-none", map[tone], className)}>
      {children}
    </span>
  );
}

/** Honest label for simulated demonstrations. */
export function SimulatedBadge({ children }: { children: React.ReactNode }) {
  return (
    <Badge tone="caution" className="max-sm:!whitespace-normal max-sm:!leading-snug">
      <span className="size-1.5 shrink-0 rounded-full bg-caution" aria-hidden />
      {children}
    </Badge>
  );
}

export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-full border border-line bg-elevated px-2.5 py-1 text-[0.75rem] text-fg2", className)}>{children}</span>;
}

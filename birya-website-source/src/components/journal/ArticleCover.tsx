import { cn } from "@/lib/utils";

/** Minimal generative cover: a deterministic composition of soft fields per article. */
function seed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507)), ((h >>> 0) % 1000) / 1000);
}

export function ArticleCover({ slug, category, className, showLabel = true }: { slug: string; category?: string; className?: string; showLabel?: boolean }) {
  const r = seed(slug);
  const p = (min: number, max: number) => Math.round(min + r() * (max - min));
  const vars = ["--g-3", "--g-4", "--g-5", "--g-2"];
  const a = vars[p(0, 3)];
  const b = vars[(vars.indexOf(a) + 1 + p(0, 2)) % 4];
  const bg = `radial-gradient(${p(45, 70)}% ${p(55, 80)}% at ${p(15, 85)}% ${p(15, 85)}%, var(${a}), transparent 68%), radial-gradient(${p(45, 70)}% ${p(55, 80)}% at ${p(15, 85)}% ${p(15, 85)}%, var(${b}), transparent 66%), radial-gradient(40% 40% at ${p(20, 80)}% ${p(20, 80)}%, var(--g-1), transparent 70%), var(--g-base)`;
  const lines = p(3, 6);
  return (
    <div className={cn("grain relative overflow-hidden rounded-2xl border border-line", className)} style={{ background: bg }} aria-hidden>
      <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
        {Array.from({ length: lines }, (_, i) => (
          <line key={i} x1={0} x2={100} y1={18 + i * (64 / lines)} y2={18 + i * (64 / lines) + p(-6, 6)} stroke="var(--fg)" strokeOpacity="0.06" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
      {showLabel && category && <span className="absolute bottom-4 left-4 rounded-full bg-elevated/70 px-3 py-1 text-[0.75rem] font-medium text-fg backdrop-blur">{category}</span>}
    </div>
  );
}

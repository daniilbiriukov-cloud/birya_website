import { principles } from "@/data/process";
import { Reveal } from "@/components/ui/Reveal";

export function Philosophy() {
  return (
    <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
      {principles.map((p, i) => (
        <Reveal key={p.n} delay={i * 0.08} className="border-t border-fg pt-6">
          <p className="eyebrow">{p.n}</p>
          <h3 className="mt-6 font-display text-[1.6rem] leading-tight tracking-[-0.02em]">{p.title}</h3>
          <p className="mt-3 max-w-sm text-[0.98rem] leading-relaxed text-muted">{p.text}</p>
        </Reveal>
      ))}
    </div>
  );
}

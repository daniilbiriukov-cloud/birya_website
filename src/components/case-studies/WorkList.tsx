import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";
import { ProjectPreview } from "./ProjectPreview";
import { Badge } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

/** Soft, static gradient "stage" that product previews sit on. */
export function Stage({ children, className, variant = 0 }: { children: React.ReactNode; className?: string; variant?: number }) {
  const at = [
    ["78% 22%", "20% 80%"],
    ["20% 25%", "80% 75%"],
    ["60% 85%", "30% 15%"],
  ][variant % 3];
  return (
    <div
      className={cn("grain relative overflow-hidden rounded-2xl border border-line", className)}
      style={{
        background: `radial-gradient(70% 80% at ${at[0]}, var(--g-3), transparent 65%), radial-gradient(70% 80% at ${at[1]}, var(--g-4), transparent 62%), radial-gradient(50% 60% at 50% 50%, var(--g-5), transparent 70%), var(--g-base)`,
      }}
    >
      {children}
    </div>
  );
}

/** Selected work as alternating editorial rows with realistic previews. */
export function WorkList({ limit }: { limit?: number }) {
  const list = limit ? projects.slice(0, limit) : projects;
  return (
    <ul className="space-y-20 md:space-y-28">
      {list.map((p, i) => {
        const flip = i % 2 === 1;
        return (
          <Reveal as="li" key={p.slug} y={24}>
            <Link href={`/work/${p.slug}`} className="group/w grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
              <div className={cn("md:col-span-7", flip && "md:order-2")}>
                <Stage variant={i} className="aspect-[16/11] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/w:-translate-y-1">
                  <div className="absolute inset-0 flex items-center justify-center p-[6%]">
                    <ProjectPreview demo={p.demo} className="w-full max-w-[30rem] lg:[zoom:1.12] xl:[zoom:1.22] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/w:scale-[1.02]" />
                  </div>
                </Stage>
              </div>
              <div className={cn("md:col-span-5", flip && "md:order-1")}>
                <p className="flex flex-wrap items-center gap-3">
                  <span className="eyebrow text-fg">{p.number}</span>
                  <span className="label">{p.category}</span>
                </p>
                <h3 className="mt-4 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.03em]">{p.title}</h3>
                <p className="mt-4 max-w-md text-[1.0625rem] leading-relaxed text-fg2">{p.short}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Badge tone="warm">Concept prototype</Badge>
                  <span className="inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-fg">
                    <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/w:border-fg">Read the case study</span>
                    <ArrowUpRight size={16} className="transition-transform duration-300 group-hover/w:-translate-y-0.5 group-hover/w:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </ul>
  );
}

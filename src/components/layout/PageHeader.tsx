import { RevealLines, Reveal } from "@/components/ui/Reveal";
import { marked } from "@/components/ui/Mark";
import { cn } from "@/lib/utils";

/** Header for inner pages, set directly on the backdrop. */
export function PageHeader({ label, title, intro, children, className }: { label: React.ReactNode; title: string[]; intro?: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("relative pb-20 pt-40 md:pb-28 md:pt-56", className)}>
      <div className="shell">
        <p className="eyebrow mb-10 flex items-center gap-3">{label}</p>
        <RevealLines as="h1" delay={0.05} lines={title.map(marked)} className="display-xl max-w-[16ch] !text-[clamp(2.75rem,7vw,7rem)]" />
        {intro && (
          <Reveal className="lede mt-9 max-w-2xl" delay={0.25}>
            {intro}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

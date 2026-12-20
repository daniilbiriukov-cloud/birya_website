import { RevealLines, Reveal } from "@/components/ui/Reveal";
import { GradientBackground } from "@/components/shaders/GradientBackground";
import { cn } from "@/lib/utils";

/** Header for inner pages. Clean by default; `gradient` adds the signature background. */
export function PageHeader({
  label,
  title,
  intro,
  children,
  className,
  gradient = false,
}: {
  label: React.ReactNode;
  title: React.ReactNode[];
  intro?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  gradient?: boolean;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden pb-16 pt-36 md:pb-24 md:pt-48", className)}>
      {gradient ? (
        <>
          <GradientBackground eager />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-32 bg-gradient-to-b from-transparent to-bg" />
        </>
      ) : (
        <div
          aria-hidden
          className="pointer-events-none absolute -right-[12vw] -top-[18vw] size-[58vw] max-h-[820px] max-w-[820px] rounded-full opacity-80 blur-3xl"
          style={{ background: "radial-gradient(closest-side, var(--g-3), transparent), radial-gradient(closest-side at 30% 70%, var(--g-4), transparent)" }}
        />
      )}
      <div className="shell relative z-[3]">
        <p className="eyebrow mb-10 flex items-center gap-3">{label}</p>
        <RevealLines as="h1" immediate delay={0.05} lines={title} className="display-xl max-w-[15ch] !text-[clamp(2.75rem,7vw,7rem)]" />
        {intro && (
          <Reveal className="lede mt-9 max-w-2xl" delay={0.2}>
            {intro}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

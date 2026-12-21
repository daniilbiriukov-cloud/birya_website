import { RevealLines, Reveal } from "./Reveal";
import { marked } from "./Mark";
import { cn } from "@/lib/utils";

type Props = {
  number?: string;
  /** Label above the title instead of beside it — for narrow columns. */
  stacked?: boolean;
  label: string;
  /** Lines of the headline; the key word stands between *asterisks*. */
  title: string[];
  intro?: React.ReactNode;
  aside?: React.ReactNode;
  /** Text of the link in `aside`; lets a page pass its whole text block. */
  all?: string;
  className?: string;
  as?: "h1" | "h2";
};

/** Editorial section header: quiet numbered label, confident title, measured intro. */
export function SectionHeader({ number, label, title, intro, aside, className, as = "h2", stacked = false }: Props) {
  return (
    <header className={cn("grid gap-6", !stacked && "md:grid-cols-12 md:gap-8", className)}>
      <p className={cn("eyebrow flex items-center gap-3 self-start", !stacked && "md:col-span-3 md:pt-4")}>
        {number && <span className="text-fg">{number}</span>}
        <span className="h-px w-6 bg-line-strong" aria-hidden />
        <span>{label}</span>
      </p>
      <div className={stacked ? undefined : "md:col-span-9"}>
        <RevealLines as={as} lines={title.map(marked)} className={stacked ? "display-md" : "display-lg max-w-[22ch]"} />
        {(intro || aside) && (
          <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-9">
            {intro && (
              <Reveal className="lede max-w-[58ch] lg:col-span-6" delay={0.12}>
                {intro}
              </Reveal>
            )}
            {aside && (
              <Reveal className="lg:col-span-3 lg:justify-self-end" delay={0.2}>
                {aside}
              </Reveal>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

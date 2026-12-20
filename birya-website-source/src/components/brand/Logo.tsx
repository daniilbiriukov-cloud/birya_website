import { WolfMark } from "./WolfMark";
import { Wordmark } from "./Wordmark";
import { cn } from "@/lib/utils";

export function Logo({ className, markSize = 24 }: { className?: string; markSize?: number }) {
  return (
    <span className={cn("group/logo inline-flex items-center gap-2.5", className)}>
      <WolfMark size={markSize} className="transition-transform duration-700 ease-[var(--ease-expo)] group-hover/logo:-rotate-6 group-hover/logo:scale-105" />
      <Wordmark height={12} />
    </span>
  );
}

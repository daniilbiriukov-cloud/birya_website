import { ArrowUpRight } from "lucide-react";
import Link from "@/i18n/Link";
import { cn } from "@/lib/utils";

/** Quiet text link with an underline that turns green and an arrow that leans out. */
export function MoreLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group/m inline-flex items-center gap-2 font-medium text-fg", className)}>
      <span className="border-b border-line-strong pb-0.5 transition-colors duration-300 group-hover/m:border-accent">{children}</span>
      <ArrowUpRight size={16} className="text-accent transition-transform duration-300 group-hover/m:-translate-y-0.5 group-hover/m:translate-x-0.5" />
    </Link>
  );
}

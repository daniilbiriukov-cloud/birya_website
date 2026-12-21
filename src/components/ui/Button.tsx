import { ArrowDown, ArrowUpRight } from "lucide-react";
import Link from "@/i18n/Link";
import { cn } from "@/lib/utils";

type Props = {
  children: string;
  href?: string;
  variant?: "primary" | "ghost";
  size?: "md" | "sm";
  icon?: "out" | "down" | null;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: (e: React.MouseEvent) => void;
};

const SIZE = { md: "px-6 py-3.5 text-[0.9688rem]", sm: "h-10 px-4 text-[0.875rem]" };
const VARIANT = {
  primary: "bg-fg text-bg",
  ghost: "border border-line-strong bg-bg/60 text-fg backdrop-blur-md",
};

/** The one button of the site. On hover green rises from below, the label rolls over and the arrow leaves and returns. */
export function Button({ children, href, variant = "primary", size = "md", icon = "out", className, type = "button", disabled, onClick }: Props) {
  const Icon = icon === "down" ? ArrowDown : ArrowUpRight;
  const px = size === "sm" ? 15 : 17;
  const motion = (icon === "down" ? { "--from-x": "0%", "--from-y": "-110%", "--to-x": "0%", "--to-y": "110%" } : undefined) as React.CSSProperties | undefined;
  const inner = (
    <>
      <span className="btn-label">
        <span>{children}</span>
        <span aria-hidden>{children}</span>
      </span>
      {icon && (
        <span className="btn-icon" style={motion} aria-hidden>
          <Icon size={px} />
          <Icon size={px} />
        </span>
      )}
    </>
  );
  const classes = cn("btn", SIZE[size], VARIANT[variant], disabled && "pointer-events-none opacity-60", className);
  if (!href)
    return (
      <button type={type} disabled={disabled} onClick={onClick} className={classes}>
        {inner}
      </button>
    );
  if (/^(https?:|mailto:)/.test(href))
    return (
      <a href={href} onClick={onClick} className={classes}>
        {inner}
      </a>
    );
  return (
    <Link href={href} onClick={onClick} className={classes}>
      {inner}
    </Link>
  );
}

"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type Props = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "ghost";
  className?: string;
  strength?: number;
};

/** Pill CTA that leans subtly towards a mouse pointer. */
export function MagneticButton({ href, children, variant = "primary", className, strength = 0.16 }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);
  const onMove = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.transform = `translate3d(${(e.clientX - (r.left + r.width / 2)) * strength}px, ${(e.clientY - (r.top + r.height / 2)) * strength}px, 0)`;
  };
  const reset = () => ref.current && (ref.current.style.transform = "");
  const classes = cn(
    "group/btn relative inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-[0.9375rem] font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-500 ease-[var(--ease-expo)]",
    variant === "primary"
      ? "bg-fg text-bg shadow-[var(--shadow-md)] hover:shadow-[var(--shadow-lg)]"
      : "border border-line-strong bg-elevated/55 text-fg backdrop-blur-md hover:border-fg/40 hover:bg-elevated/80",
    className,
  );
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const inner = <span className="relative inline-flex items-center gap-2">{children}</span>;
  return external ? (
    <a ref={ref} href={href} className={classes} onPointerMove={onMove} onPointerLeave={reset}>
      {inner}
    </a>
  ) : (
    <Link ref={ref} href={href} className={classes} onPointerMove={onMove} onPointerLeave={reset}>
      {inner}
    </Link>
  );
}

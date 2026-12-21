"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/i18n/client";
import { LOCALE } from "@/i18n/config";
import { useInView } from "@/hooks/useInView";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/** Counts up to a value when scrolled into view. */
export function Counter({
  value,
  decimals = 0,
  duration = 1400,
  prefix = "",
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}) {
  const locale = LOCALE[useLang()];
  const [ref, inView] = useInView<HTMLSpanElement>();
  const [shown, setShown] = useState(value);
  const from = useRef(0);
  const started = useRef(false);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) {
      setShown(value);
      return;
    }
    const start = performance.now();
    const origin = started.current ? from.current : 0;
    started.current = true;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      const v = origin + (value - origin) * eased;
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {shown.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
    </span>
  );
}

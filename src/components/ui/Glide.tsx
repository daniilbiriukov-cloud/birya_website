"use client";

import { useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Thumb that marks the chosen item of a control. Put it inside a `relative` parent, give the items
 * `data-glide="key"` and pass the key of the chosen one. The front edge moves first, so the thumb
 * stretches towards the new choice and then settles (see .glide in globals.css).
 */
export function Glide({ on, className }: { on: string | null; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const last = useRef<number | null>(null);
  useLayoutEffect(() => {
    const thumb = ref.current;
    const box = thumb?.parentElement;
    if (!thumb || !box) return;
    const item = on === null ? null : box.querySelector<HTMLElement>(`[data-glide="${CSS.escape(on)}"]`);
    if (!item) {
      thumb.removeAttribute("data-on");
      last.current = null;
      return;
    }
    const place = () => {
      const b = box.getBoundingClientRect();
      const i = item.getBoundingClientRect();
      const l = i.left - b.left - box.clientLeft;
      thumb.style.setProperty("--l", `${l}px`);
      thumb.style.setProperty("--r", `${box.clientWidth - l - i.width}px`);
      return l;
    };
    const from = last.current;
    const l = item.getBoundingClientRect().left - box.getBoundingClientRect().left;
    if (from === null) thumb.removeAttribute("data-dir");
    else thumb.dataset.dir = l >= from ? "right" : "left";
    last.current = place();
    thumb.dataset.on = "";
    const ro = new ResizeObserver(place);
    ro.observe(box);
    ro.observe(item);
    return () => ro.disconnect();
  }, [on]);
  return <span ref={ref} aria-hidden className={cn("glide", className)} />;
}

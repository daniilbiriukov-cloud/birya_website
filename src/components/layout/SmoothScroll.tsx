"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;

/** Changing the language loads a new document; this keeps the reader at the same part of the page. */
const PLACE = "birya-place";
export function rememberPlace() {
  const range = document.documentElement.scrollHeight - window.innerHeight;
  try {
    if (range > 0 && window.scrollY > 0) sessionStorage.setItem(PLACE, String(window.scrollY / range));
  } catch {}
}
function takePlace() {
  try {
    const v = Number(sessionStorage.getItem(PLACE));
    sessionStorage.removeItem(PLACE);
    return v;
  } catch {
    return 0;
  }
}

/** Smooth scrolling (Lenis). Disabled for reduced motion and coarse pointers. */
export function SmoothScroll() {
  const pathname = usePathname();
  const wentBack = useRef(false);

  useEffect(() => {
    const onPop = () => (wentBack.current = true);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -80 } });
    lenisInstance = lenis;
    let raf = requestAnimationFrame(function tick(time) {
      lenis.raf(time);
      raf = requestAnimationFrame(tick);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisInstance = null;
    };
  }, []);

  useEffect(() => {
    const place = takePlace();
    if (place > 0) {
      const top = place * (document.documentElement.scrollHeight - window.innerHeight);
      if (lenisInstance) lenisInstance.scrollTo(top, { immediate: true, force: true });
      else window.scrollTo(0, top);
      return;
    }
    // Back and forward keep the position the browser restores.
    const keep = wentBack.current || window.location.hash;
    wentBack.current = false;
    if (keep) return;
    lenisInstance?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  return null;
}

export function smoothScrollTo(target: string | number | HTMLElement) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(target as never, { offset: -80, duration: 1.3 });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}

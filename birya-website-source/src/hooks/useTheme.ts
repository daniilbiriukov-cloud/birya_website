"use client";

import { useSyncExternalStore } from "react";
import { getTheme, subscribeTheme, type Theme } from "@/lib/theme";

/** Current theme, kept in sync with the <html data-theme> attribute. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getTheme, () => "light");
}

/** Resolved values of CSS custom properties for the active theme (for charts/canvas). */
export function readCssVars<T extends string>(names: readonly T[]): Record<T, string> {
  const cs = getComputedStyle(document.documentElement);
  return Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(`--${n}`).trim()])) as Record<T, string>;
}

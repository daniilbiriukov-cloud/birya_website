"use client";

export type Theme = "light" | "dark";
const KEY = "birya-theme";

export function getTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function apply(theme: Theme) {
  const d = document.documentElement;
  d.dataset.theme = theme;
  d.style.colorScheme = theme;
}

/** Switch theme. The new one opens as a disc from `origin` (the switch); without View Transitions the colours cross-fade. */
export function setTheme(theme: Theme, origin?: { x: number; y: number }) {
  if (theme === getTheme()) return;
  try {
    localStorage.setItem(KEY, theme);
  } catch {}
  const d = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduced && typeof document.startViewTransition === "function") {
    if (origin) {
      d.style.setProperty("--turn-x", `${origin.x}px`);
      d.style.setProperty("--turn-y", `${origin.y}px`);
    }
    d.classList.add("theme-turn");
    const turn = document.startViewTransition(() => apply(theme));
    turn.finished.catch(() => {}).then(() => d.classList.remove("theme-turn"));
    return;
  }
  d.classList.add("theme-switching");
  apply(theme);
  window.setTimeout(() => d.classList.remove("theme-switching"), 500);
}

export function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}

"use client";

export type Theme = "light" | "dark";
const KEY = "birya-theme";

/**
 * Runs inline in <head> before first paint: stored preference → OS preference.
 * Prevents any flash of the wrong theme.
 */

export function getTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function hasStoredTheme() {
  try {
    const t = localStorage.getItem(KEY);
    return t === "light" || t === "dark";
  } catch {
    return false;
  }
}

function apply(theme: Theme) {
  const d = document.documentElement;
  d.dataset.theme = theme;
  d.style.colorScheme = theme;
}

/** Switch theme with a soft cross-fade (View Transitions where available, colour transitions otherwise). */
export function setTheme(theme: Theme, persist = true) {
  if (persist) {
    try {
      localStorage.setItem(KEY, theme);
    } catch {}
  }
  const d = document.documentElement;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (!reduced && typeof doc.startViewTransition === "function") {
    doc.startViewTransition(() => apply(theme));
    return;
  }
  d.classList.add("theme-switching");
  apply(theme);
  window.setTimeout(() => d.classList.remove("theme-switching"), 500);
}

export function subscribeTheme(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  // Follow the OS while the visitor hasn't chosen explicitly
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onOs = () => !hasStoredTheme() && setTheme(mq.matches ? "dark" : "light", false);
  mq.addEventListener("change", onOs);
  return () => {
    mo.disconnect();
    mq.removeEventListener("change", onOs);
  };
}

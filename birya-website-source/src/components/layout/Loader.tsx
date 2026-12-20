"use client";

import { useEffect, useState } from "react";
import { WolfMark } from "@/components/brand/WolfMark";

/**
 * A quiet first-visit intro (~1s). The page underneath is already rendered;
 * an inline script hides this for returning sessions and reduced motion.
 */
export function Loader() {
  const [done, setDone] = useState(false);
  const [p, setP] = useState(0);
  useEffect(() => {
    if (document.documentElement.dataset.loaded === "1") return setDone(true);
    const a = setTimeout(() => setP(1), 50);
    const b = setTimeout(() => {
      setDone(true);
      try {
        sessionStorage.setItem("birya-loaded", "1");
      } catch {}
    }, 950);
    const c = setTimeout(() => (document.documentElement.dataset.loaded = "1"), 1700);
    return () => [a, b, c].forEach(clearTimeout);
  }, []);
  return (
    <div
      className="site-loader fixed inset-0 z-[100] flex items-center justify-center bg-bg transition-[opacity,visibility] duration-700 ease-out"
      style={done ? { opacity: 0, visibility: "hidden", pointerEvents: "none" } : undefined}
      aria-hidden="true"
    >
      <div className="flex flex-col items-center gap-6">
        <WolfMark size={40} className="text-fg" />
        <div className="h-px w-28 overflow-hidden bg-line">
          <div className="h-full bg-fg transition-[width] duration-[850ms] ease-[var(--ease-quart)]" style={{ width: `${p * 100}%` }} />
        </div>
      </div>
    </div>
  );
}

/** Runs before paint: skip intro for returning sessions / reduced motion. */

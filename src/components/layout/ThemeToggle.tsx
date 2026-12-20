"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "@/hooks/useTheme";
import { setTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Segmented light/dark control with a sliding thumb. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const dark = mounted && theme === "dark";
  return (
    <div
      role="radiogroup"
      aria-label="Colour theme"
      className={cn("relative inline-flex h-9 items-center rounded-full border border-line bg-elevated/70 p-1 backdrop-blur", className)}
    >
      <span
        aria-hidden
        className={cn(
          "absolute left-1 top-1 h-7 w-7 rounded-full bg-fg shadow-sm transition-transform duration-500 ease-[var(--ease-expo)]",
          dark ? "translate-x-7" : "translate-x-0",
          !mounted && "opacity-0",
        )}
      />
      {(
        [
          ["light", Sun, "Light theme"],
          ["dark", Moon, "Dark theme"],
        ] as const
      ).map(([t, Icon, label]) => {
        const on = mounted && theme === t;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={label}
            onClick={() => setTheme(t)}
            className={cn("relative z-10 flex size-7 items-center justify-center rounded-full transition-colors duration-300", on ? "text-bg" : "text-muted hover:text-fg")}
          >
            <Icon size={14} strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}

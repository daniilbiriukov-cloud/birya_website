"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { Glide } from "@/components/ui/Glide";
import { useTheme } from "@/hooks/useTheme";
import { useT } from "@/i18n/client";
import { setTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const TEXT = {
  en: { group: "Colour theme", light: "Light theme", dark: "Dark theme" },
  sl: { group: "Barvna tema", light: "Svetla tema", dark: "Temna tema" },
  ru: { group: "Цветовая тема", light: "Светлая тема", dark: "Тёмная тема" },
};

/** Light and dark, with the same sliding thumb as the menu. */
export function ThemeToggle({ className }: { className?: string }) {
  const theme = useTheme();
  const t = useT(TEXT);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <div role="radiogroup" aria-label={t.group} className={cn("relative inline-flex h-10 items-center rounded-full border border-line p-[3px]", className)}>
      <Glide on={mounted ? theme : null} className="bg-fg [--inset:3px]" />
      {(
        [
          ["light", Sun],
          ["dark", Moon],
        ] as const
      ).map(([id, Icon]) => {
        const on = mounted && theme === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            data-glide={id}
            aria-checked={on}
            aria-label={t[id]}
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setTheme(id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            className={cn("relative z-10 flex size-8 items-center justify-center rounded-full transition-colors duration-300", on ? "text-bg" : "text-fg2 hover:text-fg")}
          >
            <Icon size={15} strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}

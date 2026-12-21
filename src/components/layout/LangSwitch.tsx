"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Glide } from "@/components/ui/Glide";
import { LANGS, LANG_NAME, localPath, splitPath, type Lang } from "@/i18n/config";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";
import { rememberPlace } from "./SmoothScroll";

const LABEL = { en: "Language", sl: "Jezik", ru: "Язык" };

/** EN · SL · RU. Opens the same page in the other language, at the same place. */
export function LangSwitch({ className }: { className?: string }) {
  const { lang, path } = splitPath(usePathname());
  const [hover, setHover] = useState<Lang | null>(null);
  const shown = hover ?? lang;
  return (
    <nav aria-label={useT(LABEL)} className={cn("relative inline-flex h-10 items-center rounded-full border border-line p-[3px]", className)} onPointerLeave={() => setHover(null)}>
      <Glide on={shown} className="bg-fg [--inset:3px]" />
      {LANGS.map((l) => (
        // A plain link: each language has its own <html lang>, so the browser loads a new document.
        <a
          key={l}
          href={localPath(l, path)}
          hrefLang={l}
          lang={l}
          data-glide={l}
          title={LANG_NAME[l]}
          aria-label={LANG_NAME[l]}
          aria-current={l === lang ? "true" : undefined}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(l)}
          onClick={(e) => (l === lang ? e.preventDefault() : rememberPlace())}
          className={cn("relative z-10 flex h-8 w-9 items-center justify-center rounded-full text-[0.75rem] font-semibold uppercase tracking-[0.02em] transition-colors duration-300", l === shown ? "text-bg" : "text-fg2")}
        >
          {l}
        </a>
      ))}
    </nav>
  );
}

"use client";
import { ArrowUp } from "lucide-react";
import { useT } from "@/i18n/client";
import { smoothScrollTo } from "./SmoothScroll";

const TEXT = { en: "Back to top", sl: "Na vrh", ru: "Наверх" };

export function BackToTop() {
  const t = useT(TEXT);
  return (
    <button type="button" onClick={() => smoothScrollTo(0)} className="group/top inline-flex items-center gap-2 text-muted transition-colors hover:text-fg">
      {t}
      <span className="relative flex size-7 items-center justify-center overflow-hidden rounded-full border border-line">
        <ArrowUp size={12} className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover/top:-translate-y-[160%]" />
        <ArrowUp size={12} className="absolute translate-y-[160%] transition-transform duration-500 ease-[var(--ease-expo)] group-hover/top:translate-y-0" />
      </span>
    </button>
  );
}

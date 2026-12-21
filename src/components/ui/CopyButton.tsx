"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n/client";

const TEXT = { en: ["Copy code", "Copied"], sl: ["Kopiraj kodo", "Kopirano"], ru: ["Скопировать код", "Скопировано"] };

export function CopyButton({ text }: { text: string }) {
  const t = useT(TEXT);
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1600);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="text-muted transition-colors hover:text-accent"
      aria-label={t[copied ? 1 : 0]}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  );
}

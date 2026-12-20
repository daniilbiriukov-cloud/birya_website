"use client";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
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
      aria-label={copied ? "Copied" : "Copy code"}
    >
      {copied ? <Check size={13} /> : <Copy size={13} />}
    </button>
  );
}

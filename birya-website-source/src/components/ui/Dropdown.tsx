"use client";

import { ChevronDown, Check } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

type Option = { value: string; label: string; hint?: string };

type Props = {
  label: string;
  hint?: string;
  name: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
};

/** Accessible custom listbox (WAI-ARIA select-only combobox pattern). */
export function Dropdown({ label, hint, name, options, value, onChange, placeholder = "Select…", required, invalid, describedBy, className }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(Math.max(0, options.findIndex((o) => o.value === value)));
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const typed = useRef({ buf: "", t: 0 });
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const commit = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
    buttonRef.current?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) setOpen(true);
        else setActive((a) => Math.min(options.length - 1, a + 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!open) setOpen(true);
        else setActive((a) => Math.max(0, a - 1));
        break;
      case "Home":
        if (open) { e.preventDefault(); setActive(0); }
        break;
      case "End":
        if (open) { e.preventDefault(); setActive(options.length - 1); }
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open) commit(active);
        else setOpen(true);
        break;
      case "Escape":
        if (open) { e.preventDefault(); setOpen(false); }
        break;
      case "Tab":
        if (open) setOpen(false);
        break;
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const now = Date.now();
          typed.current.buf = now - typed.current.t > 600 ? e.key : typed.current.buf + e.key;
          typed.current.t = now;
          const idx = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.buf.toLowerCase()));
          if (idx >= 0) {
            setActive(idx);
            if (!open) onChange(options[idx].value);
          }
        }
    }
  };

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <span id={`${id}-label`} className="mb-2 flex items-baseline justify-between gap-3 text-[0.875rem] font-medium text-fg">
        <span>
          {label}
          {required && <span className="text-muted"> *</span>}
        </span>
        {hint && <span className="text-[0.8125rem] font-normal text-muted">{hint}</span>}
      </span>
      <input type="hidden" name={name} value={value} />
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        aria-required={required}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={cn(
          "flex w-full items-center justify-between rounded-xl border bg-bg/60 px-4 py-3 text-left text-[1rem] outline-none transition-[border-color,box-shadow]",
          invalid ? "border-negative" : open ? "border-fg/50 shadow-[0_0_0_4px_color-mix(in_oklab,var(--accent)_14%,transparent)]" : "border-line-strong/70 hover:border-line-strong",
          selected ? "text-fg" : "text-subtle",
        )}
      >
        <span>{selected?.label ?? placeholder}</span>
        <ChevronDown size={18} className={cn("text-muted transition-transform duration-300", open && "rotate-180 text-fg")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            id={`${id}-list`}
            role="listbox"
            aria-labelledby={`${id}-label`}
            initial={{ opacity: 0, y: -6, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, y: -4, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-line bg-elevated p-1.5 shadow-[var(--shadow-lg)]"
          >
            {options.map((o, i) => (
              <li
                key={o.value}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={o.value === value}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  commit(i);
                }}
                className={cn("flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-[0.9375rem]", i === active ? "bg-sunken text-fg" : "text-fg2")}
              >
                <span className="flex items-baseline gap-3">
                  {o.label}
                </span>
                {o.value === value && <Check size={14} className="text-fg" />}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

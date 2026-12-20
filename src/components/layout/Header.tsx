"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { ThemeToggle } from "./ThemeToggle";
import { activeSocials, navigation, site } from "@/data/site";
import { getLenis, smoothScrollTo } from "./SmoothScroll";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname === "/index.html";
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const lastY = useRef(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 24);
        if (y > 640 && y > lastY.current + 6) setHidden(true);
        else if (y < lastY.current - 6 || y < 640) setHidden(false);
        lastY.current = y;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!isHome) return setActiveSection(null);
    const els = navigation.map((n) => document.getElementById(n.section)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < window.innerHeight * 0.5 && setActiveSection(null);
    window.addEventListener("scroll", onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onTop);
    };
  }, [isHome]);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (item: (typeof navigation)[number]) => (isHome ? activeSection === item.section : pathname.startsWith(item.href));

  const onNavClick = (e: React.MouseEvent, item: (typeof navigation)[number]) => {
    if (!isHome) return;
    const el = document.getElementById(item.section);
    if (!el) return;
    e.preventDefault();
    smoothScrollTo(el);
    history.replaceState(null, "", `#${item.section}`);
  };

  return (
    <>
      <header className={cn("fixed inset-x-0 top-0 z-50 transition-transform duration-500 ease-[var(--ease-expo)]", hidden && !open && "-translate-y-full")}>
        <div
          aria-hidden
          className={cn(
            "absolute inset-0 border-b bg-bg/75 backdrop-blur-xl backdrop-saturate-150 transition-[opacity,border-color] duration-300",
            scrolled && !open ? "border-line opacity-100" : "border-transparent opacity-0",
          )}
        />
        <div className="shell relative flex h-[4.5rem] items-center justify-between gap-6">
          <Link href="/" aria-label="BIRYA — home" className="relative z-10 text-fg">
            <Logo />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1 rounded-full border border-line/70 bg-elevated/40 px-1.5 py-1 backdrop-blur">
              {navigation.map((item) => {
                const active = isActive(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={isHome ? `#${item.section}` : item.href}
                      onClick={(e) => onNavClick(e, item)}
                      aria-current={active ? (isHome ? "location" : "page") : undefined}
                      className={cn("relative block rounded-full px-3.5 py-1.5 text-[0.875rem] transition-colors duration-300", active ? "text-fg" : "text-muted hover:text-fg")}
                    >
                      {active && (
                        <motion.span layoutId="nav-pill" aria-hidden className="absolute inset-0 rounded-full bg-elevated shadow-[var(--shadow-sm)] ring-1 ring-line" transition={{ type: "spring", stiffness: 420, damping: 36 }} />
                      )}
                      <span className="relative">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Link
              href="/contact"
              className="group/cta hidden items-center gap-1.5 rounded-full bg-fg py-2 pl-4 pr-3 text-[0.875rem] font-medium text-bg transition-transform duration-300 hover:-translate-y-px sm:inline-flex"
            >
              Start a conversation
              <ArrowUpRight size={15} className="transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="relative z-10 flex size-10 items-center justify-center rounded-full border border-line bg-elevated/60 backdrop-blur lg:hidden"
            >
              <span className="relative block h-2.5 w-4">
                <span className={cn("absolute left-0 top-0 h-px w-4 bg-fg transition-transform duration-500 ease-[var(--ease-expo)]", open && "translate-y-[5px] rotate-45")} />
                <span className={cn("absolute bottom-0 left-0 h-px w-4 bg-fg transition-transform duration-500 ease-[var(--ease-expo)]", open && "-translate-y-[4px] -rotate-45")} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col bg-bg lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <nav aria-label="Mobile" className="shell relative mt-28 flex-1">
              <ul>
                {[...navigation, { label: "Contact", href: "/contact", section: "contact" } as const].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + i * 0.045, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href={item.href} onClick={() => setOpen(false)} className="flex items-baseline justify-between border-b border-line py-4 font-display text-[2rem] leading-none tracking-[-0.03em]">
                      {item.label}
                      <span className="eyebrow">0{i + 1}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="shell flex flex-wrap items-center justify-between gap-4 pb-10 text-sm text-muted">
              <ThemeToggle />
              <a href={`mailto:${site.email}`} className="text-fg">
                {site.email}
              </a>
              {activeSocials().map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

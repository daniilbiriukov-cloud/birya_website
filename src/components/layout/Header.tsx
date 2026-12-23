"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/Button";
import { Glide } from "@/components/ui/Glide";
import { activeSocials, navigation, site, siteText } from "@/data/site";
import { useT } from "@/i18n/client";
import { splitPath } from "@/i18n/config";
import Link from "@/i18n/Link";
import { cn } from "@/lib/utils";
import { LangSwitch } from "./LangSwitch";
import { getLenis, smoothScrollTo } from "./SmoothScroll";
import { ThemeToggle } from "./ThemeToggle";

const TEXT = {
  en: { home: "BIRYA — home", primary: "Main menu", open: "Open menu", close: "Close menu" },
  sl: { home: "BIRYA — domača stran", primary: "Glavni meni", open: "Odpri meni", close: "Zapri meni" },
  ru: { home: "BIRYA — главная", primary: "Главное меню", open: "Открыть меню", close: "Закрыть меню" },
};

type Item = (typeof navigation)[number];

/** Floating rounded bar, always in view. */
export function Header() {
  const { path } = splitPath(usePathname());
  const isHome = path === "/" || path === "/index.html";
  const site_ = useT(siteText);
  const t = useT(TEXT);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // On the home page the menu follows the section in view.
  useEffect(() => {
    if (!isHome) return setSection(null);
    // "contact" has no menu item of its own: reaching it clears the mark.
    const els = [...navigation.map((n) => n.id), "contact"].map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setSection(e.target.id === "contact" ? null : e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < window.innerHeight * 0.5 && setSection(null);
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

  useEffect(() => setOpen(false), [path]);

  const active = isHome ? section : (navigation.find((n) => path.startsWith(n.href))?.id ?? null);
  const shown = hover ?? active;

  const onNavClick = (e: React.MouseEvent, item: Item) => {
    const el = isHome ? document.getElementById(item.id) : null;
    if (!el) return;
    e.preventDefault();
    smoothScrollTo(el);
    history.replaceState(null, "", `#${item.id}`);
  };

  return (
    <>
      <header className="site-header pointer-events-none fixed inset-x-0 top-0 z-50 px-3 pt-3">
        <div
          className={cn(
            "pointer-events-auto relative mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr] rounded-full border pl-6 pr-3 backdrop-blur-xl transition-[background-color,border-color,box-shadow] duration-500",
            open ? "border-transparent" : scrolled ? "border-line bg-bg shadow-[var(--shadow-md)]" : "border-line bg-bg/50",
          )}
        >
          <Link href="/" aria-label={t.home} className="relative z-10 justify-self-start text-fg">
            <Logo />
          </Link>

          <nav aria-label={t.primary} className="hidden lg:block">
            <ul className="relative flex items-center" onPointerLeave={() => setHover(null)}>
              <Glide on={shown} className="bg-accent-fill" />
              {navigation.map((item) => (
                <li key={item.id} data-glide={item.id}>
                  <Link
                    href={isHome ? `/#${item.id}` : item.href}
                    onClick={(e) => onNavClick(e, item)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setHover(item.id)}
                    aria-current={active === item.id ? (isHome ? "location" : "page") : undefined}
                    className={cn("relative z-10 block rounded-full px-[1.125rem] py-2 text-[0.9375rem] font-medium transition-colors duration-300", shown === item.id ? "text-on-accent" : active === item.id ? "text-fg" : "text-fg2")}
                  >
                    {site_.nav[item.id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2 justify-self-end">
            <LangSwitch />
            <ThemeToggle className="max-sm:hidden" />
            <Button href="/contact" size="sm" className="hidden xl:inline-flex">
              {site_.talk}
            </Button>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? t.close : t.open}
              className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-full border border-line lg:hidden"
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
            aria-label={t.primary}
            className="fixed inset-0 z-40 flex flex-col bg-bg lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <nav aria-label={t.primary} className="shell relative mt-28 flex-1">
              <ul>
                {[...navigation, { id: "contact", href: "/contact" } as const].map((item, i) => (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 + i * 0.045, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link href={item.href} onClick={() => setOpen(false)} className="block border-b border-line py-4 font-display text-[2rem] leading-none tracking-[-0.03em]">
                      {site_.nav[item.id]}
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
              {activeSocials().length > 0 && (
                <div className="flex w-full gap-6 border-t border-line pt-4">
                  {activeSocials().map((s) => (
                    <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="text-fg2">
                      {s.label} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

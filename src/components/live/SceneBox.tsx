"use client";

import { useEffect, useRef } from "react";
import { useLang } from "@/i18n/client";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useTheme } from "@/hooks/useTheme";
import { autopilot } from "./scenes/autopilot";
import { circuit } from "./scenes/circuit";

const SCENES = { autopilot, circuit };

/** Draws a scene filling its parent, on a transparent background. Pauses off-screen. */
export default function SceneBox({ name }: { name: keyof typeof SCENES }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dark = useTheme() === "dark";
  const reduced = useReducedMotion();
  const lang = useLang();
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let draw: ((t: number) => void) | null = null;
    let dpr = 1;
    let time = 13;
    let visible = false;
    const paint = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      draw?.(time);
      ctx.restore();
    };
    const measure = () => {
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      if (!W || !H) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const root = getComputedStyle(document.documentElement);
      const body = getComputedStyle(document.body).fontFamily;
      draw = SCENES[name].create({
        ctx, W, H, dark, lang,
        accent: root.getPropertyValue("--accent").trim(),
        stage: { x: 0, y: 0, w: W, h: H },
        sans: body,
        display: `${root.getPropertyValue("--display")}, ${body}`,
        mono: `${root.getPropertyValue("--font-plex-mono") || "monospace"}, monospace`,
      });
      paint();
    };
    measure();
    let alive = true;
    document.fonts.ready.then(() => alive && measure());
    const ro = new ResizeObserver(measure);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    let raf = 0;
    let last = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      if (!visible) return;
      time += dt;
      paint();
    };
    if (!reduced) raf = requestAnimationFrame(loop);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [name, dark, reduced, lang]);
  return <canvas ref={ref} className="absolute inset-0 size-full" />;
}

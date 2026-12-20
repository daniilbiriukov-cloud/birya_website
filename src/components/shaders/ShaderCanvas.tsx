"use client";

import { useEffect, useRef, useState } from "react";
import { Mesh, Program, Renderer, Triangle } from "ogl";
import { VERTEX } from "./programs";
import { cn } from "@/lib/utils";

export type ShaderCanvasProps = {
  fragment: string;
  className?: string;
  /** Render-resolution multiplier (0.3–1). Soft gradients look identical at ~0.5. */
  quality?: number;
  maxDpr?: number;
  intensity?: number;
  speed?: number;
  hue?: number;
  scale?: number;
  /** How quickly the composition follows the cursor (lower = more inertia). */
  follow?: number;
  /** Render a single still frame (reduced motion). */
  still?: boolean;
  onUnsupported?: () => void;
  label?: string;
};

const PALETTE_VARS = ["--g-base", "--g-1", "--g-2", "--g-3", "--g-4", "--g-5", "--g-6"] as const;
const UNIFORMS = ["uBase", "uC1", "uC2", "uC3", "uC4", "uC5", "uC6"] as const;

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.trim().replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function readPalette(): Array<[number, number, number]> {
  const cs = getComputedStyle(document.documentElement);
  return PALETTE_VARS.map((v) => hexToRgb(cs.getPropertyValue(v) || "#888888"));
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/**
 * Lightweight full-surface GLSL renderer (OGL).
 * - Palette comes from the active theme's CSS variables and cross-fades on theme change.
 * - Pointer influence is eased (inertia) and also produces a decaying velocity.
 * - Renders at reduced resolution, caps DPR, pauses off-screen / in background tabs,
 *   renders a still frame for reduced motion and releases the GL context on unmount.
 */
export default function ShaderCanvas({
  fragment,
  className,
  quality = 0.5,
  maxDpr = 1.5,
  intensity = 1,
  speed = 1,
  hue = 0,
  scale = 1,
  follow = 0.03,
  still = false,
  onUnsupported,
  label,
}: ShaderCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const params = useRef({ intensity, speed, hue, scale, follow });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    params.current = { intensity, speed, hue, scale, follow };
  }, [intensity, speed, hue, scale, follow]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (!webglAvailable()) {
      onUnsupported?.();
      return;
    }
    const mobile = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : maxDpr) * (mobile ? Math.min(quality, 0.4) : quality);

    let renderer: Renderer;
    try {
      renderer = new Renderer({ dpr, alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    } catch {
      onUnsupported?.();
      return;
    }
    const gl = renderer.gl;
    if (!gl) {
      onUnsupported?.();
      return;
    }
    const canvas = gl.canvas as HTMLCanvasElement;
    Object.assign(canvas.style, { width: "100%", height: "100%", display: "block" });
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    const palette = readPalette();
    const target = palette.map((c) => [...c] as [number, number, number]);
    const uniforms: Record<string, { value: number | number[] }> = {
      uTime: { value: 0 },
      uResolution: { value: [1, 1] },
      uPointer: { value: [0, 0] },
      uVelocity: { value: [0, 0] },
      uIntensity: { value: params.current.intensity * (mobile ? 0.85 : 1) },
      uHue: { value: params.current.hue },
      uScale: { value: params.current.scale },
    };
    UNIFORMS.forEach((u, i) => (uniforms[u] = { value: palette[i] }));

    let program: Program;
    try {
      program = new Program(gl, { vertex: VERTEX, fragment, uniforms });
    } catch {
      canvas.remove();
      onUnsupported?.();
      return;
    }
    const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

    let time = 14;
    let raf = 0;
    let last = performance.now();
    let visible = true;
    let first = true;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, px: 0, py: 0 };

    const draw = () => {
      const p = params.current;
      uniforms.uTime.value = time;
      uniforms.uIntensity.value = p.intensity * (mobile ? 0.85 : 1);
      uniforms.uHue.value = p.hue;
      uniforms.uScale.value = p.scale;
      uniforms.uPointer.value = [pointer.x, pointer.y];
      uniforms.uVelocity.value = [pointer.vx, pointer.vy];
      renderer.render({ scene: mesh });
      if (first) {
        first = false;
        setReady(true);
      }
    };

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      uniforms.uResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
      if (still) draw();
    };

    // Theme change → cross-fade palette uniforms
    let fade = 1;
    const mo = new MutationObserver(() => {
      readPalette().forEach((c, i) => (target[i] = c));
      fade = 0;
      if (still) {
        UNIFORMS.forEach((u, i) => (uniforms[u].value = target[i]));
        draw();
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      pointer.tx = Math.max(-1.4, Math.min(1.4, ((e.clientX - r.left) / r.width) * 2 - 1));
      pointer.ty = Math.max(-1.4, Math.min(1.4, -(((e.clientY - r.top) / r.height) * 2 - 1)));
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || document.hidden) return;
      time += dt * params.current.speed * (mobile ? 0.7 : 1);
      // Gentle autonomous drift when nobody is steering (touch devices, idle)
      const idle = mobile ? 1 : 0;
      const ax = idle ? Math.sin(time * 0.21) * 0.45 : pointer.tx;
      const ay = idle ? Math.cos(time * 0.17) * 0.35 : pointer.ty;
      const k = params.current.follow;
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.x += (ax - pointer.x) * k;
      pointer.y += (ay - pointer.y) * k;
      pointer.vx += ((pointer.x - pointer.px) * 30 - pointer.vx) * 0.06;
      pointer.vy += ((pointer.y - pointer.py) * 30 - pointer.vy) * 0.06;
      if (fade < 1) {
        fade = Math.min(1, fade + dt / 0.7);
        UNIFORMS.forEach((u, i) => {
          const cur = uniforms[u].value as number[];
          uniforms[u].value = cur.map((c, j) => c + (target[i][j] - c) * Math.min(1, fade * 0.35 + 0.08));
        });
      }
      draw();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting), { threshold: 0 });
    io.observe(host);
    if (!still) window.addEventListener("pointermove", onPointer, { passive: true });

    resize();
    if (still) draw();
    else raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("pointermove", onPointer);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fragment, still, quality, maxDpr]);

  return (
    <div
      ref={hostRef}
      className={cn("absolute inset-0 transition-opacity duration-[1400ms] ease-out", ready ? "opacity-100" : "opacity-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
    />
  );
}

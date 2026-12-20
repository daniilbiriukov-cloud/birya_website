"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { PEARL } from "./programs";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const ShaderCanvas = dynamic(() => import("./ShaderCanvas"), { ssr: false });

/**
 * BIRYA's signature: an interactive generative gradient with a fine static grain.
 * A CSS gradient is painted first (and stays as the fallback); the shader fades in over it.
 */
export function GradientBackground({
  className,
  intensity = 1,
  quality = 0.5,
  grain = true,
  eager = false,
  hue = 0,
  scale,
}: {
  className?: string;
  intensity?: number;
  quality?: number;
  grain?: boolean;
  eager?: boolean;
  /** Rotates the palette's hue (radians) — small values only, e.g. 0.25 for the Lab. */
  hue?: number;
  /** Size of the colour fields; larger values give more, smaller shapes. */
  scale?: number;
}) {
  const reduced = useReducedMotion();
  const [unsupported, setUnsupported] = useState(false);
  const [near, setNear] = useState(eager);
  const ref = useRef<HTMLDivElement>(null);
  // Create the WebGL context only when the section approaches the viewport.
  useEffect(() => {
    if (near || !ref.current) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "600px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [near]);
  return (
    <div ref={ref} className={cn("pointer-events-none absolute inset-0 overflow-hidden", grain && "grain", className)} aria-hidden="true">
      <div className="gradient-fallback absolute inset-0" />
      {near && !unsupported && (
        <ShaderCanvas fragment={PEARL} quality={quality} intensity={intensity} hue={hue} scale={scale} still={reduced} onUnsupported={() => setUnsupported(true)} />
      )}
    </div>
  );
}

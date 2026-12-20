"use client";

import { useEffect, useState } from "react";
import { WOLF_EDGES, WOLF_NODES, WOLF_PATH, WOLF_VIEWBOX } from "@/lib/wolf";
import { useInView } from "@/hooks/useInView";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

type Props = {
  size?: number | string;
  className?: string;
  /** "inview" assembles when scrolled into view, true assembles on mount. */
  play?: boolean | "inview";
  duration?: number;
  solid?: boolean;
  strokeWidth?: number;
};

/** The wolf assembled from nodes and lines — BIRYA's motion signature. */
export function WolfConstruct({ size = 160, className, play = "inview", duration = 1.6, solid = true, strokeWidth = 0.35 }: Props) {
  const [ref, inView] = useInView<SVGSVGElement>({ threshold: 0.3 });
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return setOn(true);
    if (play === true) {
      const t = requestAnimationFrame(() => setOn(true));
      return () => cancelAnimationFrame(t);
    }
    if (play === "inview" && inView) setOn(true);
  }, [play, inView]);

  const step = duration / (WOLF_EDGES.length + 4);

  return (
    <svg ref={ref} viewBox={WOLF_VIEWBOX} style={{ width: size, height: size }} className={cn("overflow-visible", className)} aria-hidden="true">
      {solid && (
        <path
          d={WOLF_PATH}
          fillRule="evenodd"
          fill="currentColor"
          style={{
            opacity: on ? 0.1 : 0,
            transition: `opacity 1.2s ease ${duration * 0.85}s`,
          }}
        />
      )}
      <g stroke="currentColor" strokeWidth={strokeWidth} fill="none" strokeLinecap="round">
        {WOLF_EDGES.map(([a, b], i) => {
          const [x1, y1] = WOLF_NODES[a];
          const [x2, y2] = WOLF_NODES[b];
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              pathLength={1}
              strokeDasharray="1"
              style={{
                strokeDashoffset: on ? 0 : 1,
                opacity: i < 9 ? 0.95 : 0.45,
                transition: `stroke-dashoffset ${step * 4}s cubic-bezier(.16,1,.3,1) ${i * step}s`,
              }}
            />
          );
        })}
      </g>
      <g fill="currentColor">
        {WOLF_NODES.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={(i === 9 || i === 12 ? 2.6 : 1.9) * strokeWidth}
            className={i === 9 || i === 12 ? "text-accent" : undefined}
            fill={i === 9 || i === 12 ? "var(--color-signal)" : "currentColor"}
            style={{
              transformOrigin: `${x}px ${y}px`,
              transform: on ? "scale(1)" : "scale(0)",
              transition: `transform .5s cubic-bezier(.16,1,.3,1) ${i * step * 1.4}s`,
            }}
          />
        ))}
      </g>
    </svg>
  );
}

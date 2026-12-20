"use client";
import { useId } from "react";

type Props = { height?: number; className?: string; registered?: boolean };

/**
 * Custom BIRYA wordmark — monoline geometric letters drawn as SVG strokes.
 * The final A is cut as an open Λ, echoing the wolf's ear.
 */
export function Wordmark({ height = 16, className, registered = true }: Props) {
  const id = useId().replace(/:/g, "");
  const width = (height / 24) * (registered ? 99 : 90);
  return (
    <svg
      viewBox={`0 0 ${registered ? 99 : 90} 24`}
      width={width}
      height={height}
      className={className}
      role="img"
      aria-label="BIRYA"
    >
      <defs>
        <clipPath id={`wm-${id}`}>
          <rect x="-2" y="0" width="96" height="24" />
        </clipPath>
      </defs>
      <g
        clipPath={`url(#wm-${id})`}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="miter"
        strokeMiterlimit="10"
      >
        {/* B */}
        <path d="M1.5 0V24M1.5 1.5H8.25A5.25 5.25 0 0 1 8.25 12H1.5M1.5 12H9A5.25 5.25 0 0 1 9 22.5H1.5" />
        {/* I */}
        <path d="M23.5 0V24" />
        {/* R */}
        <g transform="translate(31 0)">
          <path d="M1.5 0V24M1.5 1.5H8.25A5.25 5.25 0 0 1 8.25 12H1.5M7.6 12L14.2 25" />
        </g>
        {/* Y */}
        <g transform="translate(52 0)">
          <path d="M-0.6 -1.6L7.5 12L15.6 -1.6M7.5 12V24" />
        </g>
        {/* Λ */}
        <g transform="translate(73 0)">
          <path d="M-0.4 25.5L8 1L16.4 25.5" />
        </g>
      </g>
      {registered && (
        <g fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.8">
          <circle cx="95.5" cy="3.5" r="3" />
          <path d="M94.4 5.6V1.5H95.9A1.05 1.05 0 0 1 95.9 3.6H94.4M95.6 3.6L96.7 5.6" />
        </g>
      )}
    </svg>
  );
}

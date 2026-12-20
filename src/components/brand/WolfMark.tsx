import { WOLF_CREST, WOLF_PATH, WOLF_VIEWBOX } from "@/lib/wolf";

type Props = {
  size?: number | string;
  className?: string;
  crest?: boolean;
  title?: string;
};

/** Solid geometric wolf mark. Inherits colour via currentColor (near-black, warm white, graphite). */
export function WolfMark({ size = 28, className, crest = false, title }: Props) {
  return (
    <svg
      viewBox={WOLF_VIEWBOX}
      width={size}
      height={size}
      className={className}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path d={WOLF_PATH + (crest ? WOLF_CREST : "")} fillRule="evenodd" />
    </svg>
  );
}

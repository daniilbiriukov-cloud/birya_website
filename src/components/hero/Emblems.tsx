import { WolfMark } from "@/components/brand/WolfMark";

/** Outline of a gear: `teeth` trapezoid teeth around (cx, cy), one of them pointing at `phase` (radians). m = module. */
function gear(cx: number, cy: number, teeth: number, m: number, phase: number, hole: number) {
  const pitch = (Math.PI * 2) / teeth;
  const root = (teeth / 2 - 1.2) * m;
  const tip = (teeth / 2 + 0.7) * m;
  const at = (r: number, a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`;
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a = phase + i * pitch;
    d += `${i ? "L" : "M"}${at(root, a - pitch * 0.25)}L${at(tip, a - pitch * 0.095)}A${tip.toFixed(2)} ${tip.toFixed(2)} 0 0 1 ${at(tip, a + pitch * 0.095)}L${at(root, a + pitch * 0.25)}A${root.toFixed(2)} ${root.toFixed(2)} 0 0 1 ${at(root, a + pitch * 0.75)}`;
  }
  const h = (hole * m).toFixed(2);
  return `${d}ZM${(cx + hole * m).toFixed(2)} ${cy}a${h} ${h} 0 1 0 -${(2 * hole * m).toFixed(2)} 0a${h} ${h} 0 1 0 ${(2 * hole * m).toFixed(2)} 0Z`;
}

// Two gears that really mesh: same module, a tooth of one in a gap of the other, a little air between them.
const M = 4;
const DIR = (-38 * Math.PI) / 180;
const A = { x: 29, y: 41.5, n: 12 };
const B = { x: +(A.x + 10.35 * M * Math.cos(DIR)).toFixed(2), y: +(A.y + 10.35 * M * Math.sin(DIR)).toFixed(2), n: 8 };
const BIG = gear(A.x, A.y, A.n, M, DIR, 2.5);
const SMALL = gear(B.x, B.y, B.n, M, DIR + Math.PI + Math.PI / B.n, 1.5);

const spin = (g: { x: number; y: number }, tooth: string) => ({ transformOrigin: `${g.x}px ${g.y}px`, "--tooth": tooth }) as React.CSSProperties;

/** Engineering, as a letter in the headline: two meshing gears that turn one tooth at a time. */
export function GearEmblem() {
  return (
    <svg viewBox="0 0 81 71" className="inline-block h-[0.86em] w-auto overflow-visible align-[-0.08em]" fillRule="evenodd" strokeLinejoin="round" strokeWidth="1.2">
      <path d={BIG} className="gear fill-fg stroke-fg" style={spin(A, "30deg")} />
      <path d={SMALL} className="gear fill-accent stroke-accent" style={spin(B, "-45deg")} />
    </svg>
  );
}

/** The wolf of the brand, at the height of a capital. */
export function WolfEmblem() {
  return <WolfMark size={64} className="inline-block !h-[0.76em] !w-auto align-[-0.02em]" />;
}

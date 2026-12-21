import type { Lang } from "@/i18n/config";

/** Shared kit for the live illustrations: plain Canvas 2D, every frame a pure function of time. */

export type Rect = { x: number; y: number; w: number; h: number };
export type Env = {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  stage: Rect;
  dark: boolean;
  lang: Lang;
  /** The site's green, as #rrggbb. */
  accent: string;
  sans: string;
  display: string;
  mono: string;
};
export type Scene = {
  create: (env: Env) => (t: number) => void;
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const out = (t: number) => 1 - Math.pow(1 - clamp(t), 4);
export const mod = (a: number, n: number) => ((a % n) + n) % n;
export const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const rgba = (hex: string, a: number) => `rgba(${parse(hex).join(",")},${clamp(a).toFixed(3)})`;
export const blend = (a: string, b: string, t: number) => {
  const A = parse(a);
  const B = parse(b);
  return `#${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, "0")).join("")}`;
};

export function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function check(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, p = 1) {
  const a = clamp(p * 2.4);
  const b = clamp(p * 2.4 - 1);
  ctx.beginPath();
  ctx.moveTo(x - s * 0.5, y + s * 0.02);
  ctx.lineTo(x - s * 0.5 + s * 0.36 * a, y + s * 0.02 + s * 0.34 * a);
  if (b > 0) ctx.lineTo(x - s * 0.14 + s * 0.64 * b, y + s * 0.36 - s * 0.72 * b);
  ctx.stroke();
}

/** Rounded label centred on (x, y). Returns its width. */
export function pill(env: Env, text: string, x: number, y: number, o: { bg: string; fg: string; line?: string; font?: string; dot?: string; h?: number; alpha?: number; align?: "center" | "left" }) {
  const { ctx } = env;
  const h = o.h ?? 28;
  ctx.save();
  ctx.globalAlpha *= clamp(o.alpha ?? 1);
  ctx.font = o.font ?? `500 13px ${env.sans}`;
  const w = ctx.measureText(text).width + 24 + (o.dot ? 13 : 0);
  const left = o.align === "left" ? x : x - w / 2;
  box(ctx, left, y - h / 2, w, h, h / 2);
  ctx.fillStyle = o.bg;
  ctx.fill();
  if (o.line) {
    ctx.strokeStyle = o.line;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  if (o.dot) {
    ctx.beginPath();
    ctx.arc(left + 15, y, 3.5, 0, 7);
    ctx.fillStyle = o.dot;
    ctx.fill();
  }
  ctx.fillStyle = o.fg;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, left + 12 + (o.dot ? 13 : 0), y + 0.5);
  ctx.restore();
  return w;
}

export type Path = { pts: Array<[number, number]>; at: number[]; len: number };
export function path(pts: Array<[number, number]>): Path {
  const at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, at, len: at[at.length - 1] };
}
export function pointAt(p: Path, d: number): [number, number] {
  const v = clamp(d, 0, p.len);
  let i = 1;
  while (i < p.at.length - 1 && p.at[i] < v) i++;
  const k = (v - p.at[i - 1]) / (p.at[i] - p.at[i - 1] || 1);
  return [lerp(p.pts[i - 1][0], p.pts[i][0], k), lerp(p.pts[i - 1][1], p.pts[i][1], k)];
}
export function trace(ctx: CanvasRenderingContext2D, p: Path, a = 0, b = p.len) {
  ctx.beginPath();
  ctx.moveTo(...pointAt(p, a));
  for (let i = 1; i < p.pts.length - 1; i++) if (p.at[i] > a && p.at[i] < b) ctx.lineTo(...p.pts[i]);
  ctx.lineTo(...pointAt(p, b));
}
/** A bright head with a fading tail travelling along a path. */
export function comet(ctx: CanvasRenderingContext2D, p: Path, head: number, tail: number, color: string, width: number, alpha = 1) {
  const n = 9;
  ctx.lineCap = "round";
  for (let i = 0; i < n; i++) {
    const a = head - tail * (1 - i / n);
    const b = head - tail * (1 - (i + 1) / n);
    if (b <= 0 || a >= p.len) continue;
    ctx.strokeStyle = rgba(color, alpha * Math.pow((i + 1) / n, 2));
    ctx.lineWidth = width * lerp(0.5, 1, i / n);
    trace(ctx, p, Math.max(0, a), Math.min(p.len, b));
    ctx.stroke();
  }
  if (head > 0 && head < p.len) {
    const [x, y] = pointAt(p, head);
    const g = ctx.createRadialGradient(x, y, 0, x, y, width * 6);
    g.addColorStop(0, rgba(color, 0.55 * alpha));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - width * 6, y - width * 6, width * 12, width * 12);
  }
}

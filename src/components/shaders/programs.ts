/**
 * GLSL programs for BIRYA (GLSL ES 1.00 — runs on WebGL1 and WebGL2).
 * Shared uniform contract:
 *   uTime, uResolution, uPointer (-1..1, eased), uVelocity (eased pointer velocity),
 *   uIntensity, uScale, uHue (radians), uBase + uC1..uC6 (theme palette, linear RGB 0..1)
 */

export const VERTEX = /* glsl */ `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const COMMON = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec2 uVelocity;
uniform float uIntensity;
uniform float uScale;
uniform float uHue;
uniform vec3 uBase;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uC4;
uniform vec3 uC5;
uniform vec3 uC6;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}
vec3 hueShift(vec3 c, float a) {
  const vec3 k = vec3(0.57735);
  float ca = cos(a);
  return c * ca + cross(k, c) * sin(a) + k * dot(k, c) * (1.0 - ca);
}
vec2 screenUv() {
  vec2 frag = vUv * uResolution;
  return (frag - 0.5 * uResolution) / uResolution.y;
}
float aspect() { return uResolution.x / uResolution.y; }
vec2 pointerUv() { return uPointer * vec2(0.5 * aspect(), 0.5); }
/* static dither — breaks banding without animated noise */
vec3 finish(vec3 col) {
  col = hueShift(col, uHue);
  col += (hash(vUv * uResolution) - 0.5) / 255.0 * 2.0;
  return clamp(col, 0.0, 1.0);
}
vec3 field(vec3 col, vec3 c, vec2 w, vec2 center, float k, float s) {
  vec2 d = w - center;
  return mix(col, c, clamp(exp(-dot(d, d) * k) * s, 0.0, 1.0));
}
`;

/* ───────────── Pearl Field — the BIRYA signature gradient ───────────── */
export const PEARL = COMMON + /* glsl */ `
void main() {
  vec2 uv = screenUv();
  float t = uTime * 0.055;
  float a = aspect();

  // The cursor influences the whole composition: a gentle parallax shift,
  // plus a broad, velocity-driven swirl that decays with inertia.
  vec2 pp = pointerUv();
  vec2 dp = uv - pp;
  float reach = exp(-dot(dp, dp) * 1.6);
  vec2 swirl = vec2(-dp.y, dp.x) * reach * length(uVelocity) * 0.9 + uVelocity * reach * 0.22;

  vec2 p = uv * uScale + uPointer * vec2(0.045, 0.035) + swirl;
  vec2 q = vec2(fbm(p * 1.05 + vec2(0.0, t)), fbm(p * 1.05 + vec2(5.2, -t * 0.8)));
  vec2 r = vec2(fbm(p * 1.25 + 1.8 * q + vec2(1.7, 9.2) + t * 0.6), fbm(p * 1.25 + 1.8 * q + vec2(8.3, 2.8) - t * 0.5));
  vec2 w = p + 0.48 * (r - 0.5) + 0.18 * (q - 0.5);

  // drifting colour fields at different depths (parallax with the pointer)
  vec2 c1 = vec2( 0.42 * a * 0.5 + 0.16 * sin(t * 1.3 + 1.0),  0.18 + 0.12 * cos(t * 1.1)) + uPointer * 0.05;
  vec2 c2 = vec2(-0.48 * a * 0.5 + 0.18 * cos(t * 0.9 + 2.0), -0.22 + 0.14 * sin(t * 1.2 + 0.4)) - uPointer * 0.035;
  vec2 c3 = vec2( 0.05 + 0.24 * sin(t * 0.7 + 4.0), -0.36 + 0.1 * cos(t * 0.8)) + uPointer * 0.025;
  vec2 c4 = vec2(-0.2 * a * 0.5 + 0.2 * cos(t + 3.0), 0.34 + 0.08 * sin(t * 1.4)) - uPointer * 0.02;
  vec2 c5 = vec2( 0.62 * a * 0.5 + 0.1 * sin(t * 1.6), -0.3 + 0.1 * cos(t * 0.9 + 1.2)) + uPointer * 0.06;

  vec3 col = uBase;
  col = field(col, uC4, w, c2, 2.2, 0.95 * uIntensity);
  col = field(col, uC3, w, c1, 2.6, 0.95 * uIntensity);
  col = field(col, uC5, w, c3, 3.0, 0.85 * uIntensity);
  col = field(col, uC2, w, c4, 3.4, 0.7 * uIntensity);
  col = field(col, uC6, w, c5, 9.0, 0.32 * uIntensity);

  // soft pearlescent sheen travelling through the warped field
  float sheen = smoothstep(0.42, 0.95, fbm(w * 1.6 + vec2(t * 0.8, -t * 0.5)));
  col = mix(col, uC1, sheen * 0.42);

  // keep the lower-left calm for typography
  float calm = 1.0 - smoothstep(-0.2, 0.9, uv.x / a + 0.25 - uv.y * 0.6);
  col = mix(col, uBase, calm * 0.18);

  gl_FragColor = vec4(finish(col), 1.0);
}`;

/* ───────────── Silk — domain-warped fluid in the theme palette ───────────── */
export const SILK = COMMON + /* glsl */ `
void main() {
  vec2 uv = screenUv();
  float t = uTime * 0.08;
  vec2 p = uv * 1.8 * uScale + uPointer * 0.25;
  vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));
  vec2 r = vec2(fbm(p + 3.5 * q + vec2(1.7, 9.2) + t * 0.6), fbm(p + 3.5 * q + vec2(8.3, 2.8)));
  float f = fbm(p + 3.5 * r);
  vec3 col = mix(uBase, uC4, smoothstep(0.2, 0.8, f) * uIntensity);
  col = mix(col, uC3, smoothstep(0.35, 0.95, length(q)) * 0.7 * uIntensity);
  col = mix(col, uC5, smoothstep(0.55, 1.0, r.x) * 0.6);
  col = mix(col, uC1, smoothstep(0.62, 0.9, f) * 0.6);
  col = mix(col, uC6, smoothstep(0.78, 1.0, f) * 0.25);
  gl_FragColor = vec4(finish(col), 1.0);
}`;

/* ───────────── Contours — topographic iso-lines ───────────── */
export const CONTOURS = COMMON + /* glsl */ `
void main() {
  vec2 uv = screenUv();
  float t = uTime;
  float lift = exp(-length(uv - pointerUv()) * 4.5) * 0.22;
  float f = fbm(uv * 2.0 * uScale + vec2(t * 0.025, -t * 0.018)) + lift;
  float bands = f * 15.0;
  float line = 1.0 - smoothstep(0.02, 0.07, abs(fract(bands) - 0.5));
  float major = 1.0 - smoothstep(0.03, 0.09, abs(fract(bands / 5.0) - 0.5) * 5.0);
  vec3 col = mix(uBase, uC2, f * 0.5);
  col = mix(col, uC6, line * 0.35);
  col = mix(col, uC4, major * 0.8 * uIntensity);
  col = mix(col, uC3, line * lift * 3.0 * uIntensity);
  gl_FragColor = vec4(finish(col), 1.0);
}`;

/* ───────────── Halftone — a procedural dot screen over a flowing field ───────────── */
export const HALFTONE = COMMON + /* glsl */ `
void main() {
  vec2 uv = screenUv();
  float t = uTime * 0.07;
  vec2 pp = pointerUv();
  float f = fbm(uv * 1.6 * uScale + vec2(t, -t * 0.6) + uPointer * 0.2);
  f += exp(-dot(uv - pp, uv - pp) * 9.0) * 0.35;
  float cells = 70.0 / uScale;
  vec2 g = uv * cells;
  vec2 gf = fract(g) - 0.5;
  float radius = mix(0.04, 0.46, smoothstep(0.25, 0.85, f)) * uIntensity;
  float dotm = 1.0 - smoothstep(radius - 0.06, radius, length(gf));
  vec3 paper = mix(uBase, uC1, 0.5);
  vec3 ink = mix(uC6, uC4, smoothstep(0.3, 0.9, fbm(uv * 0.8 - t)));
  vec3 col = mix(paper, ink, dotm * 0.85);
  gl_FragColor = vec4(finish(col), 1.0);
}`;

/* ───────────── Mist bands — light through trees, reimagined in pearl ───────────── */
export const MIST = COMMON + /* glsl */ `
void main() {
  vec2 uv = screenUv();
  float t = uTime * 0.05;
  vec3 col = mix(uBase, uC1, smoothstep(-0.6, 0.6, uv.y) * 0.6);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float sx = uv.x * (4.0 + fi * 3.0) * uScale + fi * 11.0 + uPointer.x * 0.15 * (fi + 1.0);
    float id = floor(sx);
    float fx = fract(sx) - 0.5;
    float present = step(0.4, hash(vec2(id, fi)));
    float w = 0.08 + 0.12 * hash(vec2(id + 3.0, fi));
    float band = present * (1.0 - smoothstep(0.0, w, abs(fx)));
    vec3 bc = i == 0 ? uC3 : (i == 1 ? uC4 : (i == 2 ? uC2 : uC5));
    col = mix(col, bc, band * (0.35 - fi * 0.05) * uIntensity);
    col = mix(col, uC1, fbm(vec2(uv.x * 2.0 + t * (fi + 1.0), uv.y * 3.0 - t)) * 0.12);
  }
  gl_FragColor = vec4(finish(col), 1.0);
}`;

/* ───────────── Signal Wolf — exact SDF of the BIRYA mark ───────────── */
export const WOLF_FIELD = COMMON + /* glsl */ `
vec2 V(float x, float y) { return vec2((x - 32.0) / 64.0, (31.0 - y) / 64.0) * 0.62; }
void edge(vec2 p, vec2 a, vec2 b, inout float d, inout float s) {
  vec2 e = b - a;
  vec2 w = p - a;
  vec2 bb = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
  d = min(d, dot(bb, bb));
  bvec3 c = bvec3(p.y >= a.y, p.y < b.y, e.x * w.y > e.y * w.x);
  if (all(c) || all(not(c))) s *= -1.0;
}
float sdWolf(vec2 p) {
  vec2 v0 = V(11.0, 3.0); vec2 v1 = V(24.0, 15.0); vec2 v2 = V(40.0, 15.0);
  vec2 v3 = V(53.0, 3.0); vec2 v4 = V(58.0, 33.0); vec2 v5 = V(43.0, 46.0);
  vec2 v6 = V(32.0, 60.0); vec2 v7 = V(21.0, 46.0); vec2 v8 = V(6.0, 33.0);
  float d = dot(p - v0, p - v0);
  float s = 1.0;
  edge(p, v0, v8, d, s); edge(p, v1, v0, d, s); edge(p, v2, v1, d, s);
  edge(p, v3, v2, d, s); edge(p, v4, v3, d, s); edge(p, v5, v4, d, s);
  edge(p, v6, v5, d, s); edge(p, v7, v6, d, s); edge(p, v8, v7, d, s);
  return s * sqrt(d);
}
void main() {
  vec2 uv = screenUv();
  float t = uTime;
  vec2 warp = (vec2(fbm(uv * 3.0 + t * 0.05), fbm(uv * 3.0 - t * 0.05)) - 0.5) * 0.03;
  float d = sdWolf((uv + warp - uPointer * 0.03) / uScale);
  float rings = smoothstep(0.8, 1.0, 0.5 + 0.5 * sin(d * 90.0 - t * 1.4)) * exp(-max(d, 0.0) * 3.5) * step(0.0, d);
  vec3 col = mix(uBase, uC2, fbm(uv * 1.4 + t * 0.02) * 0.6);
  col = mix(col, uC4, rings * 0.8 * uIntensity);
  col = mix(col, uC6, exp(-abs(d) * 140.0) * uIntensity);
  col = mix(col, mix(uC6, uBase, 0.35), step(d, 0.0) * 0.9);
  gl_FragColor = vec4(finish(col), 1.0);
}`;

export type ShaderPresetId = "pearl" | "silk" | "contours" | "halftone" | "mist" | "wolf";

export const SHADER_PRESETS: Record<ShaderPresetId, { id: ShaderPresetId; name: string; kind: string; fragment: string; note: string; swatch: string }> = {
  pearl: {
    id: "pearl",
    name: "Pearl Field",
    kind: "Signature gradient",
    fragment: PEARL,
    note: "Five drifting colour fields in a double domain-warped space. The cursor nudges the whole composition with inertia.",
    swatch: "radial-gradient(60% 70% at 75% 30%, var(--g-3), transparent 60%), radial-gradient(60% 60% at 25% 75%, var(--g-4), transparent 60%), var(--g-base)",
  },
  silk: {
    id: "silk",
    name: "Silk",
    kind: "Fluid study",
    fragment: SILK,
    note: "Three stages of domain warping (fbm of fbm of fbm) mapped to the theme palette.",
    swatch: "conic-gradient(from 210deg at 40% 60%, var(--g-4), var(--g-3), var(--g-1), var(--g-5), var(--g-4))",
  },
  contours: {
    id: "contours",
    name: "Contours",
    kind: "Procedural pattern",
    fragment: CONTOURS,
    note: "Iso-lines of an evolving height field, with major contours every fifth band. The pointer lifts the terrain.",
    swatch: "repeating-radial-gradient(circle at 30% 70%, var(--g-base) 0 7px, var(--g-6) 8px, var(--g-base) 9px)",
  },
  halftone: {
    id: "halftone",
    name: "Halftone",
    kind: "Generative print",
    fragment: HALFTONE,
    note: "A dot screen whose radius follows a flowing noise field — print logic, rendered live.",
    swatch: "radial-gradient(var(--g-6) 1.2px, transparent 1.6px) 0 0/9px 9px, var(--g-1)",
  },
  mist: {
    id: "mist",
    name: "Mist Bands",
    kind: "Atmosphere",
    fragment: MIST,
    note: "Parallax bands of soft colour, like light passing through a forest at dawn.",
    swatch: "linear-gradient(90deg, var(--g-1) 0 12%, var(--g-3) 12% 18%, var(--g-1) 18% 44%, var(--g-4) 44% 52%, var(--g-1) 52% 78%, var(--g-5) 78% 84%, var(--g-1) 84%)",
  },
  wolf: {
    id: "wolf",
    name: "Signal Wolf",
    kind: "Signed distance field",
    fragment: WOLF_FIELD,
    note: "The exact signed distance to the BIRYA wolf polygon, rendered as interference rings.",
    swatch: "repeating-radial-gradient(circle at 50% 50%, var(--g-1) 0 6px, var(--g-6) 7px, var(--g-1) 8px)",
  },
};

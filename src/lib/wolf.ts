/**
 * BIRYA® wolf mark geometry — one source of truth for the solid mark,
 * the favicon and the line/node construction animation. ViewBox: 0 0 64 64.
 */
export const WOLF_VIEWBOX = "0 0 64 64";

/** Solid silhouette with eye + nose cut-outs (fill-rule: evenodd). */
export const WOLF_PATH =
  "M11 3L24 15H40L53 3L58 33L43 46L32 60L21 46L6 33Z" +
  "M18 29L29 34L25 36.6Z" +
  "M46 29L35 34L39 36.6Z" +
  "M28.4 49H35.6L32 53.6Z";

/** Forehead crest — only rendered at larger sizes. */
export const WOLF_CREST = "M32 19.5L33.3 27.5L32 30.5L30.7 27.5Z";

export const WOLF_NODES: Array<[number, number]> = [
  [11, 3], //  0 left ear tip
  [24, 15], // 1 left ear base
  [40, 15], // 2 right ear base
  [53, 3], //  3 right ear tip
  [58, 33], // 4 right cheek
  [43, 46], // 5 right jaw
  [32, 60], // 6 snout tip
  [21, 46], // 7 left jaw
  [6, 33], //  8 left cheek
  [18, 29], // 9 left eye outer
  [29, 34], // 10 left eye inner
  [35, 34], // 11 right eye inner
  [46, 29], // 12 right eye outer
  [32, 22], // 13 crest
  [32, 50], // 14 nose
];

export const WOLF_EDGES: Array<[number, number]> = [
  // silhouette
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0],
  // facets
  [1, 13], [2, 13], [0, 9], [8, 9], [9, 10], [10, 13], [13, 11], [11, 12],
  [12, 3], [12, 4], [10, 7], [11, 5], [7, 14], [5, 14], [10, 14], [11, 14], [14, 6],
];

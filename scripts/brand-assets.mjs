// Generates BIRYA brand SVG assets into /public/brand and the app icon.
// Run: node scripts/brand-assets.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const WOLF = "M11 3L24 15H40L53 3L58 33L43 46L32 60L21 46L6 33ZM18 29L29 34L25 36.6ZM46 29L35 34L39 36.6ZM28.4 49H35.6L32 53.6Z";
const CREST = "M32 19.5L33.3 27.5L32 30.5L30.7 27.5Z";
const COLORS = { white: "#F7F7F4", black: "#111210", graphite: "#353633" };
const WORD = `
  <g clip-path="url(#c)" fill="none" stroke="COLOR" stroke-width="3" stroke-linejoin="miter" stroke-miterlimit="10">
    <path d="M1.5 0V24M1.5 1.5H8.25A5.25 5.25 0 0 1 8.25 12H1.5M1.5 12H9A5.25 5.25 0 0 1 9 22.5H1.5"/>
    <path d="M23.5 0V24"/>
    <path transform="translate(31 0)" d="M1.5 0V24M1.5 1.5H8.25A5.25 5.25 0 0 1 8.25 12H1.5M7.6 12L14.2 25"/>
    <path transform="translate(52 0)" d="M-0.6 -1.6L7.5 12L15.6 -1.6M7.5 12V24"/>
    <path transform="translate(73 0)" d="M-0.4 25.5L8 1L16.4 25.5"/>
  </g>`;

mkdirSync("public/brand", { recursive: true });
const out = (name, svg) => writeFileSync(`public/brand/${name}`, svg.trim() + "\n");

for (const [k, c] of Object.entries(COLORS)) {
  out(`birya-wolf-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512"><path fill="${c}" fill-rule="evenodd" d="${WOLF}${CREST}"/></svg>`);
  out(
    `birya-wordmark-${k}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 24" width="900" height="240"><defs><clipPath id="c"><rect x="-2" y="0" width="96" height="24"/></clipPath></defs>${WORD.replace("COLOR", c)}</svg>`,
  );
  out(
    `birya-lockup-${k}.svg`,
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 176 64" width="1408" height="512"><path fill="${c}" fill-rule="evenodd" d="${WOLF}"/><g transform="translate(78 20) scale(1.0)"><defs><clipPath id="c"><rect x="-2" y="0" width="96" height="24"/></clipPath></defs>${WORD.replace("COLOR", c)}</g></svg>`,
  );
}

const monogram = (bg, fg, tick, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="512" height="512">${defs}
  <rect width="96" height="96" rx="22" fill="${bg}"/>
  <g fill="none" stroke="${tick}" stroke-width="1.25" stroke-linecap="round">
    <path d="M14 24V14H24M72 14H82V24M82 72V82H72M24 82H14V72"/>
  </g>
  <g transform="translate(20 21) scale(0.875)"><path fill="${fg}" fill-rule="evenodd" d="${WOLF}${CREST}"/></g>
</svg>`;
// Pearl: the signature gradient as a flat, printable approximation.
const PEARL = `<defs><radialGradient id="p1" cx="0.78" cy="0.2" r="0.85"><stop offset="0" stop-color="#D9D3E9"/><stop offset="1" stop-color="#D9D3E9" stop-opacity="0"/></radialGradient><radialGradient id="p2" cx="0.15" cy="0.85" r="0.9"><stop offset="0" stop-color="#C8D5E6"/><stop offset="1" stop-color="#C8D5E6" stop-opacity="0"/></radialGradient></defs>`;
out("birya-monogram-dark.svg", monogram("#111210", "#F7F7F4", "#858680"));
out("birya-monogram-light.svg", monogram("#F7F7F4", "#111210", "#C9C9C4"));
writeFileSync(
  "public/brand/birya-monogram-pearl.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="512" height="512">${PEARL}
  <rect width="96" height="96" rx="22" fill="#F3F2EE"/><rect width="96" height="96" rx="22" fill="url(#p1)"/><rect width="96" height="96" rx="22" fill="url(#p2)"/>
  <g fill="none" stroke="#858680" stroke-width="1.25" stroke-linecap="round"><path d="M14 24V14H24M72 14H82V24M82 72V82H72M24 82H14V72"/></g>
  <g transform="translate(20 21) scale(0.875)"><path fill="#111210" fill-rule="evenodd" d="${WOLF}${CREST}"/></g>
</svg>\n`,
);

// Favicon follows the browser's colour scheme.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>.b{fill:#111210}.m{fill:#F7F7F4}@media (prefers-color-scheme: dark){.b{fill:#F7F7F4}.m{fill:#111210}}</style><rect class="b" width="64" height="64" rx="14"/><g transform="translate(9 9) scale(0.72)"><path class="m" fill-rule="evenodd" d="${WOLF}"/></g></svg>`;
writeFileSync("src/app/icon.svg", favicon + "\n");
out("birya-favicon.svg", favicon);
console.log("brand assets written");

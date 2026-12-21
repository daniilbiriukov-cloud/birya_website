import localFont from "next/font/local";

/*
 * Typography, all self-hosted (OFL). Text: Inter. Headlines: Instrument Sans; it has no Cyrillic, so
 * Russian headlines are set in Onest. Files are split by script and carry a unicode-range, so a browser
 * only loads what a page needs: Slovenian letters come from the latin-ext files, Russian from Cyrillic.
 */

const display = localFont({ src: "../fonts/instrument-sans-latin-wght-normal.woff2", variable: "--font-instrument", weight: "400 700", display: "swap" });
const sans = localFont({ src: "../fonts/inter-latin-wght-normal.woff2", variable: "--font-inter", weight: "100 900", display: "swap" });
const mono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

const displayExt = localFont({ src: "../fonts/instrument-sans-latin-ext-wght-normal.woff2", variable: "--font-instrument-ext", weight: "400 700", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-017F" }] });
const sansExt = localFont({ src: "../fonts/inter-latin-ext-wght-normal.woff2", variable: "--font-inter-ext", weight: "100 900", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0100-017F" }] });
const monoExt = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-ext-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-latin-ext-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono-ext",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0100-017F" }],
});

const onest = localFont({ src: "../fonts/onest-latin-wght-normal.woff2", variable: "--font-onest", weight: "100 900", display: "swap", preload: false });
const displayCyr = localFont({ src: "../fonts/onest-cyrillic-wght-normal.woff2", variable: "--font-onest-cyr", weight: "100 900", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+2116" }] });
const sansCyr = localFont({ src: "../fonts/inter-cyrillic-wght-normal.woff2", variable: "--font-inter-cyr", weight: "100 900", display: "swap", preload: false, adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+2116" }] });
const monoCyr = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-cyrillic-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-cyrillic-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono-cyr",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+2116" }],
});

/** Class for <html>: defines the font variables that globals.css puts together. */
export const fontVariables = [display, sans, mono, displayExt, sansExt, monoExt, onest, displayCyr, sansCyr, monoCyr].map((f) => f.variable).join(" ");

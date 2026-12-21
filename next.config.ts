import type { NextConfig } from "next";

// Set PREVIEW_EXPORT=1 to produce a static export (used by scripts/export-preview.mjs).
const isPreviewExport = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Two root layouts (app/(en) and app/[lang]) share one 404 page: app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  ...(isPreviewExport
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {}),
};

export default nextConfig;

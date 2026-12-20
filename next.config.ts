import type { NextConfig } from "next";

// Set PREVIEW_EXPORT=1 to produce a static export (used by scripts/export-preview.mjs).
const isPreviewExport = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(isPreviewExport
    ? { output: "export", trailingSlash: true, images: { unoptimized: true } }
    : {}),
};

export default nextConfig;

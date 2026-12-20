import { ImageResponse } from "next/og";

export const alt = "BIRYA® — Engineering intelligence into business.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const dynamic = "force-static";

const WOLF = "M11 3L24 15H40L53 3L58 33L43 46L32 60L21 46L6 33ZM18 29L29 34L25 36.6ZM46 29L35 34L39 36.6ZM28.4 49H35.6L32 53.6Z";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          backgroundColor: "#f3f2ee",
          backgroundImage:
            "radial-gradient(circle at 85% 20%, #d9d3e9 0px, rgba(217,211,233,0) 520px), radial-gradient(circle at 15% 90%, #c8d5e6 0px, rgba(200,213,230,0) 560px), radial-gradient(circle at 60% 110%, #eee4d6 0px, rgba(238,228,214,0) 420px)",
          color: "#111210",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="44" height="44" viewBox="0 0 64 64">
            <path d={WOLF} fill="#111210" fillRule="evenodd" />
          </svg>
          <div style={{ fontSize: 26, letterSpacing: 8 }}>BIRYA®</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, lineHeight: 1.0, letterSpacing: -3.5, maxWidth: 820 }}>Engineering intelligence into business.</div>
          <div style={{ fontSize: 26, color: "#6b6c66", marginTop: 28, maxWidth: 760 }}>Independent technology engineering & AI consultancy</div>
        </div>
      </div>
    ),
    size,
  );
}

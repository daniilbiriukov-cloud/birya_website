import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { Loader } from "@/components/layout/Loader";
import { themeBootScript, loaderBootScript } from "@/lib/boot-scripts";
import { site } from "@/data/site";
import "@/styles/globals.css";

/*
 * Typography. Display: Instrument Sans (OFL), self-hosted.
 * To use General Sans or Satoshi (Fontshare, free licence), download the variable
 * woff2 from fontshare.com into src/fonts/ and point `display` at that file.
 */
const display = localFont({
  src: "../fonts/instrument-sans-latin-wght-normal.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
});
const sans = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});
const mono = localFont({
  src: [
    { path: "../fonts/ibm-plex-mono-latin-400-normal.woff2", weight: "400" },
    { path: "../fonts/ibm-plex-mono-latin-500-normal.woff2", weight: "500" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "BIRYA® — Engineering intelligence into business",
    template: "%s — BIRYA®",
  },
  description: site.description,
  applicationName: "BIRYA",
  authors: [{ name: site.founder.name }],
  creator: site.founder.name,
  keywords: [
    "AI agents",
    "Microsoft Dynamics 365 Business Central",
    "ERP integration",
    "API integration",
    "Power BI",
    "business intelligence",
    "data engineering",
    "process automation",
    "technology consultancy Europe",
  ],
  openGraph: {
    type: "website",
    siteName: "BIRYA",
    title: "BIRYA® — Engineering intelligence into business",
    description: site.description,
    url: site.url,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title: "BIRYA® — Engineering intelligence into business", description: site.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#121311" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript + loaderBootScript }} />
        <noscript>
          <style>{`.site-loader{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <a href="#main" className="fixed left-4 top-4 z-[200] -translate-y-24 rounded-full bg-fg px-4 py-2 text-sm text-bg focus:translate-y-0">
          Skip to content
        </a>
        <Loader />
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

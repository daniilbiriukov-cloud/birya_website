import type { Metadata } from "next";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { WolfMark } from "@/components/brand/WolfMark";
import { Wordmark } from "@/components/brand/Wordmark";
import { WolfConstruct } from "@/components/brand/WolfConstruct";
import { GradientBackground } from "@/components/shaders/GradientBackground";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Brand Identity",
  description: "The BIRYA® visual identity: geometric wolf mark, custom wordmark, monogram, the generative gradient, colour and typography.",
  alternates: { canonical: "/brand" },
  robots: { index: true },
};

const NEUTRALS = [
  { name: "Warm white", hex: "#F7F7F4", role: "Light background" },
  { name: "White", hex: "#FFFFFF", role: "Cards, chart surfaces" },
  { name: "Light grey", hex: "#EAEAE7", role: "Borders, sunken areas" },
  { name: "Stone", hex: "#C9C9C4", role: "Strong lines" },
  { name: "Medium grey", hex: "#858680", role: "Secondary text" },
  { name: "Graphite", hex: "#353633", role: "Body text, dark borders" },
  { name: "Charcoal", hex: "#20211F", role: "Dark surfaces" },
  { name: "Near-black", hex: "#111210", role: "Primary text, dark background" },
];

const GRADIENT = [
  { name: "Pearl", hex: "#FBFAF7" },
  { name: "Silver", hex: "#D8DBE1" },
  { name: "Lavender", hex: "#D9D3E9" },
  { name: "Pale blue", hex: "#C8D5E6" },
  { name: "Beige", hex: "#EEE4D6" },
  { name: "Blue-grey", hex: "#A9ABAD" },
];

const DATA = [
  { name: "Slate blue", light: "#2F5F9C", dark: "#6893D4" },
  { name: "Ochre", light: "#C08630", dark: "#C48F3E" },
  { name: "Teal", light: "#1F9580", dark: "#36A48D" },
  { name: "Violet", light: "#7F6BC4", dark: "#9480D6" },
  { name: "Terracotta", light: "#C0583F", dark: "#D2765A" },
];

const VARIANTS = [
  { bg: "bg-[#F7F7F4]", fg: "text-[#111210]", line: "border-black/10 text-black/55", label: "Near-black on warm white", file: "black" },
  { bg: "bg-[#111210]", fg: "text-[#F7F7F4]", line: "border-white/10 text-white/55", label: "Warm white on near-black", file: "white" },
  { bg: "bg-[#EAEAE7]", fg: "text-[#353633]", line: "border-black/10 text-black/55", label: "Graphite on light grey", file: "graphite" },
];

export default function BrandPage() {
  return (
    <>
      <PageHeader
        label="Brand · identity system 2.0"
        title={["A wolf drawn", "like an", "architecture."]}
        intro="The name carries a personal meaning: the founder's surname is associated with the wolf — a symbol of intelligence, independence, precision and strategic thinking. The mark is built from straight edges and three cuts, so it stays legible from a 16-pixel favicon to a building-sized wall."
      />

      <section className="border-t border-line py-24 md:py-28">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader number="01" label="Construction" stacked title={["Drawn from", "straight lines."]} />
            <p className="mt-6 max-w-sm leading-relaxed text-fg2">
              Fifteen nodes, twenty-six edges. The silhouette uses nine; the facets resolve ears, brow, eyes and snout. The construction drawing doubles as the brand&apos;s motion signature.
            </p>
          </div>
          <div className="flex items-center justify-center rounded-2xl border border-line bg-elevated p-10 lg:col-span-8">
            <WolfConstruct size="min(70vw, 360px)" strokeWidth={0.3} duration={2.4} className="text-fg" />
          </div>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-28">
        <div className="shell">
          <SectionHeader number="02" label="Mark & wordmark" title={["Monochrome first."]} intro="The identity is black, white and grey. Colour lives in the gradient — never in the logo." />
          <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3">
            {VARIANTS.map((v) => (
              <figure key={v.label} className={cn("overflow-hidden rounded-2xl border border-line", v.bg)}>
                <div className={cn("flex aspect-[4/3] flex-col items-center justify-center gap-8", v.fg)}>
                  <WolfMark size={96} crest />
                  <span className="flex items-center gap-3">
                    <WolfMark size={26} />
                    <Wordmark height={15} />
                  </span>
                </div>
                <figcaption className={cn("flex items-center justify-between border-t px-4 py-3 text-[0.8125rem]", v.line)}>
                  {v.label}
                  <span className="flex gap-3">
                    <a href={`/brand/birya-wolf-${v.file}.svg`} download className="inline-flex items-center gap-1 hover:underline">
                      <Download size={12} /> Mark
                    </a>
                    <a href={`/brand/birya-lockup-${v.file}.svg`} download className="inline-flex items-center gap-1 hover:underline">
                      <Download size={12} /> Lockup
                    </a>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-28">
        <div className="shell grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <SectionHeader number="03" label="Monogram & favicon" stacked title={["Small sizes,", "same character."]} />
            <p className="mt-6 max-w-sm leading-relaxed text-fg2">For avatars, app icons and documents. The favicon follows the visitor&apos;s light or dark system setting.</p>
          </div>
          <div className="flex flex-wrap items-end gap-8 lg:col-span-8">
            {["light", "pearl", "dark"].map((m) => (
              <a key={m} href={`/brand/birya-monogram-${m}.svg`} download className="group/m text-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img loading="lazy" src={`/brand/birya-monogram-${m}.svg`} alt={`BIRYA monogram, ${m}`} width={128} height={128} className="rounded-[30px] border border-line transition-transform duration-500 group-hover/m:-translate-y-1" />
                <span className="mt-3 block text-[0.8125rem] capitalize text-muted">{m} ↓</span>
              </a>
            ))}
            <div className="flex items-end gap-5">
              {[64, 32, 16].map((s) => (
                <div key={s} className="text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img loading="lazy" src="/brand/birya-favicon.svg" alt="" width={s} height={s} />
                  <span className="mt-2 block text-[0.75rem] text-muted">{s}px</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="relative isolate overflow-hidden border-t border-line">
        <GradientBackground intensity={1.1} />
        <div className="shell relative z-[2] grid grid-cols-1 gap-10 py-28 md:grid-cols-12 md:py-36">
          <div className="md:col-span-6">
            <SectionHeader number="04" label="Signature gradient" stacked title={["Atmosphere,", "not decoration."]} />
            <p className="mt-6 max-w-md leading-relaxed text-fg2">
              Soft, blurred colour fields that drift slowly and lean towards the cursor with a little inertia. A fine static grain gives it an analog texture. It appears in the hero, the Lab, the contact section and a few transitions — never behind everything.
            </p>
          </div>
          <ul className="flex flex-wrap content-end gap-3 md:col-span-6 md:justify-end">
            {GRADIENT.map((g) => (
              <li key={g.name} className="rounded-2xl border border-white/40 bg-elevated/55 p-2 pr-4 backdrop-blur-md">
                <span className="flex items-center gap-3">
                  <span className="size-10 rounded-xl border border-black/5" style={{ background: g.hex }} />
                  <span>
                    <span className="block text-[0.875rem] font-medium">{g.name}</span>
                    <span className="block text-[0.75rem] tabular-nums text-muted">{g.hex}</span>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-28">
        <div className="shell">
          <SectionHeader number="05" label="Colour" title={["White, grey", "and black."]} intro="A warm monochrome foundation. Light and dark themes are one system of tokens, not two websites." />
          <ul className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {NEUTRALS.map((c) => (
              <li key={c.hex} className="overflow-hidden rounded-xl border border-line bg-elevated">
                <span className="block aspect-[4/3] border-b border-line" style={{ background: c.hex }} />
                <span className="block p-3">
                  <span className="block text-[0.875rem] font-medium">{c.name}</span>
                  <span className="block text-[0.75rem] tabular-nums text-muted">{c.hex}</span>
                  <span className="mt-1.5 block text-[0.75rem] leading-snug text-fg2">{c.role}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <h3 className="text-[1.125rem] font-semibold tracking-[-0.01em]">Data colours</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-fg2">
                Used only in charts, in this order. Checked for colour-blind separation and contrast on both chart surfaces; the dark steps are selected, not inverted.
              </p>
            </div>
            <ul className="grid grid-cols-5 gap-3 md:col-span-8">
              {DATA.map((d) => (
                <li key={d.name} className="overflow-hidden rounded-xl border border-line">
                  <span className="flex h-14">
                    <span className="flex-1" style={{ background: d.light }} />
                    <span className="flex-1" style={{ background: d.dark }} />
                  </span>
                  <span className="block bg-elevated p-2.5 text-[0.75rem]">
                    <span className="block font-medium">{d.name}</span>
                    <span className="block tabular-nums text-muted">
                      {d.light} · {d.dark}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-24 md:py-28">
        <div className="shell">
          <SectionHeader number="06" label="Typography" title={["Editorial, calm,", "easy to read."]} />
          <div className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-line bg-elevated p-8">
              <p className="mb-6 text-[0.8125rem] text-muted">Instrument Sans · headlines</p>
              <p className="font-display text-7xl font-medium tracking-[-0.04em]">Aa</p>
              <p className="mt-5 font-display text-[1.375rem] font-medium leading-snug tracking-[-0.02em]">Engineering intelligence into business.</p>
            </div>
            <div className="rounded-2xl border border-line bg-elevated p-8">
              <p className="mb-6 text-[0.8125rem] text-muted">Inter · body and interface</p>
              <p className="text-7xl font-medium tracking-[-0.03em]">Aa</p>
              <p className="mt-5 leading-relaxed text-fg2">We connect enterprise systems, transform business data and build intelligent solutions that make complex operations simpler.</p>
            </div>
            <div className="rounded-2xl border border-line bg-elevated p-8">
              <p className="mb-6 text-[0.8125rem] text-muted">IBM Plex Mono · small annotations and code</p>
              <p className="font-mono text-7xl">Aa</p>
              <p className="mt-5 font-mono text-[0.8125rem] leading-6 text-fg2">01 — Connect · GET /salesOrders · €50.7M</p>
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-[0.875rem] leading-relaxed text-muted">
            Headlines are specified as General Sans or Satoshi; Instrument Sans is the open-licence stand-in until those font files are added (see the README).
          </p>
        </div>
      </section>
    </>
  );
}

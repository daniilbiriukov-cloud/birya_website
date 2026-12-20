"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { SHADER_PRESETS, type ShaderPresetId } from "@/components/shaders/programs";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

const ShaderCanvas = dynamic(() => import("@/components/shaders/ShaderCanvas"), { ssr: false });

const DEFAULTS = { intensity: 1, speed: 1, hue: 0, scale: 1 };

/** LAB 006 — gallery of original GLSL studies with accessible live controls. */
export function GenerativeGallery() {
  const reduced = useReducedMotion();
  const [preset, setPreset] = useState<ShaderPresetId>("pearl");
  const [v, setV] = useState(DEFAULTS);
  const [paused, setPaused] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const p = SHADER_PRESETS[preset];
  const set = (k: keyof typeof DEFAULTS) => (e: React.ChangeEvent<HTMLInputElement>) => setV((x) => ({ ...x, [k]: Number(e.target.value) }));

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">Generative Systems</p>
          <p className="text-[0.8125rem] text-muted">Six shader studies behind BIRYA&apos;s visual language</p>
        </div>
        <span className="inline-flex items-center gap-2 text-[0.8125rem] text-muted">
          <span className={cn("size-1.5 rounded-full", reduced ? "bg-subtle" : "pulse-soft bg-positive")} />
          {reduced ? "Reduced motion · still frames" : "Live · follows your pointer"}
        </span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_18rem]">
        <div className="relative aspect-[16/10] min-h-[320px] overflow-hidden bg-bg lg:aspect-auto lg:min-h-[520px]">
          {unsupported ? (
            <div className="absolute inset-0 flex items-center justify-center p-8 text-center" style={{ background: p.swatch }}>
              <p className="rounded-xl bg-elevated/85 px-4 py-3 text-[0.875rem] text-fg2 backdrop-blur">WebGL is unavailable in this browser — showing a static preview.</p>
            </div>
          ) : (
            <ShaderCanvas
              key={preset}
              fragment={p.fragment}
              intensity={v.intensity}
              speed={paused ? 0 : v.speed}
              hue={v.hue}
              scale={v.scale}
              quality={0.7}
              still={reduced}
              label={`${p.name} — generative shader study`}
              onUnsupported={() => setUnsupported(true)}
            />
          )}
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
            <div>
              <p className="font-display text-[1.75rem] font-medium tracking-[-0.02em]">{p.name}</p>
              <p className="mt-0.5 text-[0.875rem] text-fg2">{p.kind}</p>
            </div>
            <p className="hidden max-w-xs text-right text-[0.8125rem] leading-relaxed text-fg2 md:block">{p.note}</p>
          </div>
        </div>

        <aside className="space-y-7 border-t border-line p-5 lg:border-l lg:border-t-0">
          <div>
            <p className="mb-3 text-[0.875rem] font-semibold">Studies</p>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Shader study">
              {(Object.keys(SHADER_PRESETS) as ShaderPresetId[]).map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={preset === id}
                  onClick={() => setPreset(id)}
                  className={cn("group/s overflow-hidden rounded-xl border text-left transition-[border-color,box-shadow]", preset === id ? "border-fg shadow-[0_0_0_3px_color-mix(in_oklab,var(--fg)_10%,transparent)]" : "border-line hover:border-line-strong")}
                >
                  <span className="block aspect-square" style={{ background: SHADER_PRESETS[id].swatch }} />
                  <span className={cn("block truncate px-2 py-1.5 text-[0.6875rem]", preset === id ? "font-medium text-fg" : "text-muted")}>{SHADER_PRESETS[id].name}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <p className="text-[0.875rem] font-semibold">Parameters</p>
            <Range label="Intensity" value={v.intensity} min={0.2} max={2} step={0.05} onChange={set("intensity")} display={v.intensity.toFixed(2)} />
            <Range label="Speed" value={v.speed} min={0} max={2.5} step={0.05} onChange={set("speed")} display={`${v.speed.toFixed(2)}×`} />
            <Range label="Colour (hue shift)" value={v.hue} min={-3.14} max={3.14} step={0.01} onChange={set("hue")} display={`${Math.round((v.hue * 180) / Math.PI)}°`} />
            <Range label="Scale" value={v.scale} min={0.5} max={2} step={0.05} onChange={set("scale")} display={v.scale.toFixed(2)} />
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPaused((x) => !x)} disabled={reduced} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-line-strong hover:text-fg disabled:opacity-40">
              {paused ? <Play size={12} /> : <Pause size={12} />} {paused ? "Resume" : "Pause"}
            </button>
            <button type="button" onClick={() => setV(DEFAULTS)} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-line-strong hover:text-fg">
              <RotateCcw size={12} /> Reset
            </button>
          </div>
          <p className="text-[0.8125rem] leading-relaxed text-muted">
            Rendering at reduced resolution with capped pixel ratio; paused automatically when off-screen or in a background tab.
          </p>
        </aside>
      </div>
    </div>
  );
}

function Range({ label, value, min, max, step, onChange, display }: { label: string; value: number; min: number; max: number; step: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; display: string }) {
  return (
    <label className="block">
      <span className="flex justify-between text-[0.8125rem]">
        <span className="text-fg2">{label}</span>
        <span className="font-medium tabular-nums text-fg">{display}</span>
      </span>
      <input type="range" className="range mt-2" min={min} max={max} step={step} value={value} onChange={onChange} aria-valuetext={display} />
    </label>
  );
}

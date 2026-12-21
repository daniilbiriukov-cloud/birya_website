"use client";

import dynamic from "next/dynamic";
import type { DemoId } from "@/data/projects";
import { useT } from "@/i18n/client";

const LOADING = { en: "Loading interactive demonstration…", sl: "Nalagam interaktivni prikaz …", ru: "Загружаю интерактивное демо…" };
const Loading = () => (
  <div className="flex h-[28rem] items-center justify-center rounded-2xl border border-line bg-sunken/60 text-[0.8125rem] text-muted">
    <span className="pulse-soft mr-2.5 size-1.5 rounded-full bg-fg/60" /> <LoadingText />
  </div>
);

function LoadingText() {
  return useT(LOADING);
}

const ImportFramework = dynamic(() => import("@/components/diagrams/ImportFramework").then((m) => m.ImportFramework), { ssr: false, loading: Loading });
const AssistantSim = dynamic(() => import("@/components/ai-demos/AssistantSim").then((m) => m.AssistantSim), { ssr: false, loading: Loading });
const ExecutivePlatform = dynamic(() => import("@/components/analytics/ExecutivePlatform").then((m) => m.ExecutivePlatform), { ssr: false, loading: Loading });
const Ecosystem = dynamic(() => import("@/components/diagrams/Ecosystem").then((m) => m.Ecosystem), { ssr: false, loading: Loading });
const DocumentWorkflow = dynamic(() => import("@/components/ai-demos/DocumentWorkflow").then((m) => m.DocumentWorkflow), { ssr: false, loading: Loading });
const DataPipeline = dynamic(() => import("@/components/diagrams/DataPipeline").then((m) => m.DataPipeline), { ssr: false, loading: Loading });

/** Lazy-loads the heavy interactive demo for a case study. */
export function CaseStudyDemo({ demo, nodes }: { demo: DemoId; nodes: Array<{ name: string; detail: string }> }) {
  switch (demo) {
    case "import":
      return <ImportFramework nodes={nodes} />;
    case "assistant":
      return <AssistantSim />;
    case "dashboard":
      return <ExecutivePlatform />;
    case "ecosystem":
      return <Ecosystem />;
    case "workflow":
      return <DocumentWorkflow />;
    case "pipeline":
      return <DataPipeline />;
  }
}

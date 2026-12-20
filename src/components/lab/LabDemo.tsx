"use client";

import dynamic from "next/dynamic";
import type { LabDemoId } from "@/data/lab";

const Loading = () => (
  <div className="flex h-[30rem] items-center justify-center rounded-2xl border border-line bg-sunken/60 text-[0.8125rem] text-muted">
    <span className="pulse-soft mr-2.5 size-1.5 rounded-full bg-fg/60" /> Loading experiment…
  </div>
);


const AssistantSim = dynamic(() => import("@/components/ai-demos/AssistantSim").then((m) => m.AssistantSim), { ssr: false, loading: Loading });
const Ecosystem = dynamic(() => import("@/components/diagrams/Ecosystem").then((m) => m.Ecosystem), { ssr: false, loading: Loading });
const ErpIntelligence = dynamic(() => import("./ErpIntelligence").then((m) => m.ErpIntelligence), { ssr: false, loading: Loading });
const DataIntelligence = dynamic(() => import("@/components/analytics/DataIntelligence").then((m) => m.DataIntelligence), { ssr: false, loading: Loading });
const WorkflowEditor = dynamic(() => import("./WorkflowEditor").then((m) => m.WorkflowEditor), { ssr: false, loading: Loading });
const GenerativeGallery = dynamic(() => import("./GenerativeGallery").then((m) => m.GenerativeGallery), { ssr: false, loading: Loading });

export function LabDemo({ demo }: { demo: LabDemoId }) {
  switch (demo) {
    case "agent":
      return <AssistantSim variant="lab" />;
    case "api":
      return <Ecosystem variant="lab" />;
    case "erp":
      return <ErpIntelligence />;
    case "data":
      return <DataIntelligence />;
    case "workflow":
      return <WorkflowEditor />;
    case "generative":
      return <GenerativeGallery />;
  }
}

import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { SolutionsExplorer } from "@/components/solutions/SolutionsExplorer";
import { SystemMap } from "@/components/home/SystemMap";
import { ProcessTimeline } from "@/components/process/ProcessTimeline";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MagneticButton } from "@/components/ui/MagneticButton";

export const metadata: Metadata = {
  title: "Solutions — What We Engineer",
  description: "AI agents, ERP engineering (Business Central / AL), API & system integration, business intelligence, AI process optimisation and data engineering.",
  alternates: { canonical: "/solutions" },
};

export default function SolutionsPage() {
  return (
    <>
      <PageHeader
        label="Solutions · six capabilities"
        title={["Technology is only", "valuable when it", "solves something."]}
        intro="We connect your systems, automate the repetitive work around them and turn your data into decisions. Open any capability to see the problem it solves, what you get and a practical example."
      />
      <section className="pb-24 md:pb-32">
        <div className="shell">
          <SolutionsExplorer defaultOpen={0} />
        </div>
      </section>
      <section className="border-t border-line py-24 md:py-32">
        <div className="shell">
          <SectionHeader
            label="How it fits together"
            title={["Six capabilities,", "one connected system."]}
            intro="Most projects touch more than one. Select a layer to see how it supports the others."
          />
          <div className="mt-16">
            <SystemMap />
          </div>
        </div>
      </section>
      <section className="border-t border-line bg-elevated/40 py-24 md:py-32">
        <div className="shell">
          <SectionHeader label="How we work" title={["Good engineering begins", "with understanding the problem."]} />
          <div className="mt-20">
            <ProcessTimeline />
          </div>
          <div className="mt-24 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-12">
            <p className="max-w-xl font-display text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-snug tracking-[-0.02em]">Have a system that should work better? Let&apos;s look at it together.</p>
            <MagneticButton href="/contact">
              Start a conversation <ArrowUpRight size={16} />
            </MagneticButton>
          </div>
        </div>
      </section>
    </>
  );
}

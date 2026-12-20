import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { AboutSection } from "@/components/about/AboutSection";
import { Philosophy } from "@/components/home/Philosophy";
import { TechEcosystem } from "@/components/stack/TechEcosystem";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "About — Daniil Biriukov",
  description: `${site.founder.name}, ${site.founder.role} of BIRYA — working at the intersection of enterprise systems, data analytics and intelligent automation.`,
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <PageHeader label="About · the person behind BIRYA" title={["Business understanding", "meets engineering", "thinking."]} />
      <section className="pb-24 md:pb-32">
        <div className="shell">
          <AboutSection />
        </div>
      </section>
      <section className="border-t border-line bg-elevated/40 py-24 md:py-32">
        <div className="shell">
          <SectionHeader label="How I work" title={["Principles that", "shape every project."]} />
          <div className="mt-16">
            <Philosophy />
          </div>
        </div>
      </section>
      <section className="border-t border-line py-24 md:py-32">
        <div className="shell">
          <SectionHeader
            label="Tools"
            title={["What I work with —", "and what I'm exploring."]}
            intro="The technology follows the problem. These are the platforms I use in daily work, and the ones I'm researching in BIRYA Lab."
          />
          <div className="mt-16">
            <TechEcosystem />
          </div>
          <div className="mt-24 flex flex-wrap items-center justify-between gap-6 border-t border-line pt-12">
            <p className="max-w-xl font-display text-[clamp(1.5rem,2.4vw,2rem)] font-medium leading-snug tracking-[-0.02em]">Building BIRYA one well-engineered system at a time.</p>
            <MagneticButton href="/contact">
              Let&apos;s talk <ArrowUpRight size={16} />
            </MagneticButton>
          </div>
        </div>
      </section>
    </>
  );
}

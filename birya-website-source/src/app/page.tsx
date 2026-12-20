import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Hero } from "@/components/hero/Hero";
import { ValueProps } from "@/components/home/ValueProps";
import { SolutionsExplorer } from "@/components/solutions/SolutionsExplorer";
import { WorkList } from "@/components/case-studies/WorkList";
import { ProcessTimeline } from "@/components/process/ProcessTimeline";
import { Philosophy } from "@/components/home/Philosophy";
import { AboutSection } from "@/components/about/AboutSection";
import { LabTeaser } from "@/components/home/LabTeaser";
import { JournalTeaser } from "@/components/home/JournalTeaser";
import { ContactSection } from "@/components/contact/ContactSection";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { GradientBackground } from "@/components/shaders/GradientBackground";
import { Reveal, RevealLines } from "@/components/ui/Reveal";

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group/m inline-flex items-center gap-2 font-medium text-fg">
      <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/m:border-fg">{children}</span>
      <ArrowUpRight size={16} className="transition-transform duration-300 group-hover/m:-translate-y-0.5 group-hover/m:translate-x-0.5" />
    </Link>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />

      {/* 01 — What we do */}
      <section id="intro" className="relative py-24 md:py-32" aria-labelledby="intro-title">
        <div className="shell">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
            <p className="eyebrow flex items-center gap-3 self-start md:col-span-3 md:pt-3">
              <span className="text-fg">01</span>
              <span className="h-px w-6 bg-line-strong" aria-hidden />
              <span>What we do</span>
            </p>
            <Reveal className="md:col-span-9">
              <h2 id="intro-title" className="max-w-[30ch] font-display text-[clamp(1.6rem,2.9vw,2.6rem)] font-medium leading-[1.2] tracking-[-0.025em]">
                BIRYA helps companies get more from the systems they already have — by connecting them, automating the repetitive work around them and turning
                their data into decisions. <span className="text-muted">Clear engineering, explained in plain language.</span>
              </h2>
            </Reveal>
          </div>
          <div className="mt-16 md:mt-20">
            <ValueProps />
          </div>
        </div>
      </section>

      {/* 02 — Solutions */}
      <section id="solutions" className="relative scroll-mt-20 py-24 md:py-32">
        <div className="shell">
          <SectionHeader
            number="02"
            label="Solutions"
            title={["Six ways we make", "complex operations simpler."]}
            intro="Every service starts with a business problem, not a technology. Open any of them to see what it solves, what you get and a practical example."
            aside={<MoreLink href="/solutions">All solutions</MoreLink>}
          />
          <div className="mt-16">
            <SolutionsExplorer defaultOpen={0} />
          </div>
        </div>
      </section>

      {/* Transition — the gradient, as a breathing space */}
      <section className="relative isolate overflow-hidden" aria-label="Statement">
        <GradientBackground intensity={1.1} />
        <div className="shell relative z-[2] py-32 md:py-44">
          <RevealLines
            as="p"
            lines={["Technology is only valuable", "when it solves something."]}
            className="display-lg max-w-[20ch]"
          />
          <p className="mt-6 max-w-md text-fg2">Built around systems. Driven by intelligence. Designed for impact.</p>
        </div>
      </section>

      {/* 03 — Selected work */}
      <section id="work" className="relative scroll-mt-20 py-24 md:py-32">
        <div className="shell">
          <SectionHeader
            number="03"
            label="Selected work"
            title={["From complex problems", "to engineered solutions."]}
            intro="Six independent prototypes, each with a working demonstration. They show how we approach real business problems — clearly labelled as concepts, with fictional sample data."
            aside={<MoreLink href="/work">All six case studies</MoreLink>}
          />
          <div className="mt-20">
            <WorkList limit={3} />
          </div>
        </div>
      </section>

      {/* 04 — How we work */}
      <section id="process" className="relative border-t border-line bg-elevated/40 py-24 md:py-32">
        <div className="shell">
          <SectionHeader number="04" label="How we work" title={["Good engineering begins", "with understanding the problem."]} />
          <div className="mt-20">
            <ProcessTimeline />
          </div>
          <div className="mt-24">
            <Philosophy />
          </div>
        </div>
      </section>

      {/* 05 — About */}
      <section id="about" className="relative scroll-mt-20 border-t border-line py-24 md:py-32">
        <div className="shell">
          <SectionHeader number="05" label="About" title={["Business understanding", "meets engineering thinking."]} />
          <div className="mt-16">
            <AboutSection compact />
          </div>
        </div>
      </section>

      {/* 06 — Lab */}
      <section id="lab" className="relative scroll-mt-20 py-24 md:py-32">
        <div className="shell">
          <LabTeaser />
        </div>
      </section>

      {/* 07 — Journal */}
      <section id="journal" className="relative scroll-mt-20 border-t border-line py-24 md:py-32">
        <div className="shell">
          <SectionHeader number="07" label="Journal" title={["Thinking beyond", "the implementation."]} intro="Practical writing on AI, ERP, data and integration — useful for business readers, detailed enough for engineers." />
          <div className="mt-16">
            <JournalTeaser />
          </div>
        </div>
      </section>

      {/* 08 — Contact */}
      <section id="contact" className="relative scroll-mt-20">
        <ContactSection />
      </section>
    </>
  );
}

import { ArrowUpRight } from "lucide-react";
import { ContactForm } from "./ContactForm";
import { GradientBackground } from "@/components/shaders/GradientBackground";
import { RevealLines, Reveal } from "@/components/ui/Reveal";
import { activeSocials, site } from "@/data/site";

/** Welcoming contact section on a calm, animated gradient. */
export function ContactSection({ as = "h2", eager = false, page = false }: { as?: "h1" | "h2"; eager?: boolean; page?: boolean }) {
  return (
    <div className="relative isolate overflow-hidden">
      <GradientBackground intensity={0.85} eager={eager} />
      <div className={page ? "shell relative z-[2] grid gap-14 pb-28 pt-36 md:pb-36 md:pt-48 lg:grid-cols-12" : "shell relative z-[2] grid gap-14 py-28 md:py-36 lg:grid-cols-12"}>
        <div className="lg:col-span-5">
          <p className="eyebrow flex items-center gap-3 text-fg">
            {!page && (
              <>
                <span>08</span>
                <span className="h-px w-6 bg-fg/40" aria-hidden />
              </>
            )}
            <span>Contact</span>
          </p>
          <RevealLines as={as} lines={["Let’s make", "something work", "better."]} className="display-lg mt-8" />
          <Reveal className="lede mt-7 max-w-md" delay={0.15}>
            Tell us about your business, your systems or a process you would like to improve. Let&apos;s explore how technology can help.
          </Reveal>
          <div className="mt-12 space-y-6">
            <div>
              <p className="label">Prefer email?</p>
              <a href={`mailto:${site.email}`} className="group/m mt-1 inline-flex items-center gap-2 font-display text-xl">
                <span className="border-b border-fg/25 pb-0.5 transition-colors group-hover/m:border-fg">{site.email}</span>
                <ArrowUpRight size={16} className="transition-transform group-hover/m:-translate-y-0.5 group-hover/m:translate-x-0.5" />
              </a>
            </div>
            {activeSocials().length > 0 && (
              <div className="flex gap-5 text-[0.9375rem]">
                {activeSocials().map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="text-fg2 hover:text-fg">
                    {s.label} ↗
                  </a>
                ))}
              </div>
            )}
            <p className="text-[0.9375rem] text-fg2">
              {site.location}. Every message is read and answered by a person.
            </p>
          </div>
        </div>
        <div className="lg:col-span-7">
          <div className="rounded-[1.75rem] border border-line bg-elevated/85 p-6 shadow-[var(--shadow-lg)] backdrop-blur-xl md:p-10">
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}

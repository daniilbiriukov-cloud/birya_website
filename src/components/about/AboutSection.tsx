import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { bio, education, expertise, timeline } from "@/data/about";
import { Portrait } from "./Portrait";
import { Reveal } from "@/components/ui/Reveal";

/** Founder section — editorial two-column layout built around the portrait. */
export function AboutSection({ compact = false }: { compact?: boolean }) {
  const paragraphs = compact ? bio.slice(0, 2) : bio;
  return (
    <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-20">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <Portrait className="mx-auto max-w-md lg:max-w-none" />
        </div>
      </div>

      <div className="lg:col-span-7">
        <Reveal stagger={0.07} className="space-y-5 text-[1.0625rem] leading-[1.75] text-fg2">
          {paragraphs.map((p, i) => (
            <p key={i} className={i === 0 ? "font-display text-[clamp(1.4rem,2.2vw,1.9rem)] leading-[1.35] tracking-[-0.015em] text-fg" : undefined}>
              {p}
            </p>
          ))}
        </Reveal>

        <div className="mt-14">
          <p className="label mb-5">Areas of expertise</p>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {expertise.map((e) => (
              <div key={e.title} className="bg-bg p-6 transition-colors duration-500 hover:bg-elevated">
                <h3 className="font-display text-lg tracking-[-0.01em]">{e.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{e.text}</p>
              </div>
            ))}
          </div>
        </div>

        {!compact && (
          <>
            <div className="mt-16">
              <p className="label mb-6">Trajectory</p>
              <ol>
                {timeline.map((t) => (
                  <Reveal as="li" key={t.year} y={14} className="grid grid-cols-1 gap-2 border-t border-line py-6 sm:grid-cols-[7rem_1fr] sm:gap-8">
                    <span className="eyebrow pt-1 text-fg">{t.year}</span>
                    <div>
                      <h3 className="font-display text-xl tracking-[-0.01em]">{t.title}</h3>
                      <p className="mt-1.5 max-w-xl text-[0.98rem] leading-relaxed text-muted">{t.text}</p>
                    </div>
                  </Reveal>
                ))}
              </ol>
            </div>
            <div className="mt-12 rounded-2xl border border-line bg-elevated p-6">
              <p className="label mb-2">Education</p>
              <p className="font-display text-lg leading-snug">{education.institution}</p>
              <p className="mt-2 text-[0.9375rem] text-fg2">{education.degree}</p>
              <p className="text-[0.9375rem] text-muted">Specialisation: {education.specialization}</p>
            </div>
          </>
        )}

        <blockquote className="mt-14 border-l-2 border-fg pl-6">
          <p className="font-display text-[clamp(1.4rem,2.3vw,1.85rem)] leading-snug tracking-[-0.015em]">
            “I am interested in the space where business complexity meets technical possibility.”
          </p>
          <footer className="mt-3 text-[0.9375rem] text-muted">Understand the system. Identify the friction. Engineer a better way.</footer>
        </blockquote>

        {compact && (
          <Link href="/about" className="group/a mt-10 inline-flex items-center gap-2 font-medium text-fg">
            <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/a:border-fg">Read the full story</span>
            <ArrowRight size={16} className="transition-transform duration-300 group-hover/a:translate-x-1" />
          </Link>
        )}
      </div>
    </div>
  );
}

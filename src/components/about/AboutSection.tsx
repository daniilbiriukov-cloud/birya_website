import { MoreLink } from "@/components/ui/MoreLink";
import { Reveal } from "@/components/ui/Reveal";
import { about } from "@/data/about";
import { getT } from "@/i18n/server";
import { Portrait } from "./Portrait";
import { SocialLinks } from "./SocialLinks";

/** Founder section — editorial two-column layout built around the portrait. */
export function AboutSection({ compact = false }: { compact?: boolean }) {
  const t = getT(about);
  const [lead, ...rest] = compact ? t.bio.slice(0, 2) : t.bio;
  return (
    <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-20">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-28">
          <Portrait alt={t.portraitAlt} className="mx-auto max-w-md lg:max-w-none" />
        </div>
      </div>

      <div className="lg:col-span-7">
        <Reveal stagger={0.07} className="space-y-5 text-[1.0625rem] leading-[1.75] text-fg2">
          <p className="font-display text-[clamp(1.4rem,2.2vw,1.9rem)] leading-[1.35] tracking-[-0.015em] text-fg">{lead}</p>
          <SocialLinks className="flex flex-wrap gap-3 py-3" />
          {rest.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </Reveal>

        <div className="mt-14">
          <p className="label mb-5">{t.expertiseLabel}</p>
          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2">
            {t.expertise.map((e) => (
              <div key={e.title} className="bg-bg p-6 transition-colors duration-500 hover:bg-elevated">
                <h3 className="font-display text-lg tracking-[-0.01em]">{e.title}</h3>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">{e.text}</p>
              </div>
            ))}
          </div>
        </div>

        {!compact && (
          <div className="mt-12 rounded-2xl border border-line bg-elevated p-6">
            <p className="label mb-2">{t.educationLabel}</p>
            <p className="font-display text-lg leading-snug">{t.education.institution}</p>
            <p className="mt-2 text-[0.9375rem] text-fg2">{t.education.degree}</p>
            <p className="text-[0.9375rem] text-muted">{t.education.specialization}</p>
          </div>
        )}

        <blockquote className="mt-14 border-l-2 border-accent pl-6">
          <p className="font-display text-[clamp(1.4rem,2.3vw,1.85rem)] leading-snug tracking-[-0.015em]">{t.quote}</p>
          <footer className="mt-3 text-[0.9375rem] text-muted">{t.quoteNote}</footer>
        </blockquote>

        {compact && (
          <MoreLink href="/about" className="mt-10">
            {t.more}
          </MoreLink>
        )}
      </div>
    </div>
  );
}

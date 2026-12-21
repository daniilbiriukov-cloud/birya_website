import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { getPrinciples } from "@/data/process";
import { getLang } from "@/i18n/server";

export function Philosophy() {
  return (
    <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
      {getPrinciples(getLang()).map((p, i) => (
        <Reveal key={p.photo} delay={i * 0.08} className="group/photo">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.4rem] border border-line bg-black">
            <Photo id={p.photo} sizes="(min-width: 768px) 32vw, 100vw" decorative className="group-hover/photo:scale-[1.04]" />
          </div>
          <h3 className="mt-6 font-display text-[1.6rem] leading-tight md:text-[1.35rem] lg:text-[1.6rem] tracking-[-0.02em]">{p.title}</h3>
          <p className="mt-3 max-w-sm text-[0.98rem] leading-relaxed text-muted">{p.text}</p>
        </Reveal>
      ))}
    </div>
  );
}

import { ArrowUpRight } from "lucide-react";
import { projectPhoto, type PhotoId } from "@/data/photos";
import { getProjects } from "@/data/projects";
import Link from "@/i18n/Link";
import { getLang, getT } from "@/i18n/server";
import { ProjectPreview } from "./ProjectPreview";
import { Photo } from "@/components/ui/Photo";
import { Badge } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const TEXT = {
  en: { concept: "Concept prototype", read: "Read the case study" },
  sl: { concept: "Konceptni prototip", read: "Preberite študijo" },
  ru: { concept: "Концепт", read: "Смотреть проект" },
};

/** Picture as the stage that a product preview sits on. */
export function Stage({ children, className, photo, sizes, eager }: { children: React.ReactNode; className?: string; photo: PhotoId; sizes: string; eager?: boolean }) {
  return (
    <div className={cn("group/photo relative isolate overflow-hidden rounded-[1.4rem] border border-line bg-black", className)}>
      <Photo id={photo} sizes={sizes} eager={eager} decorative className="-z-10 group-hover/photo:scale-[1.04]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      {children}
    </div>
  );
}

/** Selected work as alternating editorial rows with realistic previews. */
export function WorkList({ limit }: { limit?: number }) {
  const t = getT(TEXT);
  const list = getProjects(getLang()).slice(0, limit);
  return (
    <ul className="space-y-20 md:space-y-28">
      {list.map((p, i) => {
        const flip = i % 2 === 1;
        return (
          <Reveal as="li" key={p.slug} y={24}>
            <Link href={`/work/${p.slug}`} className="group/w grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-12">
              <div className={cn("md:col-span-7", flip && "md:order-2")}>
                <Stage photo={projectPhoto[p.demo]} eager={!limit && i === 0} sizes="(min-width: 768px) 58vw, 100vw" className="aspect-square transition-transform sm:aspect-[4/3] duration-700 ease-[var(--ease-expo)] group-hover/w:-translate-y-1">
                  <div className={cn("absolute inset-x-[5%] bottom-[5%] flex", flip ? "justify-start" : "justify-end")}>
                    <ProjectPreview demo={p.demo} className="w-full max-w-[27rem] sm:w-[72%] transition-transform duration-700 ease-[var(--ease-expo)] group-hover/w:scale-[1.02]" />
                  </div>
                </Stage>
              </div>
              <div className={cn("md:col-span-5", flip && "md:order-1")}>
                <p className="flex flex-wrap items-center gap-3">
                  <span className="eyebrow !text-accent">{p.number}</span>
                  <span className="label !text-accent">{p.category}</span>
                </p>
                <h3 className="mt-4 font-display text-[clamp(1.75rem,3vw,2.6rem)] font-medium leading-[1.06] tracking-[-0.03em]">{p.title}</h3>
                <p className="mt-4 max-w-md text-[1.0625rem] leading-relaxed text-fg2">{p.short}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Badge tone="warm">{t.concept}</Badge>
                  <span className="inline-flex items-center gap-1.5 text-[0.9375rem] font-medium text-fg">
                    <span className="border-b border-line-strong pb-0.5 transition-colors group-hover/w:border-accent">{t.read}</span>
                    <ArrowUpRight size={16} className="text-accent transition-transform duration-300 group-hover/w:-translate-y-0.5 group-hover/w:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </ul>
  );
}

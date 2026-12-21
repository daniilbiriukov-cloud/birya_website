import { Photo } from "@/components/ui/Photo";
import { photoForArticle } from "@/data/photos";
import { cn } from "@/lib/utils";

/** Cover picture of an article (chosen in data/photos.ts). */
export function ArticleCover({ slug, category, className, showLabel = true, sizes = "(min-width: 1024px) 50vw, 100vw", eager }: { eager?: boolean; slug: string; category?: string; className?: string; showLabel?: boolean; sizes?: string }) {
  return (
    <div className={cn("group/photo relative isolate overflow-hidden rounded-[1.4rem] border border-line bg-black", className)}>
      <Photo id={photoForArticle(slug)} sizes={sizes} eager={eager} decorative className="group-hover/photo:scale-[1.04]" />
      {showLabel && category && <span className="absolute bottom-4 left-4 rounded-full bg-accent-fill px-3 py-1 text-[0.75rem] font-medium text-on-accent">{category}</span>}
    </div>
  );
}

import { articleSlugs } from "@/lib/articles";
import type { SlugParams } from "@/i18n/params";
import { ArticleView, articleMeta } from "@/views/article";

export const dynamicParams = false;
export const generateStaticParams = async () => (await articleSlugs()).map((slug) => ({ slug }));
export const generateMetadata = async ({ params }: SlugParams) => articleMeta("en", (await params).slug);

export default async function Page({ params }: SlugParams) {
  return <ArticleView lang="en" slug={(await params).slug} />;
}

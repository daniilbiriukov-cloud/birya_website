import { articleSlugs } from "@/lib/articles";
import { langOf, type LangSlugParams } from "@/i18n/params";
import { ArticleView, articleMeta } from "@/views/article";

export const dynamicParams = false;
export const generateStaticParams = async () => (await articleSlugs()).map((slug) => ({ slug }));
export const generateMetadata = async ({ params }: LangSlugParams) => articleMeta(await langOf(params), (await params).slug);

export default async function Page({ params }: LangSlugParams) {
  return <ArticleView lang={await langOf(params)} slug={(await params).slug} />;
}

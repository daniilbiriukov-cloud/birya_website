import { projectSlugs } from "@/data/projects";
import { langOf, type LangSlugParams } from "@/i18n/params";
import { CaseView, caseMeta } from "@/views/case";

export const dynamicParams = false;
export const generateStaticParams = () => projectSlugs.map((slug) => ({ slug }));
export const generateMetadata = async ({ params }: LangSlugParams) => caseMeta(await langOf(params), (await params).slug);

export default async function Page({ params }: LangSlugParams) {
  return <CaseView lang={await langOf(params)} slug={(await params).slug} />;
}

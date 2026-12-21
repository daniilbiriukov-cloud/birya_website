import { projectSlugs } from "@/data/projects";
import type { SlugParams } from "@/i18n/params";
import { CaseView, caseMeta } from "@/views/case";

export const dynamicParams = false;
export const generateStaticParams = () => projectSlugs.map((slug) => ({ slug }));
export const generateMetadata = async ({ params }: SlugParams) => caseMeta("en", (await params).slug);

export default async function Page({ params }: SlugParams) {
  return <CaseView lang="en" slug={(await params).slug} />;
}

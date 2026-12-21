import { langOf, type LangParams } from "@/i18n/params";
import { SolutionsView, solutionsMeta } from "@/views/solutions";

export const generateMetadata = async ({ params }: LangParams) => solutionsMeta(await langOf(params));

export default async function Page({ params }: LangParams) {
  return <SolutionsView lang={await langOf(params)} />;
}

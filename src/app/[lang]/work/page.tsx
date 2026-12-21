import { langOf, type LangParams } from "@/i18n/params";
import { WorkView, workMeta } from "@/views/work";

export const generateMetadata = async ({ params }: LangParams) => workMeta(await langOf(params));

export default async function Page({ params }: LangParams) {
  return <WorkView lang={await langOf(params)} />;
}

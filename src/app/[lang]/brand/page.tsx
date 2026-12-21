import { langOf, type LangParams } from "@/i18n/params";
import { BrandView, brandMeta } from "@/views/brand";

export const generateMetadata = async ({ params }: LangParams) => brandMeta(await langOf(params));

export default async function Page({ params }: LangParams) {
  return <BrandView lang={await langOf(params)} />;
}

import { langOf, type LangParams } from "@/i18n/params";
import { AboutView, aboutMeta } from "@/views/about";

export const generateMetadata = async ({ params }: LangParams) => aboutMeta(await langOf(params));

export default async function Page({ params }: LangParams) {
  return <AboutView lang={await langOf(params)} />;
}

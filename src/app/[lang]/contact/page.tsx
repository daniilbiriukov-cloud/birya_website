import { langOf, type LangParams } from "@/i18n/params";
import { ContactView, contactMeta } from "@/views/contact";

export const generateMetadata = async ({ params }: LangParams) => contactMeta(await langOf(params));

export default async function Page({ params }: LangParams) {
  return <ContactView lang={await langOf(params)} />;
}

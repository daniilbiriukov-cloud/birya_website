import { rootMeta, Shell } from "@/components/layout/Shell";
import { PREFIXED } from "@/i18n/config";
import { langOf, type LangParams } from "@/i18n/params";

export { viewport } from "@/app/viewport";
/** Only the languages listed in i18n/config.ts exist; any other address is a 404. */
export const dynamicParams = false;
export const generateStaticParams = () => PREFIXED.map((lang) => ({ lang }));
export const generateMetadata = async ({ params }: LangParams) => rootMeta(await langOf(params));

export default async function LangLayout({ params, children }: LangParams & { children: React.ReactNode }) {
  return <Shell lang={await langOf(params)}>{children}</Shell>;
}

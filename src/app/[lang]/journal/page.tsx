import { langOf, type LangParams } from "@/i18n/params";
import { JournalView, journalMeta } from "@/views/journal";

export const generateMetadata = async ({ params }: LangParams) => journalMeta(await langOf(params));

export default async function Page({ params }: LangParams) {
  return <JournalView lang={await langOf(params)} />;
}

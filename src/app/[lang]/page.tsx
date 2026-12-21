import { langOf, type LangParams } from "@/i18n/params";
import { HomeView } from "@/views/home";

export default async function Page({ params }: LangParams) {
  return <HomeView lang={await langOf(params)} />;
}

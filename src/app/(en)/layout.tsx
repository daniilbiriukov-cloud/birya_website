import { rootMeta, Shell } from "@/components/layout/Shell";

export { viewport } from "@/app/viewport";
export const metadata = rootMeta("en");

/** English pages live at the root of the site; app/[lang] holds the same pages in the other languages. */
export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <Shell lang="en">{children}</Shell>;
}

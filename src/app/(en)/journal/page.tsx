import { JournalView, journalMeta } from "@/views/journal";

export const metadata = journalMeta("en");

export default function Page() {
  return <JournalView lang="en" />;
}

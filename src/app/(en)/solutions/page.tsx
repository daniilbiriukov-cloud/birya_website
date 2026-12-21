import { SolutionsView, solutionsMeta } from "@/views/solutions";

export const metadata = solutionsMeta("en");

export default function Page() {
  return <SolutionsView lang="en" />;
}

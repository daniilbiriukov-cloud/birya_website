import { BrandView, brandMeta } from "@/views/brand";

export const metadata = brandMeta("en");

export default function Page() {
  return <BrandView lang="en" />;
}

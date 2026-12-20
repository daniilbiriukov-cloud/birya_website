import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/PageHeader";
import { WorkList } from "@/components/case-studies/WorkList";
import { Badge } from "@/components/ui/SectionLabel";

export const metadata: Metadata = {
  title: "Selected Work",
  description: "Six interactive engineering case studies: ERP integration, an MCP-based ERP assistant, executive analytics, an integration ecosystem, intelligent document workflows and enterprise data architecture.",
  alternates: { canonical: "/work" },
};

export default function WorkPage() {
  return (
    <>
      <PageHeader
        label="Selected work · six case studies"
        title={["From complex", "problems to", "engineered solutions."]}
        intro="Each case study is an independent prototype with a working demonstration. They show how BIRYA approaches real business problems — without inventing clients or results."
      >
        <div className="mt-8">
          <Badge tone="warm">Concept prototypes · fictional sample data throughout</Badge>
        </div>
      </PageHeader>
      <section className="pb-28 md:pb-36">
        <div className="shell">
          <WorkList />
        </div>
      </section>
    </>
  );
}

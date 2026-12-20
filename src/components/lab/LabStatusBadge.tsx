import type { LabStatus } from "@/data/lab";
import { Badge } from "@/components/ui/SectionLabel";

const TONE: Record<LabStatus, "positive" | "accent" | "caution" | "warm"> = {
  COMPLETED: "positive",
  PROTOTYPE: "accent",
  "IN DEVELOPMENT": "caution",
  EXPERIMENTAL: "warm",
};
const LABEL: Record<LabStatus, string> = { COMPLETED: "Completed", PROTOTYPE: "Prototype", "IN DEVELOPMENT": "In development", EXPERIMENTAL: "Experimental" };

export function LabStatusBadge({ status }: { status: LabStatus }) {
  return <Badge tone={TONE[status]}>{LABEL[status]}</Badge>;
}

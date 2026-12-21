import { solutions as sl } from "@/content/sl/solutions";
import { solutions as ru } from "@/content/ru/solutions";
import type { Lang } from "@/i18n/config";
import { projectPhoto, type PhotoId } from "./photos";
import { getProjects } from "./projects";

export type SolutionVisualId = "agents" | "erp" | "integration" | "bi" | "process" | "data";

export type Solution = {
  id: SolutionVisualId;
  number: string;
  title: string;
  /** One plain-language sentence a business owner understands. */
  summary: string;
  problem: string;
  why: string;
  deliver: string[];
  example: { title: string; text: string };
  technologies: string[];
  architecture: string[];
  caseStudy: string;
};

/** The part of a service that is translated (src/content/<lang>/solutions.ts). Technology names repeat only where they are words. */
export type SolutionTexts = Record<SolutionVisualId, Omit<Solution, "id" | "number" | "caseStudy">>;
/** A service with the case study that belongs to it, ready for the page. */
export type SolutionItem = Solution & { study: { slug: string; title: string; photo: PhotoId } };

const solutions: Solution[] = [
  {
    id: "agents",
    number: "01",
    title: "AI Agents & Intelligent Systems",
    summary: "We build AI assistants that can look up and prepare real business information — safely, and only with the access you allow.",
    problem: "Answering simple questions — the latest orders for a customer, stock for an item — takes several screens and filters. General chatbots can't help because they can't see your data.",
    why: "A well-designed assistant saves time on routine look-ups and drafting, while permissions and approvals keep people in control.",
    deliver: ["An assistant connected to a small set of approved actions", "Read-only by default; anything that changes data needs a human yes", "A record of every action the assistant took"],
    example: { title: "Ask the ERP in plain language", text: "“Which customers have overdue balances?” returns a table from the ERP in seconds — and the assistant explains exactly where the data came from." },
    technologies: ["Large language models", "MCP", "Python", "REST APIs", "Tool calling"],
    architecture: ["Question", "Understand", "Approved action", "Business system", "Answer"],
    caseStudy: "ai-erp-assistant"
  },
  {
    id: "erp",
    number: "02",
    title: "ERP Engineering",
    summary: "We extend Microsoft Dynamics 365 Business Central so it fits the way your business actually operates — without making upgrades painful.",
    problem: "Standard ERP covers most needs, but not the processes that make your company different. Workarounds pile up in spreadsheets around the system.",
    why: "When the ERP reflects real operations, teams work in one place, data stays consistent and reporting becomes reliable.",
    deliver: ["Custom features built as upgrade-safe extensions", "Data import routines with clear error handling", "Integrations and automated background jobs"],
    example: { title: "Imports that explain themselves", text: "Orders from a partner portal arrive every hour. Valid ones become ERP records; the few with problems wait in a list with a plain-language reason." },
    technologies: ["Dynamics 365 Business Central", "AL", "OData v4", "SQL", "Power Platform"],
    architecture: ["Extension", "Events", "API pages", "Job Queue", "Standard ERP"],
    caseStudy: "intelligent-erp-integration-framework"
  },
  {
    id: "integration",
    number: "03",
    title: "API & System Integration",
    summary: "We connect your ERP, CRM and other business applications so information moves automatically between systems.",
    problem: "Customer, order and employee data lives in several applications that don't talk to each other. People copy it by hand, and copies drift apart.",
    why: "Every manual hand-off costs time and creates errors. Connected systems mean one version of each record and processes that don't stall waiting for someone to re-type data.",
    deliver: ["A map of where each type of data should live", "Reliable connections between your applications", "Monitoring that shows what was synchronised — and what wasn't"],
    example: { title: "New customer, everywhere at once", text: "A deal is won in the CRM. The customer is created in the ERP, payment terms are set and finance is informed — automatically, within seconds." },
    technologies: ["REST APIs", "OData v4", "OAuth 2.0", "Webhooks", "JSON", "Python"],
    architecture: ["Source system", "Agreed data format", "Integration layer", "Target system", "Monitoring"],
    caseStudy: "connected-enterprise-ecosystem"
  },
  {
    id: "bi",
    number: "04",
    title: "Business Intelligence & Analytics",
    summary: "We turn scattered business data into clear dashboards that leadership can trust and act on.",
    problem: "Every department reports a slightly different number. Monthly reporting becomes a reconciliation exercise instead of a conversation about decisions.",
    why: "Decisions are only as good as the numbers behind them. Agreed definitions and a single model make reporting faster and far more credible.",
    deliver: ["KPI definitions agreed with the people who use them", "A governed data model behind every report", "Executive dashboards with drill-down to the detail"],
    example: { title: "One monthly pack, no debates", text: "Revenue, costs, margin and headcount come from one model. Country managers see their scope; the board sees the whole — with the same definitions." },
    technologies: ["Power BI", "DAX", "Power Query", "SQL", "Tableau", "Excel"],
    architecture: ["Sources", "Data model", "Defined KPIs", "Dashboard", "Decision"],
    caseStudy: "executive-intelligence-platform"
  },
  {
    id: "process",
    number: "05",
    title: "AI & Business Process Optimisation",
    summary: "We find the repetitive work in your processes and automate it — keeping people in charge of the decisions.",
    problem: "Skilled people spend hours reading documents, re-typing data and chasing approvals. Errors and delays are built into the process.",
    why: "Automation returns that time to more valuable work, makes processes faster and applies checks consistently every single time.",
    deliver: ["A map of the process as it really runs", "Automation of the high-volume, rule-based steps", "Clear checkpoints where a person reviews or approves"],
    example: { title: "Invoices that process themselves", text: "Supplier invoices are read, checked against the purchase order and routed to the right approver. Unusual cases are flagged for a person." },
    technologies: ["Python", "AI document processing", "Workflow automation", "APIs"],
    architecture: ["Arrives", "Read", "Check", "Route", "Approve"],
    caseStudy: "intelligent-workflow-automation"
  },
  {
    id: "data",
    number: "06",
    title: "Data Engineering & Architecture",
    summary: "We build the foundations that make reporting and AI reliable: clean, connected, well-organised data.",
    problem: "Data is spread across systems in different shapes. Every analysis starts with a manual merge, and errors are discovered only after decisions were made.",
    why: "Reliable foundations make every report and AI initiative cheaper, faster and more trustworthy — and problems are caught before they reach a dashboard.",
    deliver: ["Automated data pipelines from your key systems", "Quality checks that catch problems at the source", "A central, documented model for analysis"],
    example: { title: "Bad data stopped at the door", text: "A customer record with an unknown country code is held back with a clear reason and sent to its owner — instead of skewing next month's report." },
    technologies: ["SQL", "Python", "ETL / ELT", "Data modelling", "Power BI"],
    architecture: ["Collect", "Store", "Clean", "Model", "Report"],
    caseStudy: "enterprise-data-architecture",
  },
];

const texts: Partial<Record<Lang, SolutionTexts>> = { sl, ru };

export function getSolutions(lang: Lang): SolutionItem[] {
  const projects = getProjects(lang);
  return solutions.map((s) => {
    const study = projects.find((p) => p.slug === s.caseStudy)!;
    return { ...s, ...texts[lang]?.[s.id], study: { slug: study.slug, title: study.title, photo: projectPhoto[study.demo] } };
  });
}

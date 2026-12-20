/**
 * Technology ecosystem. `level` describes the founder's current practice honestly —
 * it does not claim production-scale delivery by BIRYA. Edit freely.
 */
export type TechLevel = "applied" | "working" | "exploring";

export const techLevels: Record<TechLevel, { label: string; description: string }> = {
  applied: { label: "Applied professionally", description: "Used in day-to-day professional work." },
  working: { label: "Working knowledge", description: "Used in projects and prototypes; growing depth." },
  exploring: { label: "R&D / exploring", description: "Actively researched and prototyped in BIRYA LAB." },
};

export type TechCategory = {
  id: string;
  name: string;
  code: string;
  items: Array<{ name: string; level: TechLevel; note: string }>;
};

export const techCategories: TechCategory[] = [
  {
    id: "erp",
    name: "ERP & Enterprise",
    code: "ERP",
    items: [
      { name: "Dynamics 365 Business Central", level: "applied", note: "Extension development, APIs and integrations." },
      { name: "AL Language", level: "applied", note: "Tables, pages, codeunits, events, API pages, Job Queue." },
      { name: "SAP", level: "applied", note: "As an enterprise data source for analytics and reporting." },
      { name: "Enterprise systems", level: "applied", note: "HRIS, ERP and reporting landscapes in international organisations." },
    ],
  },
  {
    id: "ai",
    name: "AI & Intelligence",
    code: "AI",
    items: [
      { name: "Large Language Models", level: "exploring", note: "Tool calling, structured output, evaluation." },
      { name: "MCP", level: "exploring", note: "Model Context Protocol servers exposing enterprise tools." },
      { name: "AI Agents", level: "exploring", note: "Agent loops with approval gates and audit trails." },
      { name: "Python", level: "working", note: "Automation, data processing, MCP servers." },
      { name: "AI orchestration", level: "exploring", note: "Multi-step and multi-agent workflow design." },
    ],
  },
  {
    id: "data",
    name: "Data & Analytics",
    code: "DATA",
    items: [
      { name: "Power BI", level: "applied", note: "Executive dashboards and analytical reporting." },
      { name: "Tableau", level: "applied", note: "Analytical dashboards and visual exploration." },
      { name: "SQL", level: "working", note: "Querying, transformation and modelling." },
      { name: "DAX", level: "applied", note: "Measures, time intelligence, KPI definitions." },
      { name: "Power Query", level: "applied", note: "Data preparation and conformance." },
      { name: "Excel", level: "applied", note: "Modelling, analysis and reporting tools." },
    ],
  },
  {
    id: "integration",
    name: "Integration",
    code: "API",
    items: [
      { name: "REST APIs", level: "applied", note: "Designing and consuming service APIs." },
      { name: "OData v4", level: "applied", note: "Business Central standard and custom API pages." },
      { name: "JSON", level: "applied", note: "Payload design, parsing and validation in AL and Python." },
      { name: "OAuth 2.0", level: "working", note: "Client credentials with Microsoft Entra ID." },
      { name: "Webhooks", level: "working", note: "Event delivery, verification and idempotency." },
    ],
  },
  {
    id: "dev",
    name: "Development",
    code: "DEV",
    items: [
      { name: "TypeScript", level: "working", note: "This website, prototypes and tooling." },
      { name: "JavaScript", level: "working", note: "Front-end interaction and visualisation." },
      { name: "Python", level: "working", note: "Scripts, services and data tooling." },
      { name: "Git", level: "applied", note: "Version control for extensions and projects." },
      { name: "Azure DevOps", level: "working", note: "Repositories, boards and pipelines for AL projects." },
    ],
  },
];

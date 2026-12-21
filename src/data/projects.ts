/**
 * Selected engineering work. Every project below is an illustrative portfolio
 * demonstration / proposed solution architecture built by BIRYA — not client
 * work. Sample data is fictional. Keep `classification` honest when adding
 * verified professional work.
 */

import { projects as ru } from "@/content/ru/projects";
import { projects as sl } from "@/content/sl/projects";
import type { Lang } from "@/i18n/config";
import type { SolutionVisualId } from "./solutions";

export type DemoId = "import" | "assistant" | "dashboard" | "ecosystem" | "workflow" | "pipeline";

export type ProjectSnippet = { title: string; lang: string; code: string; note?: string };

export type Project = {
  slug: string;
  number: string;
  title: string;
  category: string;
  short: string;
  outcome: string;
  stack: string[];
  classification: "CONCEPT / INDEPENDENT PROTOTYPE" | "PROFESSIONAL WORK" | "EXPERIMENTAL PROTOTYPE";
  year: string;
  demo: DemoId;
  relatedSolution: SolutionVisualId;
  /** Plain-language situation: who this is for and what their day looks like. */
  context: string;
  problem: string[];
  solution: string[];
  architecture: Array<{ name: string; detail: string }>;
  implementation: Array<{ heading: string; body: string; snippet?: ProjectSnippet }>;
  value: string[];
  measures: string[];
};

/** The part of a project that is translated (src/content/<lang>/projects.ts), by slug. Code samples stay as they are. */
export type ProjectText = Pick<Project, "title" | "category" | "short" | "outcome" | "context" | "problem" | "solution" | "architecture" | "value" | "measures"> & {
  /** Heading and text of each implementation note, in the same order as in the original. */
  implementation: Array<[heading: string, body: string]>;
};

const projects: Project[] = [
  {
    slug: "intelligent-erp-integration-framework",
    number: "01",
    title: "Intelligent ERP Integration Framework",
    category: "ERP Engineering / System Integration",
    short: "A staged, validated import pipeline that brings external business data into Business Central without manual re-keying.",
    outcome: "External data in, clean ERP records out — every failure explained.",
    stack: ["Dynamics 365 Business Central", "AL", "OData v4", "REST API", "JSON", "SQL"],
    classification: "CONCEPT / INDEPENDENT PROTOTYPE",
    year: "2026",
    demo: "import",
    relatedSolution: "erp",
    context: "A distribution or services company runs its finance and operations in Microsoft Dynamics 365 Business Central. New customers, orders and partner data arrive every day from a web shop, partner portals and spreadsheets — and somebody in the back office types them in by hand.",
    problem: [
      "Business data arrives from several external platforms — web shops, partner portals, spreadsheets — each with its own format and quality. Someone re-types it into the ERP.",
      "Manual entry creates errors, duplicates and delays. Worse, nobody can say which records failed, why, or whether a retry already happened.",
    ],
    solution: [
      "A structured import framework that accepts JSON through a Business Central API page, lands every record in a staging table first, validates it against business rules and only then creates the real ERP records.",
      "Processing runs asynchronously in the Job Queue, so senders get an immediate acknowledgement and users are never blocked. Each staged record carries its own status and error message — failures are visible, explainable and re-processable.",
    ],
    architecture: [
      { name: "External data source", detail: "Any system that can POST JSON: a web shop, partner portal, middleware or a scheduled script. Identified by its own external ID." },
      { name: "API endpoint", detail: "A custom AL API page (OData v4) exposing the staging table. Authenticated with Microsoft Entra ID service-to-service credentials; insert-only for the caller." },
      { name: "Data staging layer", detail: "A dedicated staging table stores the raw payload fields plus status, timestamps and error text. Nothing touches master data yet." },
      { name: "Validation engine", detail: "Deterministic rules: required fields, VAT number format, duplicate detection by external ID, referential checks (posting groups, country codes)." },
      { name: "Error handling", detail: "Failed records keep status Error with a readable message captured via GetLastErrorText. They can be corrected and re-queued without re-sending." },
      { name: "Job Queue processing", detail: "A codeunit scheduled as a Job Queue Entry processes pending records in small committed batches, isolating each record in its own transaction." },
      { name: "Business Central records", detail: "Customers are created through standard validation triggers (Validate + Insert(true)) so number series, defaults and events behave exactly as in the UI." },
    ],
    implementation: [
      {
        heading: "An API page over a staging table",
        body: "Callers never write to the Customer table. They insert into a staging entity exposed as a custom API — versioned, minimal, and impossible to misuse for updates.",
        snippet: {
          title: "BIRCustomerImportAPI.Page.al",
          lang: "al",
          code: `page 50101 "BIR Customer Import API"
{
    PageType = API;
    APIPublisher = 'birya';
    APIGroup = 'integration';
    APIVersion = 'v1.0';
    EntityName = 'customerImport';
    EntitySetName = 'customerImports';
    SourceTable = "BIR Customer Import Staging";
    DelayedInsert = true;
    ODataKeyFields = SystemId;
    ModifyAllowed = false;
    DeleteAllowed = false;

    layout
    {
        area(Content)
        {
            repeater(Records)
            {
                field(id; Rec.SystemId) { Editable = false; }
                field(externalId; Rec."External Id") { }
                field(name; Rec.Name) { }
                field(vatRegistrationNo; Rec."VAT Registration No.") { }
                field(city; Rec.City) { }
                field(status; Rec.Status) { Editable = false; }
            }
        }
    }

    trigger OnInsertRecord(BelowxRec: Boolean): Boolean
    begin
        Rec.Status := Rec.Status::Pending;
        Rec."Received At" := CurrentDateTime();
    end;
}`,
        },
      },
      {
        heading: "Validation as an isolated unit of work",
        body: "Each record is imported by a codeunit bound to the staging table. Any Error() raised inside it rolls back only that record — the message is captured and stored next to the data.",
        snippet: {
          title: "BIRImportCustomer.Codeunit.al",
          lang: "al",
          code: `codeunit 50103 "BIR Import Customer"
{
    TableNo = "BIR Customer Import Staging";

    trigger OnRun()
    var
        Customer: Record Customer;
    begin
        if Rec.Name = '' then
            Error(NameMissingErr, Rec."External Id");
        if not IsValidVatNo(Rec."VAT Registration No.") then
            Error(VatInvalidErr, Rec."VAT Registration No.");
        if FindExisting(Rec."External Id", Customer) then
            Error(DuplicateErr, Rec."External Id", Customer."No.");

        Customer.Init();
        Customer.Insert(true); // number series assigns "No."
        Customer.Validate(Name, Rec.Name);
        Customer.Validate("VAT Registration No.", Rec."VAT Registration No.");
        Customer.Validate(City, Rec.City);
        Customer."BIR External Id" := Rec."External Id"; // tableextension field
        Customer.Modify(true);
        Rec."Customer No." := Customer."No.";
    end;

    local procedure IsValidVatNo(VatNo: Text): Boolean
    begin
        // Slovenian format: SI + 8 digits. Extend per country or use VAT Registration No. Format.
        exit((StrLen(VatNo) = 10) and (CopyStr(VatNo, 1, 2) = 'SI'));
    end;

    local procedure FindExisting(ExternalId: Code[50]; var Customer: Record Customer): Boolean
    begin
        Customer.SetRange("BIR External Id", ExternalId);
        exit(Customer.FindFirst());
    end;

    var
        NameMissingErr: Label 'Name is required for external record %1.', Comment = '%1 = External Id';
        VatInvalidErr: Label 'VAT registration number %1 is not valid.', Comment = '%1 = VAT number';
        DuplicateErr: Label 'External record %1 already exists as customer %2.', Comment = '%1 = External Id, %2 = Customer No.';
}`,
        },
      },
      {
        heading: "Job Queue processing with per-record commits",
        body: "Codeunit.Run with a return value lets the processor catch failures without stopping the batch. Committing after each record keeps transactions short and makes the run resumable.",
        snippet: {
          title: "BIRProcessCustomerImports.Codeunit.al",
          lang: "al",
          code: `codeunit 50102 "BIR Process Customer Imports"
{
    // Scheduled via a Job Queue Entry (Object Type to Run = Codeunit).
    trigger OnRun()
    var
        Staging: Record "BIR Customer Import Staging";
        ImportCustomer: Codeunit "BIR Import Customer";
    begin
        Staging.SetRange(Status, Staging.Status::Pending);
        if Staging.FindSet(true) then
            repeat
                ClearLastError();
                if ImportCustomer.Run(Staging) then
                    Staging.Status := Staging.Status::Imported
                else begin
                    Staging.Status := Staging.Status::Error;
                    Staging."Error Message" :=
                        CopyStr(GetLastErrorText(), 1, MaxStrLen(Staging."Error Message"));
                end;
                Staging.Modify();
                Commit();
            until Staging.Next() = 0;
    end;
}`,
        },
      },
    ],
    value: [
      "Removes manual re-keying of externally sourced records.",
      "Makes every failure visible with a human-readable reason, instead of silent data loss.",
      "Keeps the ERP upgrade-safe: no modification of standard objects, only extension objects and events.",
      "Reusable pattern — the same staging → validate → process skeleton applies to items, vendors, orders or journals.",
    ],
    measures: ["Share of records imported without intervention", "Mean time from receipt to ERP record", "Error rate by rule and by source system", "Manual entry hours before vs. after"],
  },
  {
    slug: "ai-erp-assistant",
    number: "02",
    title: "AI-Powered ERP Assistant",
    category: "AI Agents / ERP",
    short: "A natural-language assistant that answers ERP questions by calling a small set of authorised Business Central tools over MCP.",
    outcome: "Ask in plain language. Get structured ERP answers — with the tool calls on show.",
    stack: ["LLMs", "MCP", "Dynamics 365 Business Central", "APIs", "Python"],
    classification: "CONCEPT / INDEPENDENT PROTOTYPE",
    year: "2026",
    demo: "assistant",
    relatedSolution: "agents",
    context: "Sales, finance and service teams ask the same ERP questions every day: what did this customer order, who is overdue, do we have this item in stock? The answers are in Business Central, but finding them means knowing the right screens, filters and reports.",
    problem: [
      "Employees often move through several ERP screens, filters and reports to answer a simple question — the latest orders for a customer, an overdue balance, stock on hand.",
      "Generic chatbots can't help: they have no access to live business data, and giving a model broad database access is neither safe nor auditable.",
    ],
    solution: [
      "An assistant that interprets the request, selects one of a few explicitly approved tools, calls Business Central's standard API under a least-privilege identity, and summarises the structured result.",
      "Tools are exposed through an MCP server, so the model only sees typed tool definitions — never credentials or raw database access. Write actions require explicit human confirmation.",
    ],
    architecture: [
      { name: "User", detail: "Asks a question in natural language inside a familiar surface (Teams, a web app, or the ERP itself)." },
      { name: "MCP host + model", detail: "The LLM reads the request and the tool catalogue, then decides whether a tool call is needed and with which arguments." },
      { name: "MCP client", detail: "Lives in the host application and maintains a one-to-one connection to each MCP server." },
      { name: "MCP server (BIRYA tools)", detail: "Defines a small set of typed, documented tools — get_sales_orders, get_overdue_entries, get_item_availability, draft_sales_quote." },
      { name: "Authorisation layer", detail: "Service principal with read-only API permissions for read tools; write tools need a user-confirmed approval token." },
      { name: "Business Central API v2.0", detail: "Standard OData v4 endpoints (salesOrders, customers, items…) with $filter, $select and $top." },
      { name: "Structured response", detail: "Results return as JSON; the model summarises them and the UI renders the table and the audit trail." },
    ],
    implementation: [
      {
        heading: "A tool is a typed, documented function",
        body: "With the official MCP Python SDK, each tool is a plain async function. The docstring and type hints become the schema the model sees. Inputs are validated before they ever reach an OData filter.",
        snippet: {
          title: "bc_tools_server.py",
          lang: "python",
          code: `import os
import re
import httpx
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("business-central")
BC_BASE = os.environ["BC_API_BASE"]  # .../api/v2.0/companies(<company-id>)
CUSTOMER_NO = re.compile(r"^[A-Z0-9-]{1,20}$")


async def bc_get(path: str, params: dict) -> dict:
    token = await get_access_token()  # Entra ID client credentials, read-only app role
    async with httpx.AsyncClient(timeout=20) as client:
        r = await client.get(f"{BC_BASE}/{path}", params=params,
                             headers={"Authorization": f"Bearer {token}"})
        r.raise_for_status()
        return r.json()


@mcp.tool()
async def get_sales_orders(customer_number: str, top: int = 5) -> list[dict]:
    """Latest sales orders for one customer, newest first. Read-only."""
    if not CUSTOMER_NO.match(customer_number):
        raise ValueError("customer_number must be a Business Central customer No.")
    data = await bc_get("salesOrders", {
        "$filter": f"customerNumber eq '{customer_number}'",
        "$orderby": "orderDate desc",
        "$top": max(1, min(top, 20)),
        "$select": "number,orderDate,status,totalAmountIncludingTax,currencyCode",
    })
    return data["value"]


if __name__ == "__main__":
    mcp.run()`,
        },
      },
      {
        heading: "What the model actually sees",
        body: "The model never receives credentials or URLs — only the tool's name, description and JSON Schema. Tight descriptions are part of the security model: they steer the model towards the narrowest correct tool.",
        snippet: {
          title: "tools/list → get_sales_orders",
          lang: "json",
          code: `{
  "name": "get_sales_orders",
  "description": "Latest sales orders for one customer, newest first. Read-only.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "customer_number": { "type": "string" },
      "top": { "type": "integer", "default": 5 }
    },
    "required": ["customer_number"]
  }
}`,
        },
      },
    ],
    value: [
      "Shortens the path from question to answer for routine ERP look-ups.",
      "Keeps access governed: the assistant can only do what its tools allow, under a least-privilege identity.",
      "Produces an audit trail of every tool call and its parameters.",
      "Creates a foundation for further agentic use cases without re-architecting.",
    ],
    measures: ["Time to answer common look-ups", "Tool-call accuracy on a labelled question set", "Share of answers users accept without re-checking", "Permission violations attempted vs. blocked"],
  },
  {
    slug: "executive-intelligence-platform",
    number: "03",
    title: "Executive Intelligence Platform",
    category: "Business Intelligence",
    short: "One governed analytical environment for leadership: business performance and workforce KPIs on a single model, with one definition for every number.",
    outcome: "Revenue, costs, margin and workforce KPIs — one model, one definition each.",
    stack: ["Power BI", "DAX", "Power Query", "SQL", "Tableau"],
    classification: "CONCEPT / INDEPENDENT PROTOTYPE",
    year: "2026",
    demo: "dashboard",
    relatedSolution: "bi",
    context: "A multi-country company reports monthly to its leadership team: revenue, costs and margin from finance; headcount and attrition from HR. Each pack is assembled from separate extracts by different people, under deadline.",
    problem: [
      "Leadership teams need consolidated visibility into organisational performance, but the numbers live in different systems, extracts and spreadsheets — each with slightly different definitions.",
      "Monthly reporting becomes a reconciliation exercise: why does revenue differ between the finance pack and the sales report? Why does headcount differ between HR and finance?",
    ],
    solution: [
      "An executive intelligence platform built on one star-schema model: a monthly financial fact (revenue and costs by region and business unit), a workforce snapshot fact, shared date, region and organisation dimensions, and governed DAX measures with documented definitions.",
      "Reports are organised by the questions leaders ask — how are we performing, where is the money made, what does it cost, how is the organisation changing — with the same filters and comparisons everywhere.",
    ],
    architecture: [
      { name: "ERP & HR extracts", detail: "General-ledger postings by account, region and business unit; budgets; monthly employee snapshots and movements (hires, leavers, transfers)." },
      { name: "Power Query staging", detail: "Typed, cleaned and conformed tables. Country and organisation codes mapped to a single reference." },
      { name: "Star schema", detail: "Facts: monthly financials and workforce snapshot by employee-month. Shared dimensions: Date, Region/Country, Business unit, Account, Grade." },
      { name: "Governed measures", detail: "Revenue, operating costs, gross and operating margin, year-over-year growth, variance to target; headcount, attrition (rolling 12 months), gender balance, internal mobility." },
      { name: "Executive views", detail: "A business performance report and a workforce report with shared slicers, KPI cards with prior-period comparison, cross-filtering and a table view behind every chart." },
      { name: "Security", detail: "Row-level security by country/organisation so the same report serves group and local leaders." },
    ],
    implementation: [
      {
        heading: "Every comparison is a measure",
        body: "Previous year, previous period and target are measures, not hand-built columns — so every card, chart and table compares the same way, and the margin on the dashboard is the margin in the finance pack.",
        snippet: {
          title: "Business Measures.dax",
          lang: "dax",
          code: `Revenue =
CALCULATE ( SUM ( Finance[Amount] ), Account[Class] = "Revenue" )

Cost of Sales =
CALCULATE ( SUM ( Finance[Amount] ), Account[Class] = "Cost of sales" )

Gross Margin % =
DIVIDE ( [Revenue] - [Cost of Sales], [Revenue] )

Revenue PY =
CALCULATE ( [Revenue], SAMEPERIODLASTYEAR ( 'Date'[Date] ) )

YoY Growth % =
DIVIDE ( [Revenue] - [Revenue PY], [Revenue PY] )

Revenue vs Target % =
DIVIDE ( [Revenue] - [Revenue Target], [Revenue Target] )`,
        },
      },
      {
        heading: "Definitions live in measures, not in visuals",
        body: "Attrition is the classic source of disagreement. Defining it once — leavers over the rolling twelve months divided by average headcount over the same window — ends the debate.",
        snippet: {
          title: "Workforce Measures.dax",
          lang: "dax",
          code: `Headcount =
-- active employees on the last monthly snapshot in the current period
CALCULATE (
    DISTINCTCOUNT ( Workforce[EmployeeID] ),
    LASTDATE ( Workforce[SnapshotDate] ),
    Workforce[IsActive] = TRUE ()
)

Leavers R12M =
CALCULATE (
    COUNTROWS ( Movements ),
    Movements[Type] = "Leaver",
    DATESINPERIOD ( 'Date'[Date], MAX ( 'Date'[Date] ), -12, MONTH )
)

Avg Headcount R12M =
AVERAGEX (
    CALCULATETABLE (
        VALUES ( 'Date'[YearMonth] ),
        DATESINPERIOD ( 'Date'[Date], MAX ( 'Date'[Date] ), -12, MONTH )
    ),
    CALCULATE ( [Headcount], ALLEXCEPT ( 'Date', 'Date'[YearMonth] ) )
)

Attrition Rate R12M =
DIVIDE ( [Leavers R12M], [Avg Headcount R12M] )`,
        },
      },
      {
        heading: "Conform before you model",
        body: "Power Query applies types and mappings once, upstream of every report. Unknown country codes are routed to a review table instead of disappearing.",
        snippet: {
          title: "Workforce Staging.pq",
          lang: "powerquery",
          code: `let
    Source = Sql.Database("analytics-sql", "hr_stage"),
    Snapshot = Source{[Schema = "stg", Item = "employee_month"]}[Data],
    Typed = Table.TransformColumnTypes(Snapshot, {
        {"snapshot_date", type date}, {"fte", type number}, {"hire_date", type date}
    }),
    WithCountry = Table.NestedJoin(Typed, {"country_code"}, CountryMap, {"source_code"}, "map", JoinKind.LeftOuter),
    Expanded = Table.ExpandTableColumn(WithCountry, "map", {"country_key"}),
    Valid = Table.SelectRows(Expanded, each [country_key] <> null)
in
    Valid`,
        },
      },
    ],
    value: [
      "One version of each KPI across group and country reporting.",
      "Monthly reporting shifts from reconciliation to interpretation.",
      "Leaders explore the data themselves through consistent filters and drill paths.",
      "The same model serves operational and executive audiences through row-level security.",
    ],
    measures: ["Time to produce the monthly pack", "Number of definition disputes per cycle", "Dashboard adoption by leadership", "Data refresh success rate"],
  },
  {
    slug: "connected-enterprise-ecosystem",
    number: "04",
    title: "Connected Enterprise Ecosystem",
    category: "API Engineering",
    short: "A central integration layer that connects CRM, ERP, HRIS, finance and external APIs through canonical events and monitored delivery.",
    outcome: "Five platforms, one integration layer, zero point-to-point spaghetti.",
    stack: ["REST APIs", "JSON", "OAuth 2.0", "Webhooks", "Middleware"],
    classification: "CONCEPT / INDEPENDENT PROTOTYPE",
    year: "2026",
    demo: "ecosystem",
    relatedSolution: "integration",
    context: "A growing company uses a CRM for sales, an ERP for orders and finance, an HR system for people and several external services. Each was connected to the others separately, over the years, by whoever needed it at the time.",
    problem: [
      "Companies run separate CRM, ERP, HRIS and finance platforms. Each was integrated on its own, point-to-point, by different people at different times.",
      "The result: duplicated customers, employees missing in the ERP, exchange rates updated by hand — and no single place to see what failed.",
    ],
    solution: [
      "An integration layer with canonical data contracts. Systems publish business events (customer.won, employee.hired, rates.updated); the layer validates, transforms and routes them to subscribers with retries and idempotency.",
      "Monitoring is a first-class component: every message has a correlation ID, delivery status and replay capability.",
    ],
    architecture: [
      { name: "CRM", detail: "Publishes customer.won and account changes. Consumes ERP credit status." },
      { name: "ERP", detail: "System of record for customers, items and orders. Consumes new customers and employees-as-resources." },
      { name: "HRIS", detail: "Publishes employee.hired / changed / left. System of record for people data." },
      { name: "Finance", detail: "Consumes cost-centre assignments and exchange rates; publishes posting confirmations." },
      { name: "External APIs", detail: "Exchange rates, VAT validation and address services — pulled on schedule, cached and versioned." },
      { name: "Integration layer", detail: "Authenticates (OAuth 2.0 client credentials), validates against canonical schemas, maps, routes, retries with backoff, dead-letters." },
      { name: "Monitoring", detail: "Correlation IDs, delivery dashboards, alerting on dead-letter growth and latency, one-click replay." },
    ],
    implementation: [
      {
        heading: "Webhooks: verify, acknowledge, then process",
        body: "A webhook endpoint does three things fast: verifies the signature, stores the event idempotently, and returns 2xx. Real work happens asynchronously so the sender never times out.",
        snippet: {
          title: "webhooks/crm.ts",
          lang: "typescript",
          code: `import { createHmac, timingSafeEqual } from "node:crypto";

export async function POST(req: Request) {
  const raw = await req.text();
  const signature = req.headers.get("x-signature") ?? "";
  const expected = createHmac("sha256", process.env.CRM_WEBHOOK_SECRET!).update(raw).digest("hex");

  const valid =
    signature.length === expected.length &&
    timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  if (!valid) return new Response("invalid signature", { status: 401 });

  const event = JSON.parse(raw) as { id: string; type: string; data: unknown };

  // Idempotent insert: the event id is the primary key, duplicates are ignored.
  const inserted = await inbox.insertIfAbsent(event.id, event);
  if (inserted) await queue.publish("crm.events", event, { correlationId: event.id });

  return new Response(null, { status: 202 });
}`,
        },
      },
      {
        heading: "A canonical contract between systems",
        body: "Every consumer receives the same shape regardless of which CRM produced it. Replacing the CRM later means rewriting one mapper, not every integration.",
        snippet: {
          title: "contracts/customer.won.v1.json",
          lang: "json",
          code: `{
  "specversion": "1.0",
  "type": "com.birya.customer.won.v1",
  "id": "evt_01JF8Q4K2W",
  "source": "crm/opportunities",
  "time": "2026-11-18T09:41:07Z",
  "correlationid": "c-5f2a",
  "data": {
    "externalId": "CRM-ACC-48211",
    "name": "Example Enterprise",
    "vatRegistrationNo": "SI12345678",
    "country": "SI",
    "currency": "EUR",
    "paymentTermsDays": 30
  }
}`,
        },
      },
    ],
    value: [
      "Each system can be replaced without breaking every other integration.",
      "Failures are visible, retried automatically and replayable on demand.",
      "Security is centralised: one place for credentials, scopes and audit.",
      "New consumers subscribe to existing events instead of building new point-to-point links.",
    ],
    measures: ["End-to-end latency per event type", "Delivery success rate and retry volume", "Dead-letter queue age", "Incidents caused by integration failures"],
  },
  {
    slug: "intelligent-workflow-automation",
    number: "05",
    title: "Intelligent Workflow Automation",
    category: "AI Optimisation",
    short: "Incoming documents are classified, extracted by AI, validated by rules and routed to a human whenever confidence or risk demands it.",
    outcome: "AI does the reading. Rules do the checking. People make the calls.",
    stack: ["Python", "AI", "LLMs", "Workflow orchestration", "REST APIs"],
    classification: "CONCEPT / INDEPENDENT PROTOTYPE",
    year: "2026",
    demo: "workflow",
    relatedSolution: "process",
    context: "An accounts-payable or operations team receives hundreds of invoices, orders and forms each month — as PDFs, scans and email attachments. Every document is opened, read and re-typed before anyone can act on it.",
    problem: [
      "Repetitive operational processes — supplier invoices, expense claims, change requests — consume skilled employee time on reading, re-typing and chasing approvals.",
      "Naive automation is risky: an extraction error or a fraudulent bank-detail change that sails through unchecked costs more than the manual process ever did.",
    ],
    solution: [
      "An intelligent workflow that receives a document, classifies it, extracts structured fields with an LLM, validates every field deterministically, scores confidence and routes it — straight through when safe, to a person when not.",
      "Human oversight is designed in: low-confidence fields are highlighted, high-risk changes always require approval, and every decision is recorded.",
    ],
    architecture: [
      { name: "Document received", detail: "Email attachment, upload or scan lands in an intake queue with its metadata." },
      { name: "Classification", detail: "Document type and language detection decide which extraction schema applies." },
      { name: "AI extraction", detail: "An LLM fills a strict JSON schema; each field returns a value and a confidence estimate." },
      { name: "Validation", detail: "Deterministic checks: PO exists, totals reconcile, VAT ID format, duplicate invoice, vendor bank details unchanged." },
      { name: "Confidence & risk routing", detail: "Thresholds per field and per risk class decide: straight-through, review, or mandatory approval." },
      { name: "Human approval", detail: "Reviewer sees the document, the extracted fields and why it was flagged. They approve, correct or reject." },
      { name: "Structured output", detail: "A validated record is posted to the ERP with a full audit trail of AI output, rule results and human decisions." },
    ],
    implementation: [
      {
        heading: "Routing is a policy, not a guess",
        body: "The model's confidence is only one input. Risk class and rule failures can force human review regardless of how sure the model is.",
        snippet: {
          title: "routing.py",
          lang: "python",
          code: `from dataclasses import dataclass

AUTO_THRESHOLD = 0.92
HIGH_RISK = {"bank_account_change", "new_vendor"}


@dataclass
class Extraction:
    doc_type: str
    fields: dict[str, tuple[object, float]]  # value, confidence
    risk_flags: set[str]


def route(x: Extraction, failed_rules: list[str]) -> str:
    if x.risk_flags & HIGH_RISK:
        return "mandatory_approval"       # never automated, whatever the confidence
    if failed_rules:
        return "human_review"
    weakest = min(conf for _, conf in x.fields.values())
    if weakest < AUTO_THRESHOLD:
        return "human_review"
    return "straight_through"`,
        },
      },
    ],
    value: [
      "Frees skilled people from re-typing and chasing, while keeping them in control of decisions.",
      "Reduces the risk of unchecked errors through deterministic validation on every field.",
      "Treats high-risk events (like bank-detail changes) as human-only by design.",
      "Produces an auditable record of what the AI proposed and what people decided.",
    ],
    measures: ["Straight-through processing rate", "Field-level extraction accuracy", "Average handling time per document", "Exceptions caught by validation vs. found later"],
  },
  {
    slug: "enterprise-data-architecture",
    number: "06",
    title: "Enterprise Data Architecture",
    category: "Data Engineering",
    short: "A layered pipeline from source systems to dashboards, with quality gates that quarantine bad data instead of passing it on.",
    outcome: "From fragmented sources to a semantic model people can trust.",
    stack: ["SQL", "Python", "ETL", "Power BI", "API integrations"],
    classification: "CONCEPT / INDEPENDENT PROTOTYPE",
    year: "2026",
    demo: "pipeline",
    relatedSolution: "data",
    context: "A company has data in its ERP, CRM, HR system and spreadsheets, and a growing number of reports built on top. Different reports quietly use different copies of the same data, refreshed at different times.",
    problem: [
      "Data is fragmented across ERP, CRM, HR and spreadsheets. Each analysis starts with an extract and a manual merge, and results can't be reproduced a month later.",
      "Quality problems surface only in the dashboard — after someone made a decision on them.",
    ],
    solution: [
      "A structured pipeline: extraction into a raw landing zone, transformation into conformed tables, a dimensional warehouse, a semantic model with governed measures and dashboards on top.",
      "Quality gates between layers validate schema, keys and business rules; failing records are quarantined with a reason and surfaced to data owners.",
    ],
    architecture: [
      { name: "Source systems", detail: "ERP (API), CRM (API), HRIS (file export), finance spreadsheets." },
      { name: "Ingestion", detail: "Incremental extraction with watermarks; raw payloads landed unchanged with load metadata." },
      { name: "Transformation", detail: "Typing, de-duplication, key conformance and business rules in SQL. Quality gate quarantines failures." },
      { name: "Data warehouse", detail: "Star schemas: facts at a declared grain, conformed dimensions, slowly changing history where needed." },
      { name: "Semantic model", detail: "Power BI model with relationships, governed DAX measures and row-level security." },
      { name: "Dashboards", detail: "Executive and operational reports built on one model — no private copies of the truth." },
    ],
    implementation: [
      {
        heading: "Quality gates in plain SQL",
        body: "Rules are explicit and testable. Records that fail are not dropped — they are written to a quarantine table with the reason, where data owners can see and fix them.",
        snippet: {
          title: "transform/customers.sql",
          lang: "sql",
          code: `-- Conform raw CRM + ERP customers into one table, quarantining failures.
WITH unioned AS (
    SELECT 'crm' AS source, external_id, TRIM(name) AS name, UPPER(country) AS country, vat_no, _loaded_at
    FROM raw.crm_accounts
    UNION ALL
    SELECT 'erp', customer_no, TRIM(name), UPPER(country_code), vat_registration_no, _loaded_at
    FROM raw.erp_customers
),
checked AS (
    SELECT *,
        CASE
            WHEN name IS NULL OR name = ''              THEN 'missing_name'
            WHEN country NOT IN (SELECT iso2 FROM ref.country) THEN 'unknown_country'
            WHEN vat_no IS NOT NULL AND LEFT(vat_no, 2) <> country THEN 'vat_country_mismatch'
        END AS dq_issue,
        ROW_NUMBER() OVER (PARTITION BY source, external_id ORDER BY _loaded_at DESC) AS rn
    FROM unioned
)
INSERT INTO quarantine.customers (source, external_id, dq_issue, _loaded_at)
SELECT source, external_id, dq_issue, _loaded_at FROM checked WHERE dq_issue IS NOT NULL AND rn = 1;`,
        },
      },
      {
        heading: "Incremental ingestion with a watermark",
        body: "Only changed records are pulled, and the watermark advances only after the batch is safely landed — so a failed run is simply re-run.",
        snippet: {
          title: "ingest/erp_customers.py",
          lang: "python",
          code: `def ingest_customers(client, store, state):
    since = state.get("erp_customers", "1970-01-01T00:00:00Z")
    url = "customers"
    params = {"$filter": f"lastModifiedDateTime gt {since}", "$orderby": "lastModifiedDateTime"}
    newest = since
    while url:
        page = client.get(url, params=params)
        rows = page["value"]
        store.land("raw.erp_customers", rows, source="bc-api")
        if rows:
            newest = rows[-1]["lastModifiedDateTime"]
        url, params = page.get("@odata.nextLink"), None
    state.set("erp_customers", newest)  # advance only after landing succeeded`,
        },
      },
    ],
    value: [
      "Analyses become reproducible: every number traces back through the layers to its source.",
      "Bad data is caught at the gate and routed to its owner instead of reaching a dashboard.",
      "One semantic model replaces many private extracts and spreadsheet merges.",
      "A reliable foundation for AI use cases that depend on clean, governed data.",
    ],
    measures: ["Pipeline success rate and run time", "Records quarantined by rule", "Data freshness at dashboard", "Number of reports on the governed model"],
  },
];

export const projectSlugs = projects.map((p) => p.slug);

const texts: Partial<Record<Lang, Record<string, ProjectText>>> = { sl, ru };

/** All projects in a language, in the order of the originals. */
export const getProjects = (lang: Lang): Project[] =>
  projects.map((p) => {
    const t = texts[lang]?.[p.slug];
    return t ? { ...p, ...t, implementation: p.implementation.map((im, i) => ({ ...im, heading: t.implementation[i][0], body: t.implementation[i][1] })) } : p;
  });

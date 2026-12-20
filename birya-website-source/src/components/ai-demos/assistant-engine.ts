/**
 * Deterministic stand-in for an LLM tool router. It maps a request to one of a
 * few approved tools and returns realistic Business Central API v2.0 shapes
 * from the fictional sample dataset. Used by the ERP assistant case study and
 * LAB 001. No model and no live ERP are involved.
 */
import { customers, items, salesOrders, eur, customerName, COMPANY } from "@/data/sample/erp";

export type Table = { columns: string[]; rows: Array<Array<string | number>> };

export type Plan = {
  intent: string;
  confidence: number;
  entities: Record<string, string>;
  tool: string;
  args: Record<string, string | number>;
  write: boolean;
  http: string;
  schema: object;
  raw: unknown;
  table?: Table;
  summary: string;
  latency: number;
};

const BASE = `/api/v2.0/companies(${COMPANY.id.slice(0, 8)}…)`;

export const TOOLS = [
  {
    name: "get_sales_orders",
    description: "Latest sales orders for one customer, newest first. Read-only.",
    inputSchema: { type: "object", properties: { customer_number: { type: "string" }, top: { type: "integer", default: 5 } }, required: ["customer_number"] },
  },
  {
    name: "get_overdue_customers",
    description: "Customers with overdue balances, largest first. Read-only.",
    inputSchema: { type: "object", properties: { min_amount: { type: "number", default: 0 } } },
  },
  {
    name: "get_item_availability",
    description: "Inventory, reserved and available quantity for one item. Read-only.",
    inputSchema: { type: "object", properties: { item_number: { type: "string" } }, required: ["item_number"] },
  },
  {
    name: "get_open_orders_summary",
    description: "Open and released sales order value grouped by customer. Read-only.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "draft_sales_quote",
    description: "Prepare a DRAFT sales quote. Write action — requires explicit human approval.",
    inputSchema: { type: "object", properties: { customer_number: { type: "string" } }, required: ["customer_number"] },
  },
] as const;

const schemaOf = (n: string) => TOOLS.find((t) => t.name === n)!;

function findCustomer(q: string) {
  const num = q.match(/\b([1-8]0000)\b/)?.[1];
  if (num) return customers.find((c) => c.number === num);
  const lower = q.toLowerCase();
  return customers.find((c) => lower.includes(c.displayName.toLowerCase().split(" ")[0]));
}

const fmtDate = (d: string) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });

export const SUGGESTED = [
  "Show me the latest sales orders for customer 10000.",
  "Which customers have overdue balances?",
  "What is the stock level for item 1200?",
  "Summarise open orders by customer.",
  "Create a sales quote for customer 20000.",
];

export function plan(q: string): Plan | null {
  const text = q.trim();
  const lower = text.toLowerCase();
  const latency = 110 + (text.length % 7) * 23;

  if (/(create|draft|make|prepare).*(quote|quotation)/.test(lower)) {
    const c = findCustomer(text) ?? customers[1];
    return {
      intent: "sales_quote.create",
      confidence: 0.91,
      entities: { customer: c.number },
      tool: "draft_sales_quote",
      args: { customer_number: c.number },
      write: true,
      http: `POST ${BASE}/salesQuotes`,
      schema: schemaOf("draft_sales_quote"),
      raw: { customerNumber: c.number, documentDate: "2026-12-18", status: "Draft" },
      summary: `I can prepare a draft sales quote for ${c.displayName} (${c.number}). This is a write action, so it needs your approval before anything is created.`,
      latency,
    };
  }

  if (/overdue|past due|outstanding|\bowe/.test(lower)) {
    const rows = customers.filter((c) => c.overdue > 0).sort((a, b) => b.overdue - a.overdue);
    const raw = {
      "@odata.context": `${BASE}/$metadata#customerFinancialDetails`,
      value: rows.map((c) => ({ number: c.number, balance: c.balance, overdueAmount: c.overdue })),
    };
    const total = rows.reduce((s, c) => s + c.overdue, 0);
    return {
      intent: "receivables.overdue",
      confidence: 0.9,
      entities: {},
      tool: "get_overdue_customers",
      args: { min_amount: 0 },
      write: false,
      http: `GET ${BASE}/customerFinancialDetails?$filter=overdueAmount gt 0&$orderby=overdueAmount desc`,
      schema: schemaOf("get_overdue_customers"),
      raw,
      table: { columns: ["No.", "Customer", "Balance", "Overdue"], rows: rows.map((c) => [c.number, c.displayName, eur(c.balance), eur(c.overdue)]) },
      summary: `${rows.length} customers have overdue balances totalling ${eur(total)}. The largest is ${rows[0].displayName} with ${eur(rows[0].overdue)} overdue.`,
      latency,
    };
  }

  if (/stock|inventory|available|availability|on hand/.test(lower)) {
    const num = lower.match(/\b(1[0-4]00)\b/)?.[1] ?? "1200";
    const it = items.find((i) => i.number === num)!;
    const available = it.inventory - it.reserved;
    return {
      intent: "inventory.lookup",
      confidence: 0.93,
      entities: { item: it.number },
      tool: "get_item_availability",
      args: { item_number: it.number },
      write: false,
      http: `GET ${BASE}/items?$filter=number eq '${it.number}'&$select=number,displayName,inventory,unitPrice`,
      schema: schemaOf("get_item_availability"),
      raw: { value: [{ number: it.number, displayName: it.displayName, inventory: it.inventory, unitPrice: it.unitPrice }] },
      table: { columns: ["Item", "Description", "Inventory", "Reserved", "Available"], rows: [[it.number, it.displayName, it.inventory, it.reserved, available]] },
      summary:
        available > 0
          ? `Item ${it.number} (${it.displayName}) has ${it.inventory} units in stock, ${it.reserved} reserved — ${available} available to promise.`
          : `Item ${it.number} (${it.displayName}) has no available stock at location ${it.location}.`,
      latency,
    };
  }

  if (/summar|by customer|top customers|pipeline|open orders/.test(lower)) {
    const open = salesOrders.filter((o) => o.status !== "Draft");
    const byCust = new Map<string, { n: number; v: number }>();
    open.forEach((o) => {
      const e = byCust.get(o.customerNumber) ?? { n: 0, v: 0 };
      byCust.set(o.customerNumber, { n: e.n + 1, v: e.v + o.totalAmountIncludingTax });
    });
    const rows = [...byCust.entries()].sort((a, b) => b[1].v - a[1].v);
    const total = rows.reduce((s, [, e]) => s + e.v, 0);
    return {
      intent: "sales.summary",
      confidence: 0.87,
      entities: {},
      tool: "get_open_orders_summary",
      args: {},
      write: false,
      http: `GET ${BASE}/salesOrders?$filter=status ne 'Draft'&$select=customerNumber,totalAmountIncludingTax`,
      schema: schemaOf("get_open_orders_summary"),
      raw: { value: open.map((o) => ({ number: o.number, customerNumber: o.customerNumber, totalAmountIncludingTax: o.totalAmountIncludingTax })) },
      table: { columns: ["Customer", "Orders", "Value incl. tax"], rows: rows.map(([no, e]) => [`${no} · ${customerName(no)}`, e.n, eur(e.v)]) },
      summary: `Open and released orders total ${eur(total)} across ${rows.length} customers. ${customerName(rows[0][0])} leads with ${eur(rows[0][1].v)}.`,
      latency,
    };
  }

  if (/order/.test(lower) || findCustomer(text)) {
    const c = findCustomer(text);
    if (!c) return null;
    const rows = salesOrders.filter((o) => o.customerNumber === c.number).sort((a, b) => b.orderDate.localeCompare(a.orderDate)).slice(0, 5);
    const raw = {
      "@odata.context": `${BASE}/$metadata#salesOrders`,
      value: rows.map((o) => ({
        number: o.number,
        orderDate: o.orderDate,
        status: o.status,
        totalAmountIncludingTax: o.totalAmountIncludingTax,
        currencyCode: "EUR",
      })),
    };
    const total = rows.reduce((s, o) => s + o.totalAmountIncludingTax, 0);
    return {
      intent: "sales_orders.lookup",
      confidence: 0.94,
      entities: { customer: c.number },
      tool: "get_sales_orders",
      args: { customer_number: c.number, top: 5 },
      write: false,
      http: `GET ${BASE}/salesOrders?$filter=customerNumber eq '${c.number}'&$orderby=orderDate desc&$top=5`,
      schema: schemaOf("get_sales_orders"),
      raw,
      table: { columns: ["Order", "Date", "Status", "Amount"], rows: rows.map((o) => [o.number, fmtDate(o.orderDate), o.status, eur(o.totalAmountIncludingTax)]) },
      summary: rows.length
        ? `${c.displayName} (${c.number}) has ${rows.length} recent sales orders. The latest, ${rows[0].number} from ${fmtDate(rows[0].orderDate)}, is ${rows[0].status} at ${eur(rows[0].totalAmountIncludingTax)}. Together: ${eur(total)}.`
        : `${c.displayName} has no sales orders in the sample data.`,
      latency,
    };
  }

  return null;
}

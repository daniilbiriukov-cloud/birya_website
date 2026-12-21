/**
 * Deterministic stand-in for an LLM tool router. It maps a request to one of a
 * few approved tools and returns realistic Business Central API v2.0 shapes
 * from the fictional sample dataset. Used by the ERP assistant case study.
 * No model and no live ERP are involved.
 */
import { customers, items, salesOrders, customerName, COMPANY } from "@/data/sample/erp";
import type { Lang, Localized } from "@/i18n/config";
import { euro, formatDate } from "@/lib/utils";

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

type Words = {
  suggested: string[];
  tools: Record<(typeof TOOLS)[number]["name"], { title: string; text: string }>;
  status: Record<(typeof salesOrders)[number]["status"], string>;
  columns: Record<"overdue" | "stock" | "summary" | "orders" | "quote", string[]>;
  quote: (name: string, no: string) => string;
  overdue: (n: number, total: string, top: string, amount: string) => string;
  inStock: (no: string, name: string, stock: number, reserved: number, free: number) => string;
  noStock: (no: string, name: string, place: string) => string;
  summary: (total: string, n: number, top: string, amount: string) => string;
  orders: (name: string, no: string, n: number, last: string, date: string, status: string, amount: string, total: string) => string;
  noOrders: (name: string) => string;
};

export const WORDS: Localized<Words> = {
  en: {
    suggested: ["Show me the latest sales orders for customer 10000.", "Which customers have overdue balances?", "What is the stock level for item 1200?", "Summarise open orders by customer.", "Create a sales quote for customer 20000."],
    tools: {
      get_sales_orders: { title: "Sales orders", text: "Latest sales orders for one customer, newest first. Read-only." },
      get_overdue_customers: { title: "Overdue customers", text: "Customers with overdue balances, largest first. Read-only." },
      get_item_availability: { title: "Item availability", text: "Inventory, reserved and available quantity for one item. Read-only." },
      get_open_orders_summary: { title: "Open orders summary", text: "Open and released order value grouped by customer. Read-only." },
      draft_sales_quote: { title: "Draft sales quote", text: "Prepares a DRAFT quote. Writes data, so it needs human approval." },
    },
    status: { Draft: "Draft", Open: "Open", Released: "Released" },
    columns: { overdue: ["No.", "Customer", "Balance", "Overdue"], stock: ["Item", "Description", "In stock", "Reserved", "Available"], summary: ["Customer", "Orders", "Value incl. tax"], orders: ["Order", "Date", "Status", "Amount"], quote: ["Quote", "Customer", "Status", "Lines"] },
    quote: (name, no) => `I can prepare a draft sales quote for ${name} (${no}). This writes data, so it needs your approval before anything is created.`,
    overdue: (n, total, top, amount) => `${n} customers have overdue balances totalling ${total}. The largest is ${top} with ${amount} overdue.`,
    inStock: (no, name, stock, reserved, free) => `Item ${no} (${name}) has ${stock} units in stock, ${reserved} reserved — ${free} available to promise.`,
    noStock: (no, name, place) => `Item ${no} (${name}) has no available stock at location ${place}.`,
    summary: (total, n, top, amount) => `Open and released orders total ${total} across ${n} customers. ${top} leads with ${amount}.`,
    orders: (name, no, n, last, date, status, amount, total) => `${name} (${no}) has ${n} recent sales orders. The latest, ${last} from ${date}, is ${status} at ${amount}. Together: ${total}.`,
    noOrders: (name) => `${name} has no sales orders in the sample data.`,
  },
  sl: {
    suggested: ["Pokaži zadnja naročila stranke 10000.", "Katere stranke imajo zapadle salde?", "Kakšna je zaloga artikla 1200?", "Povzemi odprta naročila po strankah.", "Pripravi ponudbo za stranko 20000."],
    tools: {
      get_sales_orders: { title: "Prodajna naročila", text: "Zadnja prodajna naročila ene stranke, najnovejša najprej. Samo branje." },
      get_overdue_customers: { title: "Zapadli saldi", text: "Stranke z zapadlimi saldi, največji najprej. Samo branje." },
      get_item_availability: { title: "Razpoložljivost artikla", text: "Zaloga, rezervirana in razpoložljiva količina artikla. Samo branje." },
      get_open_orders_summary: { title: "Povzetek odprtih naročil", text: "Vrednost odprtih in izdanih naročil po strankah. Samo branje." },
      draft_sales_quote: { title: "Osnutek ponudbe", text: "Pripravi OSNUTEK ponudbe. Zapisuje podatke, zato potrebuje odobritev človeka." },
    },
    status: { Draft: "Osnutek", Open: "Odprto", Released: "Izdano" },
    columns: { overdue: ["Št.", "Stranka", "Saldo", "Zapadlo"], stock: ["Artikel", "Opis", "Zaloga", "Rezervirano", "Na voljo"], summary: ["Stranka", "Naročila", "Vrednost z DDV"], orders: ["Naročilo", "Datum", "Status", "Znesek"], quote: ["Ponudba", "Stranka", "Status", "Vrstice"] },
    quote: (name, no) => `Pripravim lahko osnutek ponudbe za stranko ${name} (${no}). To zapisuje podatke, zato pred ustvarjanjem potrebujem vašo odobritev.`,
    overdue: (n, total, top, amount) => `Število strank z zapadlimi saldi: ${n}, skupaj ${total}. Največji znesek ima ${top}: ${amount}.`,
    inStock: (no, name, stock, reserved, free) => `Artikel ${no} (${name}): na zalogi ${stock}, rezervirano ${reserved}, na voljo ${free}.`,
    noStock: (no, name, place) => `Artikel ${no} (${name}) na lokaciji ${place} nima razpoložljive zaloge.`,
    summary: (total, n, top, amount) => `Odprta in izdana naročila znašajo ${total}, število strank: ${n}. Največ ima ${top}: ${amount}.`,
    orders: (name, no, n, last, date, status, amount, total) => `${name} (${no}), nedavna prodajna naročila: ${n}. Zadnje je ${last} z dne ${date}, status »${status}«, znesek ${amount}. Skupaj: ${total}.`,
    noOrders: (name) => `${name} v vzorčnih podatkih nima prodajnih naročil.`,
  },
  ru: {
    suggested: ["Покажи последние заказы клиента 10000.", "У каких клиентов просрочена оплата?", "Какой остаток у товара 1200?", "Сводка открытых заказов по клиентам.", "Подготовь предложение для клиента 20000."],
    tools: {
      get_sales_orders: { title: "Заказы клиента", text: "Последние заказы одного клиента, сначала новые. Только чтение." },
      get_overdue_customers: { title: "Просроченная оплата", text: "Клиенты с просроченной оплатой, сначала крупные суммы. Только чтение." },
      get_item_availability: { title: "Наличие товара", text: "Остаток, резерв и доступное количество товара. Только чтение." },
      get_open_orders_summary: { title: "Сводка открытых заказов", text: "Сумма открытых и выпущенных заказов по клиентам. Только чтение." },
      draft_sales_quote: { title: "Черновик предложения", text: "Готовит ЧЕРНОВИК предложения. Записывает данные, поэтому нужно согласие человека." },
    },
    status: { Draft: "Черновик", Open: "Открыт", Released: "Выпущен" },
    columns: { overdue: ["№", "Клиент", "Баланс", "Просрочено"], stock: ["Товар", "Название", "На складе", "В резерве", "Доступно"], summary: ["Клиент", "Заказы", "Сумма с НДС"], orders: ["Заказ", "Дата", "Статус", "Сумма"], quote: ["Предложение", "Клиент", "Статус", "Строки"] },
    quote: (name, no) => `Могу подготовить черновик предложения для ${name} (${no}). Это запись данных, поэтому сначала нужно ваше согласие.`,
    overdue: (n, total, top, amount) => `Клиентов с просроченной оплатой: ${n}, всего ${total}. Самая большая сумма у ${top}: ${amount}.`,
    inStock: (no, name, stock, reserved, free) => `Товар ${no} (${name}): на складе ${stock}, в резерве ${reserved}, доступно ${free}.`,
    noStock: (no, name, place) => `Товара ${no} (${name}) нет в наличии на складе ${place}.`,
    summary: (total, n, top, amount) => `Открытых и выпущенных заказов на ${total}, клиентов: ${n}. Больше всего у ${top}: ${amount}.`,
    orders: (name, no, n, last, date, status, amount, total) => `${name} (${no}), недавних заказов: ${n}. Последний, ${last} от ${date}, в статусе «${status}», сумма ${amount}. Всего: ${total}.`,
    noOrders: (name) => `У ${name} нет заказов в примере данных.`,
  },
};

/** What a request is about, in any of the site's languages. */
const ASKS = {
  quote: /(create|draft|make|prepare).*(quote|quotation)|ponudb|предложени/,
  overdue: /overdue|past due|outstanding|\bowe|zapadl|zamuj|neplačan|просроч|задолж|не оплат/,
  stock: /stock|inventory|available|availability|on hand|zalog|na voljo|razpoložljiv|остат|склад|налич|запас/,
  summary: /summar|by customer|top customers|pipeline|open orders|povzem|povzetek|po strankah|odprta naročila|сводк|по клиентам|открыт\S* заказ/,
  orders: /order|naročil|заказ/,
};

export function plan(q: string, lang: Lang): Plan | null {
  const w = WORDS[lang];
  const eur = (n: number) => euro(n, lang, 2);
  const text = q.trim();
  const lower = text.toLowerCase();
  const latency = 110 + (text.length % 7) * 23;

  if (ASKS.quote.test(lower)) {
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
      summary: w.quote(c.displayName, c.number),
      latency,
    };
  }

  if (ASKS.overdue.test(lower)) {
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
      table: { columns: w.columns.overdue, rows: rows.map((c) => [c.number, c.displayName, eur(c.balance), eur(c.overdue)]) },
      summary: w.overdue(rows.length, eur(total), rows[0].displayName, eur(rows[0].overdue)),
      latency,
    };
  }

  if (ASKS.stock.test(lower)) {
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
      table: { columns: w.columns.stock, rows: [[it.number, it.displayName, it.inventory, it.reserved, available]] },
      summary: available > 0 ? w.inStock(it.number, it.displayName, it.inventory, it.reserved, available) : w.noStock(it.number, it.displayName, it.location),
      latency,
    };
  }

  if (ASKS.summary.test(lower)) {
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
      table: { columns: w.columns.summary, rows: rows.map(([no, e]) => [`${no} · ${customerName(no)}`, e.n, eur(e.v)]) },
      summary: w.summary(eur(total), rows.length, customerName(rows[0][0]), eur(rows[0][1].v)),
      latency,
    };
  }

  if (ASKS.orders.test(lower) || findCustomer(text)) {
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
      table: { columns: w.columns.orders, rows: rows.map((o) => [o.number, formatDate(o.orderDate, lang), w.status[o.status], eur(o.totalAmountIncludingTax)]) },
      summary: rows.length
        ? w.orders(c.displayName, c.number, rows.length, rows[0].number, formatDate(rows[0].orderDate, lang), w.status[rows[0].status], eur(rows[0].totalAmountIncludingTax), eur(total))
        : w.noOrders(c.displayName),
      latency,
    };
  }

  return null;
}

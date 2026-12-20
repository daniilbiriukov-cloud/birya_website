"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles, Users, FileText, ShoppingCart, Terminal, Upload, Search } from "lucide-react";
import { COMPANY, customers, purchaseOrders, salesOrders, items, eur } from "@/data/sample/erp";
import { EXISTING_EXTERNAL_IDS, validateImportRecord, type ImportRecord } from "@/lib/importValidation";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { cn } from "@/lib/utils";

/* ── Entities exposed as simulated API v2.0 entity sets ── */
type Rec = Record<string, string | number>;
const HEADERS: Record<string, string> = {
  number: "No.",
  displayName: "Name",
  city: "City",
  country: "Country",
  balance: "Balance",
  overdueAmount: "Overdue",
  customerNumber: "Customer",
  orderDate: "Order date",
  status: "Status",
  totalAmountIncludingTax: "Amount incl. VAT",
  vendor: "Vendor",
  totalAmount: "Amount",
  inventory: "Inventory",
  reserved: "Reserved",
  unitPrice: "Unit price",
};
const NUMERIC = new Set(["balance", "overdueAmount", "totalAmountIncludingTax", "totalAmount", "inventory", "reserved", "unitPrice"]);

const ENTITIES: Record<string, { label: string; rows: Rec[]; columns: string[] }> = {
  customers: {
    label: "Customers",
    rows: customers.map((c) => ({ number: c.number, displayName: c.displayName, city: c.city, country: c.country, balance: c.balance, overdueAmount: c.overdue, creditLimit: c.creditLimit })),
    columns: ["number", "displayName", "city", "country", "balance", "overdueAmount"],
  },
  salesOrders: {
    label: "Sales Orders",
    rows: salesOrders.map((o) => ({ ...o })),
    columns: ["number", "customerNumber", "orderDate", "status", "totalAmountIncludingTax"],
  },
  purchaseOrders: {
    label: "Purchase Orders",
    rows: purchaseOrders.map((o) => ({ ...o })),
    columns: ["number", "vendor", "orderDate", "status", "totalAmount"],
  },
  items: {
    label: "Items",
    rows: items.map((i) => ({ ...i })),
    columns: ["number", "displayName", "inventory", "reserved", "unitPrice"],
  },
};

/** Minimal OData $filter evaluator: `field op value [and …]` with eq, ne, gt, ge, lt, le. */
function applyFilter(rows: Rec[], filter: string): { rows: Rec[]; error?: string } {
  const f = filter.trim();
  if (!f) return { rows };
  const clauses = f.split(/\s+and\s+/i);
  const preds: Array<(r: Rec) => boolean> = [];
  for (const c of clauses) {
    const m = c.match(/^(\w+)\s+(eq|ne|gt|ge|lt|le)\s+(?:'([^']*)'|(-?\d+(?:\.\d+)?))$/i);
    if (!m) return { rows: [], error: `Unsupported clause: ${c}` };
    const [, field, op, s, n] = m;
    const val: string | number = s !== undefined ? s : Number(n);
    preds.push((r) => {
      const v = r[field];
      if (v === undefined) return false;
      switch (op.toLowerCase()) {
        case "eq": return String(v).toLowerCase() === String(val).toLowerCase();
        case "ne": return String(v).toLowerCase() !== String(val).toLowerCase();
        case "gt": return Number(v) > Number(val);
        case "ge": return Number(v) >= Number(val);
        case "lt": return Number(v) < Number(val);
        default: return Number(v) <= Number(val);
      }
    });
  }
  return { rows: rows.filter((r) => preds.every((p) => p(r))) };
}

const COUNTRY: Record<string, string> = { slovenia: "SI", germany: "DE", netherlands: "NL", norway: "NO", italy: "IT", "united kingdom": "GB", uk: "GB", croatia: "HR" };

/** Natural language → entity + OData filter (rule-based, transparent). */
function translate(q: string): { entity: string; filter: string; explain: string } | null {
  const s = q.toLowerCase();
  const entity = /purchase|vendor|\bpo\b/.test(s) ? "purchaseOrders" : /\border/.test(s) ? "salesOrders" : /item|stock|inventory/.test(s) ? "items" : /customer|client|account/.test(s) ? "customers" : null;
  if (!entity) return null;
  const parts: string[] = [];
  const status = s.match(/\b(open|released|draft|pending)\b/)?.[1];
  if (status && entity !== "customers" && entity !== "items") parts.push(`status eq '${status === "pending" ? "Pending Approval" : status[0].toUpperCase() + status.slice(1)}'`);
  const amountField = entity === "salesOrders" ? "totalAmountIncludingTax" : entity === "purchaseOrders" ? "totalAmount" : entity === "items" ? "inventory" : "balance";
  const gt = s.match(/(?:over|above|more than|greater than|>)\s*€?\s*([\d,.]+)\s*(k)?/);
  const lt = s.match(/(?:under|below|less than|<)\s*€?\s*([\d,.]+)\s*(k)?/);
  const num = (m: RegExpMatchArray) => Number(m[1].replace(/,/g, "")) * (m[2] ? 1000 : 1);
  if (gt) parts.push(`${amountField} gt ${num(gt)}`);
  if (lt) parts.push(`${amountField} lt ${num(lt)}`);
  if (entity === "customers" && /overdue/.test(s)) parts.push("overdueAmount gt 0");
  const cust = s.match(/customer\s+(\d{5})/)?.[1];
  if (cust && entity === "salesOrders") parts.push(`customerNumber eq '${cust}'`);
  for (const [name, code] of Object.entries(COUNTRY)) if (s.includes(name) && entity === "customers") parts.push(`country eq '${code}'`);
  const city = customers.find((c) => s.includes(c.city.toLowerCase()))?.city;
  if (city && entity === "customers") parts.push(`city eq '${city}'`);
  if (entity === "items" && /out of stock|no stock/.test(s)) parts.push("inventory eq 0");
  return { entity, filter: parts.join(" and "), explain: `${ENTITIES[entity].label}${parts.length ? ` where ${parts.join(" and ")}` : " (no conditions recognised)"}` };
}

const fmt = (k: string, v: string | number) => (typeof v === "number" && /amount|balance|price|limit/i.test(k) ? eur(v) : String(v));

const NAV = [
  { id: "customers", label: "Customers", icon: Users },
  { id: "salesOrders", label: "Sales Orders", icon: ShoppingCart },
  { id: "purchaseOrders", label: "Purchase Orders", icon: FileText },
  { id: "api", label: "API Console", icon: Terminal },
  { id: "import", label: "Data Import", icon: Upload },
] as const;

const IMPORT_SAMPLE = JSON.stringify(
  [
    { externalId: "CUST-201", name: "Lent Engineering d.o.o.", vatRegistrationNo: "SI55102938", city: "Maribor" },
    { externalId: "CUST-202", name: "", vatRegistrationNo: "SI99887766", city: "Velenje" },
    { externalId: "CUST-042", name: "Old Mill Partners", vatRegistrationNo: "SI10293847", city: "Kamnik" },
    { externalId: "CUST-203", name: "Soča Robotics", vatRegistrationNo: "SI123", city: "Nova Gorica" },
  ],
  null,
  2,
);

export function ErpIntelligence() {
  const [view, setView] = useState<(typeof NAV)[number]["id"]>("customers");
  const [filter, setFilter] = useState("");
  const [ask, setAsk] = useState("");
  const [explain, setExplain] = useState<string | null>(null);
  const [selected, setSelected] = useState<Rec | null>(null);
  const [apiEntity, setApiEntity] = useState("salesOrders");
  const [apiFilter, setApiFilter] = useState("status eq 'Open' and totalAmountIncludingTax gt 10000");
  const [apiTop, setApiTop] = useState(5);
  const [importText, setImportText] = useState(IMPORT_SAMPLE);
  const [importRun, setImportRun] = useState<null | Array<{ rec: ImportRecord; errors: string[] }>>(null);

  const listEntity = view === "customers" || view === "salesOrders" || view === "purchaseOrders" ? view : null;
  const list = useMemo(() => (listEntity ? applyFilter(ENTITIES[listEntity].rows, filter) : { rows: [] }), [listEntity, filter]);
  const api = useMemo(() => {
    const r = applyFilter(ENTITIES[apiEntity].rows, apiFilter);
    return { ...r, rows: r.rows.slice(0, apiTop) };
  }, [apiEntity, apiFilter, apiTop]);

  const runAsk = (e: React.FormEvent) => {
    e.preventDefault();
    const t = translate(ask);
    if (!t) {
      setExplain("Couldn't map that to an entity. Try: “open orders over 10k”, “customers in Slovenia with overdue”, “purchase orders pending approval”.");
      return;
    }
    if (t.entity === "items") {
      setView("api");
      setApiEntity("items");
      setApiFilter(t.filter);
    } else {
      setView(t.entity as typeof view);
      setFilter(t.filter);
    }
    setSelected(null);
    setExplain(t.explain);
  };

  const runImport = () => {
    try {
      const arr = JSON.parse(importText);
      const recs: ImportRecord[] = Array.isArray(arr) ? arr : [arr];
      setImportRun(recs.map((rec) => ({ rec, errors: validateImportRecord(rec, EXISTING_EXTERNAL_IDS) })));
    } catch (err) {
      setImportRun([{ rec: {}, errors: [`Invalid JSON: ${(err as Error).message}`] }]);
    }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      {/* ERP-style top bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-sunken/70 px-5 py-3">
        <span className="flex items-center gap-3">
          <span className="flex size-7 items-center justify-center rounded-lg bg-fg text-[0.6875rem] font-semibold text-bg">BC</span>
          <span>
            <span className="block text-[0.875rem] font-semibold leading-tight">{COMPANY.name}</span>
            <span className="block text-[0.75rem] text-muted">Sandbox company · simulated</span>
          </span>
        </span>
        <SimulatedBadge>Simulated environment — fictional records</SimulatedBadge>
      </div>

      {/* Ask bar */}
      <form onSubmit={runAsk} className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
        <Sparkles size={15} className="text-accent" />
        <label htmlFor="erp-ask" className="sr-only">
          Ask the ERP
        </label>
        <input
          id="erp-ask"
          value={ask}
          onChange={(e) => setAsk(e.target.value)}
          placeholder="Ask: open orders over 10k · customers in Slovenia with overdue · purchase orders pending approval"
          className="min-w-[12rem] flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted/60"
        />
        <button type="submit" className="rounded-lg bg-fg px-3.5 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85">
          Translate & run
        </button>
        {explain && <p className="w-full text-[0.8125rem] text-muted">Translated to: <span className="font-mono text-[0.75rem] text-fg2">{explain}</span></p>}
      </form>

      <div className="grid grid-cols-1 md:grid-cols-[11rem_1fr]">
        <nav aria-label="ERP navigation" className="flex gap-1 overflow-x-auto border-b border-line p-2 md:flex-col md:border-b-0 md:border-r md:p-3">
          {NAV.map((n) => (
            <button
              key={n.id}
              type="button"
              aria-current={view === n.id}
              onClick={() => {
                setView(n.id);
                setSelected(null);
                if (n.id !== view) setFilter("");
              }}
              className={cn("flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[0.8125rem] transition-colors", view === n.id ? "bg-sunken font-medium text-fg" : "text-fg2 hover:text-fg")}
            >
              <n.icon size={15} className={view === n.id ? "text-fg" : "text-muted"} />
              {n.label}
            </button>
          ))}
        </nav>

        <div className="min-w-0 p-4 md:p-5">
          <AnimatePresence mode="wait">
            <motion.div key={view} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {listEntity && (
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_17rem]">
                  <div className="min-w-0">
                    <div className="mb-3 flex items-center gap-2 rounded border border-line px-3 focus-within:border-accent/50">
                      <Search size={13} className="text-muted" />
                      <label htmlFor="erp-filter" className="sr-only">
                        OData filter
                      </label>
                      <input
                        id="erp-filter"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        placeholder="$filter e.g. country eq 'SI'"
                        className="h-9 flex-1 bg-transparent font-mono text-[0.75rem] outline-none placeholder:text-muted/50"
                      />
                      <span className="text-[0.75rem] text-muted">{list.rows.length} records</span>
                    </div>
                    {list.error && <p className="mb-2 font-mono text-[0.6875rem] text-negative">⚠ {list.error}</p>}
                    <div className="thin-scroll overflow-x-auto rounded border border-line" data-lenis-prevent>
                      <table className="w-full text-left text-[0.8125rem]">
                        <thead>
                          <tr className="border-b border-line bg-tint/30">
                            {ENTITIES[listEntity].columns.map((c) => (
                              <th key={c} title={`API field: ${c}`} className={cn("whitespace-nowrap px-3 py-2.5 text-[0.75rem] font-medium text-muted", NUMERIC.has(c) && "text-right")}>
                                {HEADERS[c] ?? c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {list.rows.map((r) => (
                            <tr
                              key={String(r.number)}
                              onClick={() => setSelected(r)}
                              className={cn("cursor-pointer border-b border-line/60 transition-colors last:border-0 hover:bg-tint/30", selected?.number === r.number && "bg-tint/50")}
                            >
                              {ENTITIES[listEntity].columns.map((c, j) => (
                                <td key={c} className={cn("whitespace-nowrap px-3 py-2.5", j === 0 ? "font-medium text-[var(--viz-1)] underline decoration-line-strong underline-offset-4" : "text-fg2", NUMERIC.has(c) && "text-right tabular-nums")}>
                                  {fmt(c, r[c])}
                                </td>
                              ))}
                            </tr>
                          ))}
                          {!list.rows.length && (
                            <tr>
                              <td colSpan={9} className="px-3 py-6 text-center font-mono text-[0.75rem] text-muted">
                                No records match.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <div className="rounded border border-line p-3">
                    <p className="mb-2 text-[0.875rem] font-semibold">API representation</p>
                    <JsonView value={selected ?? "// select a row"} className="max-h-72 !text-[0.6875rem]" />
                  </div>
                </div>
              )}

              {view === "api" && (
                <div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-[10rem_1fr_5rem]">
                    <label className="block">
                      <span className="mb-1.5 block text-[0.75rem] font-medium text-muted">Entity set</span>
                      <select value={apiEntity} onChange={(e) => setApiEntity(e.target.value)} className="h-9 w-full rounded-lg border border-line bg-bg px-2 font-mono text-[0.75rem] outline-none focus:border-fg/40">
                        {Object.keys(ENTITIES).map((k) => (
                          <option key={k}>{k}</option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.75rem] font-medium text-muted">$filter</span>
                      <input value={apiFilter} onChange={(e) => setApiFilter(e.target.value)} className="h-9 w-full rounded-lg border border-line bg-bg px-2 font-mono text-[0.75rem] outline-none focus:border-fg/40" />
                    </label>
                    <label className="block">
                      <span className="mb-1.5 block text-[0.75rem] font-medium text-muted">$top</span>
                      <input type="number" min={1} max={50} value={apiTop} onChange={(e) => setApiTop(Math.max(1, Math.min(50, Number(e.target.value) || 1)))} className="h-9 w-full rounded-lg border border-line bg-bg px-2 font-mono text-[0.75rem] outline-none focus:border-fg/40" />
                    </label>
                  </div>
                  <p className="mt-4 break-all rounded-lg border border-line bg-bg p-3 font-mono text-[0.75rem] text-fg">
                    GET /api/v2.0/companies({COMPANY.id.slice(0, 8)}…)/{apiEntity}?{apiFilter ? `$filter=${apiFilter}&` : ""}$top={apiTop}
                  </p>
                  {api.error && <p className="mt-2 font-mono text-[0.6875rem] text-negative">400 Bad Request · {api.error}</p>}
                  <JsonView
                    value={{ "@odata.context": `…/$metadata#${apiEntity}`, value: api.rows }}
                    className="mt-3 h-72 rounded-lg border border-line bg-bg p-3"
                    label="Simulated API response"
                  />
                </div>
              )}

              {view === "import" && (
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[0.875rem] font-semibold">Batch payload (JSON array)</p>
                    <textarea
                      value={importText}
                      onChange={(e) => setImportText(e.target.value)}
                      spellCheck={false}
                      aria-label="Import payload"
                      className="thin-scroll h-72 w-full resize-none rounded-lg border border-line bg-bg p-3 font-mono text-[0.75rem] leading-relaxed text-fg outline-none focus:border-fg/40"
                      data-lenis-prevent
                    />
                    <button type="button" onClick={runImport} className="mt-3 rounded-lg bg-fg px-4 py-1.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85">
                      Validate batch
                    </button>
                  </div>
                  <div>
                    <p className="mb-2 text-[0.875rem] font-semibold">Staging result</p>
                    <div className="space-y-2">
                      {!importRun && <p className="font-mono text-[0.75rem] text-muted">Same rules as the AL import codeunit in case study 01.</p>}
                      {importRun?.map((r, i) => (
                        <div key={i} className={cn("rounded border p-2.5 text-[0.8125rem]", r.errors.length ? "border-caution/40 bg-caution/5" : "border-accent/40 bg-accent/5")}>
                          <p className="flex justify-between font-mono text-[0.6875rem]">
                            <span>{r.rec.externalId ?? `record ${i + 1}`}</span>
                            <span className={r.errors.length ? "text-caution" : "text-accent"}>{r.errors.length ? "ERROR" : "READY"}</span>
                          </p>
                          {r.errors.map((e) => (
                            <p key={e} className="mt-1 text-fg/75">
                              ⚠ {e}
                            </p>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, Zap } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type NodeId = "crm" | "erp" | "hris" | "fin" | "ext" | "mon" | "hub";
const KIND: Record<NodeId, string> = {
  hub: "Routes every event",
  crm: "Customers & deals",
  erp: "Orders & finance",
  hris: "People & roles",
  fin: "Payments & reports",
  ext: "Rates, tax, partners",
  mon: "Health & alerts",
};

const N: Record<NodeId, { label: string; x: number; y: number; role: string; publishes: string[]; consumes: string[]; auth: string; req: object; res: object }> = {
  hub: {
    label: "Integration layer",
    x: 320,
    y: 220,
    role: "Authenticates callers, validates against canonical schemas, maps, routes to subscribers, retries with exponential backoff and dead-letters what can't be delivered.",
    publishes: ["delivery.status.v1"],
    consumes: ["*.v1 (all canonical events)"],
    auth: "OAuth 2.0 client credentials per system · HMAC-signed webhooks",
    req: { method: "POST", path: "/events", headers: { "ce-type": "com.birya.customer.won.v1", "ce-id": "evt_01JF8Q4K2W" } },
    res: { status: 202, body: { accepted: true, correlationId: "c-5f2a", routes: ["erp", "finance"] } },
  },
  crm: {
    label: "CRM",
    x: 120,
    y: 90,
    role: "System of engagement. Publishes won deals and account changes; consumes credit status from the ERP.",
    publishes: ["customer.won.v1", "account.updated.v1"],
    consumes: ["customer.credit_status.v1"],
    auth: "Outbound webhook signed with HMAC-SHA256",
    req: { type: "customer.won.v1", data: { externalId: "CRM-ACC-48211", name: "Example Enterprise", vatRegistrationNo: "SI12345678", country: "SI" } },
    res: { status: 202 },
  },
  erp: {
    label: "ERP",
    x: 520,
    y: 90,
    role: "System of record for customers, items and orders (Business Central). Receives new customers and employees-as-resources.",
    publishes: ["customer.credit_status.v1", "order.released.v1"],
    consumes: ["customer.won.v1", "employee.hired.v1", "rates.updated.v1"],
    auth: "Entra ID app registration · API.ReadWrite.All scoped to one company",
    req: { method: "POST", path: "/api/v2.0/companies({id})/customers", body: { displayName: "Example Enterprise", taxRegistrationNumber: "SI12345678", currencyCode: "EUR" } },
    res: { status: 201, body: { id: "e1b0…", number: "C00010", displayName: "Example Enterprise", blocked: " " } },
  },
  hris: {
    label: "HRIS",
    x: 70,
    y: 250,
    role: "System of record for people. Publishes joiners, movers and leavers.",
    publishes: ["employee.hired.v1", "employee.changed.v1", "employee.left.v1"],
    consumes: [],
    auth: "Scheduled pull via OAuth 2.0 + change webhooks",
    req: { type: "employee.hired.v1", data: { employeeId: "E-20931", costCentre: "OPS-SI-04", startDate: "2027-01-04" } },
    res: { status: 202 },
  },
  fin: {
    label: "Finance",
    x: 570,
    y: 250,
    role: "Consumes cost-centre assignments, new customers and exchange rates; confirms postings.",
    publishes: ["posting.confirmed.v1"],
    consumes: ["customer.won.v1", "employee.hired.v1", "rates.updated.v1"],
    auth: "mTLS + OAuth 2.0",
    req: { method: "PUT", path: "/v1/cost-centres/OPS-SI-04/members/E-20931" },
    res: { status: 200, body: { ok: true } },
  },
  ext: {
    label: "External APIs",
    x: 170,
    y: 380,
    role: "Exchange rates, VAT validation, address services — pulled on schedule, cached and versioned.",
    publishes: ["rates.updated.v1"],
    consumes: [],
    auth: "API keys held in the integration layer's vault",
    req: { method: "GET", path: "/rates/latest?base=EUR&symbols=USD,GBP,NOK" },
    res: { status: 200, body: { base: "EUR", date: "2026-12-18", rates: { USD: 1.0712, GBP: 0.8431, NOK: 11.6205 }, note: "illustrative sample values" } },
  },
  mon: {
    label: "Monitoring",
    x: 470,
    y: 380,
    role: "Every message carries a correlation ID. Tracks delivery, latency and dead-letter growth; alerts and enables replay.",
    publishes: ["alert.raised.v1"],
    consumes: ["delivery.status.v1"],
    auth: "Read-only access to delivery logs",
    req: { query: "deliveries?correlationId=c-5f2a" },
    res: { correlationId: "c-5f2a", deliveries: [{ to: "erp", status: "delivered", attempts: 1 }, { to: "finance", status: "delivered", attempts: 1 }] },
  },
};

const EDGES: Array<[NodeId, NodeId]> = [
  ["crm", "hub"],
  ["erp", "hub"],
  ["hris", "hub"],
  ["fin", "hub"],
  ["ext", "hub"],
  ["mon", "hub"],
];

const SCENARIOS = {
  won: { label: "Customer won in CRM", source: "crm" as NodeId, event: "customer.won.v1", targets: ["erp", "fin"] as NodeId[] },
  hired: { label: "New hire in HRIS", source: "hris" as NodeId, event: "employee.hired.v1", targets: ["erp", "fin"] as NodeId[] },
  rates: { label: "Exchange rates update", source: "ext" as NodeId, event: "rates.updated.v1", targets: ["erp", "fin"] as NodeId[] },
};

type Packet = { id: number; from: NodeId; to: NodeId; tone: "ok" | "fail" };
type LogLine = { t: string; text: string; tone?: "ok" | "warn" | "fail" };

export function Ecosystem({ variant = "case" }: { variant?: "case" | "lab" }) {
  const [sel, setSel] = useState<NodeId>("hub");
  const [hover, setHover] = useState<NodeId | null>(null);
  const [packets, setPackets] = useState<Packet[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);
  const [failErp, setFailErp] = useState(false);
  const [running, setRunning] = useState(false);
  const [lit, setLit] = useState<Set<NodeId>>(new Set());
  const pid = useRef(0);

  const focus = hover ?? sel;
  const edgeOn = (a: NodeId, b: NodeId) => focus === "hub" || a === focus || b === focus || lit.has(a);

  const run = async (key: keyof typeof SCENARIOS) => {
    if (running) return;
    const sc = SCENARIOS[key];
    const fast = prefersReducedMotion();
    const wait = (ms: number) => sleep(fast ? 60 : ms);
    setRunning(true);
    setLog([]);
    const t0 = Date.now();
    const stamp = () => `+${String(Date.now() - t0).padStart(4, "0")}ms`;
    const add = (text: string, tone?: LogLine["tone"]) => setLog((l) => [...l, { t: stamp(), text, tone }]);
    const send = async (from: NodeId, to: NodeId, tone: Packet["tone"] = "ok") => {
      const id = pid.current++;
      setPackets((p) => [...p, { id, from, to, tone }]);
      setLit((s) => new Set([...s, from, to]));
      await wait(900);
      setPackets((p) => p.filter((x) => x.id !== id));
    };

    add(`${N[sc.source].label} emits ${sc.event}`);
    await send(sc.source, "hub");
    add("signature verified · schema valid · idempotency key stored", "ok");
    await wait(350);
    add(`routing to ${sc.targets.map((t) => N[t].label).join(", ")}`);
    for (const target of sc.targets) {
      if (target === "erp" && failErp) {
        for (let attempt = 1; attempt <= 3; attempt++) {
          await send("hub", target, "fail");
          add(`ERP → 503 Service Unavailable · retry ${attempt}/3 · backoff ${2 ** attempt}s`, "warn");
        }
        add("ERP delivery moved to dead-letter queue · replayable", "fail");
        await send("hub", "mon", "fail");
        add("Monitoring: ALERT raised · dead-letter depth 1", "fail");
        continue;
      }
      await send("hub", target);
      add(`${N[target].label} → ${target === "erp" ? "201 Created" : "200 OK"}`, "ok");
    }
    await send("hub", "mon");
    add(`Monitoring: correlation c-5f2a closed · ${failErp ? "1 delivered, 1 dead-lettered" : `${sc.targets.length}/${sc.targets.length} delivered`}`, failErp ? "warn" : "ok");
    setLit(new Set());
    setRunning(false);
  };

  const node = N[sel];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{variant === "lab" ? "API Architecture Visualizer" : "Integration map"}</p>
          <p className="text-[0.8125rem] text-muted">Six business systems connected through one integration layer</p>
        </div>
        <SimulatedBadge>Simulated events · illustrative architecture</SimulatedBadge>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-sunken/40 px-5 py-3">
        <span className="mr-1 text-[0.8125rem] font-medium text-fg2">Send a test event:</span>
        {(Object.keys(SCENARIOS) as Array<keyof typeof SCENARIOS>).map((k) => (
          <button
            key={k}
            type="button"
            disabled={running}
            onClick={() => run(k)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-line-strong hover:text-fg disabled:opacity-40"
          >
            <Play size={11} /> {SCENARIOS[k].label}
          </button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-[0.8125rem] text-fg2">
          <input type="checkbox" checked={failErp} onChange={(e) => setFailErp(e.target.checked)} className="accent-[var(--negative)]" disabled={running} />
          <Zap size={13} className={failErp ? "text-negative" : "text-muted"} /> Simulate an ERP outage
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="relative border-b border-line p-3 lg:border-b-0 lg:border-r">
          <svg viewBox="0 0 640 440" className="relative h-auto w-full" role="group" aria-label="Integration architecture map">
            {EDGES.map(([a, b]) => {
              const on = edgeOn(a, b);
              return (
                <g key={a}>
                  <line x1={N[a].x} y1={N[a].y} x2={N[b].x} y2={N[b].y} stroke={on ? "var(--viz-1)" : "var(--line-strong)"} strokeOpacity={on ? 0.55 : 1} strokeWidth="1.25" strokeDasharray={a === "mon" ? "2 4" : undefined} style={{ transition: "stroke .4s" }} />
                  {on && a !== "mon" && <line x1={N[a].x} y1={N[a].y} x2={N[b].x} y2={N[b].y} stroke="var(--viz-1)" strokeOpacity="0.7" strokeWidth="1.25" className="flow-dash" />}
                </g>
              );
            })}
            <AnimatePresence>
              {packets.map((p) => (
                <motion.circle
                  key={p.id}
                  r={5}
                  fill={p.tone === "fail" ? "var(--negative)" : "var(--viz-1)"}
                  initial={{ cx: N[p.from].x, cy: N[p.from].y, opacity: 0 }}
                  animate={{ cx: N[p.to].x, cy: N[p.to].y, opacity: 1 }}
                  exit={{ opacity: 0, scale: 2.4 }}
                  transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1] }}
                  stroke="var(--bg-elevated)"
                  strokeWidth={2}
                />
              ))}
            </AnimatePresence>
            {(Object.keys(N) as NodeId[]).map((id) => {
              const n = N[id];
              const on = sel === id;
              const hub = id === "hub";
              return (
                <g
                  key={id}
                  transform={`translate(${n.x} ${n.y})`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={`${n.label}: inspect`}
                  className="cursor-pointer outline-none"
                  onClick={() => setSel(id)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), setSel(id))}
                  onMouseEnter={() => setHover(id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(id)}
                  onBlur={() => setHover(null)}
                >
                  {hub ? (
                    <>
                      <rect x="-74" y="-32" width="148" height="64" rx="16" fill="var(--fg)" style={{ transition: "opacity .3s" }} opacity={on ? 1 : 0.92} />
                      <text textAnchor="middle" y="-1" fill="var(--bg)" style={{ fontFamily: "var(--font-sans)", fontSize: 14, fontWeight: 600 }}>
                        Integration layer
                      </text>
                      <text textAnchor="middle" y="16" fill="var(--bg)" opacity="0.65" style={{ fontFamily: "var(--font-sans)", fontSize: 10.5 }}>
                        {KIND.hub}
                      </text>
                    </>
                  ) : (
                    <>
                      <rect
                        x="-64"
                        y="-27"
                        width="128"
                        height="54"
                        rx="12"
                        fill="var(--bg-elevated)"
                        stroke={on ? "var(--fg)" : lit.has(id) ? "var(--viz-1)" : "var(--line-strong)"}
                        strokeWidth={on ? 1.5 : 1}
                        style={{ transition: "stroke .3s", filter: "drop-shadow(0 1px 2px rgb(0 0 0 / 0.06))" }}
                      />
                      <text textAnchor="middle" y="-2" fill="var(--fg)" style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 600 }}>
                        {n.label}
                      </text>
                      <text textAnchor="middle" y="14" fill="var(--muted)" style={{ fontFamily: "var(--font-sans)", fontSize: 10 }}>
                        {KIND[id]}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="relative mt-1 text-center text-[0.8125rem] text-muted">Select a system to see what it sends and receives · hover to trace its routes</p>
        </div>

        <div className="flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div key={sel} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="border-b border-line p-5">
              <p className="text-[1.25rem] font-semibold tracking-[-0.015em]">{node.label}</p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg2">{node.role}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-[0.8125rem]">
                <div>
                  <p className="mb-1.5 font-medium text-muted">Sends</p>
                  {node.publishes.length ? node.publishes.map((p) => <p key={p} className="font-mono text-[0.75rem] text-fg">{p}</p>) : <p className="text-subtle">—</p>}
                </div>
                <div>
                  <p className="mb-1.5 font-medium text-muted">Receives</p>
                  {node.consumes.length ? node.consumes.map((p) => <p key={p} className="font-mono text-[0.75rem] text-fg2">{p}</p>) : <p className="text-subtle">—</p>}
                </div>
              </div>
              <p className="mt-3 text-[0.8125rem] text-muted">
                <span className="font-medium">Security:</span> <span className="text-fg2">{node.auth}</span>
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[0.8125rem] font-medium text-muted">Example request</p>
                  <JsonView value={node.req} className="h-32 rounded-xl border border-line bg-sunken/50 p-2.5 !text-[0.6875rem]" />
                </div>
                <div>
                  <p className="mb-1.5 text-[0.8125rem] font-medium text-muted">Example response</p>
                  <JsonView value={node.res} className="h-32 rounded-xl border border-line bg-sunken/50 p-2.5 !text-[0.6875rem]" />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="flex-1 p-5">
            <p className="mb-2 text-[0.875rem] font-semibold">Delivery log</p>
            <div className="thin-scroll h-36 space-y-1 overflow-y-auto font-mono text-[0.6875rem]" data-lenis-prevent role="log" aria-live="polite">
              {!log.length && <p className="font-sans text-[0.8125rem] text-muted">Send a test event to follow it from system to system.</p>}
              {log.map((l, i) => (
                <p key={i} className="flex gap-2">
                  <span className="shrink-0 text-muted/60">{l.t}</span>
                  <span className={cn(l.tone === "ok" && "text-positive", l.tone === "warn" && "text-caution", l.tone === "fail" && "text-negative", !l.tone && "text-fg2")}>{l.text}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

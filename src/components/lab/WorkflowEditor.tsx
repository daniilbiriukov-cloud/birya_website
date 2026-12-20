"use client";

import { useRef, useState } from "react";
import { Bot, Filter, FileInput, GitBranch, Play, Plus, Trash2, UserCheck, Zap, Flag, X } from "lucide-react";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type NodeType = "trigger" | "input" | "ai" | "condition" | "approval" | "action";
type WNode = { id: string; type: NodeType; label: string; x: number; y: number };
type WEdge = { from: string; to: string; branch?: "yes" | "no" };

const TYPES: Record<NodeType, { name: string; icon: typeof Zap; color: string }> = {
  trigger: { name: "Trigger", icon: Zap, color: "var(--viz-1)" },
  input: { name: "Data input", icon: FileInput, color: "var(--fg-2)" },
  ai: { name: "AI step", icon: Bot, color: "var(--viz-4)" },
  condition: { name: "Decision", icon: GitBranch, color: "var(--viz-2)" },
  approval: { name: "Person approves", icon: UserCheck, color: "var(--viz-5)" },
  action: { name: "Final action", icon: Flag, color: "var(--viz-3)" },
};
const DEFAULT_LABEL: Record<NodeType, string> = {
  trigger: "Email received",
  input: "Read attachment",
  ai: "Extract fields (LLM)",
  condition: "Confidence ≥ 0.92?",
  approval: "Human review",
  action: "Post to ERP",
};

const W = 172;
const H = 62;
const CANVAS_W = 980;
const CANVAS_H = 430;

const INITIAL_NODES: WNode[] = [
  { id: "n1", type: "trigger", label: "Invoice email received", x: 20, y: 40 },
  { id: "n2", type: "input", label: "Read PDF attachment", x: 210, y: 40 },
  { id: "n3", type: "ai", label: "Extract fields (LLM)", x: 400, y: 40 },
  { id: "n4", type: "condition", label: "Confidence ≥ 0.92?", x: 400, y: 190 },
  { id: "n5", type: "approval", label: "Human review", x: 600, y: 300 },
  { id: "n6", type: "action", label: "Post to ERP", x: 790, y: 190 },
];
const INITIAL_EDGES: WEdge[] = [
  { from: "n1", to: "n2" },
  { from: "n2", to: "n3" },
  { from: "n3", to: "n4" },
  { from: "n4", to: "n6", branch: "yes" },
  { from: "n4", to: "n5", branch: "no" },
  { from: "n5", to: "n6" },
];

const outPort = (n: WNode, branch?: "yes" | "no") => ({ x: n.x + W, y: n.y + (branch === "yes" ? H * 0.3 : branch === "no" ? H * 0.72 : H / 2) });
const inPort = (n: WNode) => ({ x: n.x, y: n.y + H / 2 });

export function WorkflowEditor() {
  const [nodes, setNodes] = useState<WNode[]>(INITIAL_NODES);
  const [edges, setEdges] = useState<WEdge[]>(INITIAL_EDGES);
  const [connecting, setConnecting] = useState<{ from: string; branch?: "yes" | "no" } | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [log, setLog] = useState<Array<{ text: string; tone?: "ok" | "warn" | "err" }>>([]);
  const [condYes, setCondYes] = useState(false);
  const [approve, setApprove] = useState(true);
  const [running, setRunning] = useState(false);
  const [form, setForm] = useState<{ from: string; to: string; branch: "yes" | "no" }>({ from: "n1", to: "n2", branch: "yes" });
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const counter = useRef(7);

  const byId = (id: string) => nodes.find((n) => n.id === id)!;

  const addNode = (type: NodeType) => {
    const id = `n${counter.current++}`;
    const k = nodes.length;
    setNodes((ns) => [...ns, { id, type, label: DEFAULT_LABEL[type], x: 30 + ((k * 190) % (CANVAS_W - W - 40)), y: 330 - (k % 2) * 30 }]);
  };

  const removeNode = (id: string) => {
    setNodes((ns) => ns.filter((n) => n.id !== id));
    setEdges((es) => es.filter((e) => e.from !== id && e.to !== id));
  };

  const connect = (from: string, to: string, branch?: "yes" | "no") => {
    if (from === to) return;
    const src = byId(from);
    const b = src.type === "condition" ? branch ?? "yes" : undefined;
    setEdges((es) => [...es.filter((e) => !(e.from === from && (src.type !== "condition" || e.branch === b))), { from, to, branch: b }]);
  };

  const onPointerDown = (e: React.PointerEvent, n: WNode) => {
    if ((e.target as HTMLElement).closest("[data-port],[data-nodrag]")) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    drag.current = { id: n.id, dx: e.clientX - rect.left - n.x, dy: e.clientY - rect.top - n.y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const rect = canvasRef.current!.getBoundingClientRect();
    const x = Math.max(0, Math.min(CANVAS_W - W, e.clientX - rect.left - drag.current.dx));
    const y = Math.max(0, Math.min(CANVAS_H - H, e.clientY - rect.top - drag.current.dy));
    const id = drag.current.id;
    setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, x, y } : n)));
  };
  const onPointerUp = () => (drag.current = null);

  /** Structural validation before simulating. */
  const validate = () => {
    const issues: string[] = [];
    const triggers = nodes.filter((n) => n.type === "trigger");
    if (triggers.length !== 1) issues.push(`Expected exactly one trigger, found ${triggers.length}.`);
    const start = triggers[0];
    const reach = new Set<string>();
    if (start) {
      const stack = [start.id];
      while (stack.length) {
        const id = stack.pop()!;
        if (reach.has(id)) continue;
        reach.add(id);
        edges.filter((e) => e.from === id).forEach((e) => stack.push(e.to));
      }
    }
    nodes.filter((n) => !reach.has(n.id)).forEach((n) => issues.push(`“${n.label}” is unreachable from the trigger.`));
    nodes
      .filter((n) => reach.has(n.id) && n.type !== "action" && !edges.some((e) => e.from === n.id))
      .forEach((n) => issues.push(`“${n.label}” is a dead end (no outgoing connection).`));
    nodes
      .filter((n) => n.type === "condition" && reach.has(n.id))
      .forEach((n) => {
        if (!edges.some((e) => e.from === n.id && e.branch === "yes") || !edges.some((e) => e.from === n.id && e.branch === "no")) issues.push(`Condition “${n.label}” needs both YES and NO branches.`);
      });
    if (!nodes.some((n) => n.type === "action" && reach.has(n.id))) issues.push("No final action is reachable.");
    // cycle detection
    const color = new Map<string, number>();
    let cycle = false;
    const dfs = (id: string) => {
      color.set(id, 1);
      for (const e of edges.filter((x) => x.from === id)) {
        const c = color.get(e.to) ?? 0;
        if (c === 1) cycle = true;
        else if (c === 0) dfs(e.to);
      }
      color.set(id, 2);
    };
    if (start) dfs(start.id);
    if (cycle) issues.push("The flow contains a cycle.");
    return { issues, start };
  };

  const run = async () => {
    const { issues, start } = validate();
    setVisited(new Set());
    if (issues.length || !start) {
      setLog([{ text: "Validation failed — fix the flow before running:", tone: "err" }, ...issues.map((t) => ({ text: t, tone: "warn" as const }))]);
      return;
    }
    const fast = prefersReducedMotion();
    setRunning(true);
    setLog([{ text: "Validation passed · starting simulated execution", tone: "ok" }]);
    let cur: WNode | undefined = start;
    const seen = new Set<string>();
    let guard = 0;
    while (cur && guard++ < 30) {
      setActive(cur.id);
      seen.add(cur.id);
      setVisited(new Set(seen));
      const node: WNode = cur;
      let msg = `${TYPES[node.type].name}: ${node.label}`;
      let next: WEdge | undefined;
      if (node.type === "condition") {
        next = edges.find((e) => e.from === node.id && e.branch === (condYes ? "yes" : "no"));
        msg += ` → ${condYes ? "YES" : "NO"}`;
      } else if (node.type === "approval") {
        msg += approve ? " → approved by reviewer" : " → rejected by reviewer";
        if (!approve) {
          setLog((l) => [...l, { text: msg, tone: "warn" }, { text: "Execution stopped · item returned to sender with reason", tone: "warn" }]);
          break;
        }
        next = edges.find((e) => e.from === node.id);
      } else next = edges.find((e) => e.from === node.id);
      setLog((l) => [...l, { text: msg, tone: node.type === "action" ? "ok" : undefined }]);
      await sleep(fast ? 0 : 700);
      if (node.type === "action") {
        setLog((l) => [...l, { text: "Completed · audit trail written", tone: "ok" }]);
        break;
      }
      cur = next ? byId(next.to) : undefined;
    }
    setActive(null);
    setRunning(false);
  };

  const curve = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const dx = Math.max(40, Math.abs(b.x - a.x) / 2);
    return `M${a.x} ${a.y} C ${a.x + dx} ${a.y}, ${b.x - dx} ${b.y}, ${b.x} ${b.y}`;
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">Workflow Simulator</p>
          <p className="text-[0.8125rem] text-muted">Invoice approval · drag blocks, connect them, run the flow</p>
        </div>
        <SimulatedBadge>Simulated execution — nothing is sent anywhere</SimulatedBadge>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-sunken/40 px-5 py-3">
        <span className="mr-1 text-[0.8125rem] font-medium text-fg2">Add a step:</span>
        {(Object.keys(TYPES) as NodeType[]).map((t) => {
          const I = TYPES[t].icon;
          return (
            <button key={t} type="button" onClick={() => addNode(t)} className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-line-strong hover:text-fg">
              <Plus size={11} />
              <I size={12} style={{ color: TYPES[t].color }} />
              {TYPES[t].name}
            </button>
          );
        })}
      </div>

      <div className="thin-scroll overflow-x-auto" data-lenis-prevent>
        <div
          ref={canvasRef}
          className="relative select-none bg-[radial-gradient(circle,var(--line)_1px,transparent_1.2px)] [background-size:24px_24px]"
          style={{ width: CANVAS_W, height: CANVAS_H }}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onClick={(e) => e.target === e.currentTarget && setConnecting(null)}
        >
          <svg className="pointer-events-none absolute inset-0" width={CANVAS_W} height={CANVAS_H} aria-hidden>
            {edges.map((e, i) => {
              const a = byId(e.from);
              const b = nodes.find((n) => n.id === e.to);
              if (!a || !b) return null;
              const d = curve(outPort(a, e.branch), inPort(b));
              const lit = visited.has(e.from) && visited.has(e.to);
              return (
                <g key={i}>
                  <path
                    d={d}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="14"
                    className="pointer-events-auto cursor-pointer"
                    onClick={() => setEdges((es) => es.filter((_, j) => j !== i))}
                  >
                    <title>Click to remove connection</title>
                  </path>
                  <path d={d} fill="none" stroke={lit ? "var(--viz-1)" : e.branch === "no" ? "color-mix(in oklab, var(--caution) 60%, transparent)" : "var(--line-strong)"} strokeWidth={lit ? 2 : 1.5} />
                  {lit && <path d={d} fill="none" stroke="var(--viz-1)" className="flow-dash-fast" strokeWidth="2" />}
                  {e.branch && (
                    <text x={outPort(a, e.branch).x + 10} y={outPort(a, e.branch).y - 4} fill={e.branch === "yes" ? "var(--fg-2)" : "var(--caution)"} style={{ fontFamily: "var(--font-sans)", fontSize: 11, fontWeight: 500 }}>
                      {e.branch === "yes" ? "Yes" : "No"}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>

          {nodes.map((n) => {
            const T = TYPES[n.type];
            const I = T.icon;
            const isActive = active === n.id;
            const wasVisited = visited.has(n.id);
            return (
              <div
                key={n.id}
                onPointerDown={(e) => onPointerDown(e, n)}
                className={cn(
                  "absolute flex cursor-grab items-center gap-2.5 rounded-xl border bg-elevated px-3 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_6px_16px_-6px_rgb(0_0_0/0.12)] transition-[border-color,box-shadow] active:cursor-grabbing",
                  isActive ? "border-fg shadow-[0_0_0_4px_color-mix(in_oklab,var(--fg)_10%,transparent)]" : wasVisited ? "border-fg/35" : "border-line",
                  connecting && connecting.from !== n.id && "ring-2 ring-[color-mix(in_oklab,var(--viz-1)_30%,transparent)]",
                )}
                style={{ left: n.x, top: n.y, width: W, height: H }}
              >
                {/* input port */}
                {n.type !== "trigger" && (
                  <button
                    type="button"
                    data-port
                    aria-label={`Connect into ${n.label}`}
                    onClick={() => {
                      if (connecting) {
                        connect(connecting.from, n.id, connecting.branch);
                        setConnecting(null);
                      }
                    }}
                    className={cn("absolute -left-[7px] top-1/2 size-3.5 -translate-y-1/2 rounded-full border-2 bg-elevated", connecting ? "border-[var(--viz-1)]" : "border-line-strong")}
                  />
                )}
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg" style={{ background: `color-mix(in oklab, ${T.color} 14%, transparent)` }}>
                  <I size={14} style={{ color: T.color }} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[0.625rem] leading-tight text-muted">{T.name}</span>
                  <span className="block truncate text-[0.8125rem] font-medium text-fg">{n.label}</span>
                </span>
                {n.type !== "trigger" && (
                  <button type="button" data-nodrag onClick={() => removeNode(n.id)} aria-label={`Remove ${n.label}`} className="absolute right-1 top-1 text-muted/50 hover:text-negative">
                    <X size={11} />
                  </button>
                )}
                {/* output port(s) */}
                {n.type !== "action" &&
                  (n.type === "condition" ? (["yes", "no"] as const) : [undefined]).map((br) => (
                    <button
                      key={br ?? "out"}
                      type="button"
                      data-port
                      aria-label={`Start connection from ${n.label}${br ? ` (${br})` : ""}`}
                      onClick={() => setConnecting(connecting?.from === n.id && connecting.branch === br ? null : { from: n.id, branch: br })}
                      className={cn(
                        "absolute -right-[7px] size-3.5 -translate-y-1/2 rounded-full border-2 bg-elevated",
                        connecting?.from === n.id && connecting.branch === br ? "border-[var(--viz-1)] bg-[var(--viz-1)]" : br === "no" ? "border-caution/70" : "border-fg/45",
                      )}
                      style={{ top: br === "yes" ? "30%" : br === "no" ? "72%" : "50%" }}
                    />
                  ))}
              </div>
            );
          })}
          {connecting && (
            <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full border border-line bg-elevated px-3.5 py-1.5 text-[0.8125rem] text-fg shadow-[var(--shadow-md)]">
              Connecting from “{byId(connecting.from)?.label}”{connecting.branch ? ` (${connecting.branch})` : ""} — click a target&apos;s left port
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 border-t border-line lg:grid-cols-[1fr_1fr]">
        {/* Accessible connections list */}
        <div className="border-b border-line p-5 lg:border-b-0 lg:border-r">
          <p className="mb-3 text-[0.875rem] font-semibold">Connections <span className="font-normal text-muted">· also editable with the keyboard</span></p>
          <form
            className="mb-3 flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              connect(form.from, form.to, form.branch);
            }}
          >
            <Select label="From" value={form.from} onChange={(v) => setForm((f) => ({ ...f, from: v }))} options={nodes.filter((n) => n.type !== "action").map((n) => [n.id, n.label])} />
            {byId(form.from)?.type === "condition" && (
              <Select label="Branch" value={form.branch} onChange={(v) => setForm((f) => ({ ...f, branch: v as "yes" | "no" }))} options={[["yes", "Yes"], ["no", "No"]]} />
            )}
            <Select label="To" value={form.to} onChange={(v) => setForm((f) => ({ ...f, to: v }))} options={nodes.filter((n) => n.type !== "trigger").map((n) => [n.id, n.label])} />
            <button type="submit" className="h-9 rounded-lg bg-fg px-3.5 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85">
              Connect
            </button>
          </form>
          <ul className="thin-scroll max-h-40 space-y-1 overflow-y-auto" data-lenis-prevent>
            {edges.map((e, i) => (
              <li key={i} className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 text-[0.8125rem]">
                <span className="truncate text-fg2">
                  {byId(e.from)?.label} {e.branch && <span className={e.branch === "yes" ? "text-muted" : "text-caution"}>({e.branch === "yes" ? "yes" : "no"})</span>} → {nodes.find((n) => n.id === e.to)?.label}
                </span>
                <button type="button" onClick={() => setEdges((es) => es.filter((_, j) => j !== i))} aria-label="Remove connection" className="text-muted hover:text-negative">
                  <Trash2 size={12} />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Simulation */}
        <div className="p-5">
          <div className="mb-3 flex flex-wrap items-center gap-4">
            <button type="button" onClick={run} disabled={running} className="inline-flex items-center gap-2 rounded-lg bg-fg px-4 py-2 text-[0.8125rem] font-medium text-bg transition-opacity hover:opacity-85 disabled:opacity-40">
              <Play size={13} /> Run simulation
            </button>
            <label className="flex items-center gap-2 text-[0.8125rem] text-fg2">
              <input type="checkbox" checked={condYes} onChange={(e) => setCondYes(e.target.checked)} className="accent-[var(--fg)]" /> <Filter size={13} className="text-muted" /> Decision says yes
            </label>
            <label className="flex items-center gap-2 text-[0.8125rem] text-fg2">
              <input type="checkbox" checked={approve} onChange={(e) => setApprove(e.target.checked)} className="accent-[var(--fg)]" /> Reviewer approves
            </label>
            <button
              type="button"
              onClick={() => {
                setNodes(INITIAL_NODES);
                setEdges(INITIAL_EDGES);
                setLog([]);
                setVisited(new Set());
              }}
              className="ml-auto text-[0.8125rem] text-muted transition-colors hover:text-fg"
            >
              Reset flow
            </button>
          </div>
          <div className="thin-scroll h-40 space-y-1 overflow-y-auto rounded-xl border border-line bg-sunken/50 p-3 font-mono text-[0.6875rem]" role="log" aria-live="polite" data-lenis-prevent>
            {!log.length && <p className="font-sans text-[0.8125rem] text-muted">Drag blocks to rearrange them, connect the dots, then run. Click a connection line to remove it.</p>}
            {log.map((l, i) => (
              <p key={i} className={cn(l.tone === "ok" && "text-positive", l.tone === "warn" && "text-caution", l.tone === "err" && "text-negative", !l.tone && "text-fg2")}>
                <span className="text-muted/50">{String(i).padStart(2, "0")} </span>
                {l.text}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: Array<[string, string]> }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.75rem] font-medium text-muted">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="h-9 max-w-[12rem] rounded-lg border border-line bg-elevated px-2.5 text-[0.8125rem] outline-none hover:border-line-strong focus:border-fg/40">
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

"use client";

import type { SolutionVisualId } from "@/data/solutions";
import { useT } from "@/i18n/client";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const S = "var(--accent)";
const LINE = "var(--line-strong)";
const DIM = "var(--muted)";
const mono = { fontFamily: "var(--font-sans)", fontSize: 9, fontWeight: 500 } as const;

const TEXT = {
  en: {
    illustration: "Animated illustration of this service",
    question: "Question", plain: "plain language", assistant: "Assistant", rules: "model + rules", tools: ["Sales orders", "Item stock", "Overdue balances", "Draft quote *"], answer: "Clear answer", approve: "* needs a person to approve",
    layers: [["Apps & Power Platform", "consume"], ["APIs (OData v4)", "expose"], ["Your extensions (AL)", "extend"], ["Business Central", "standard"]], core: "{t.core}",
    integration: "Integration", layer: "layer", nodes: ["CRM", "ERP", "HR", "Finance", "External"], retried: "{t.retried}",
    kpis: [["Revenue", "€4.8M"], ["Gross margin", "38.2%"], ["Growth YoY", "+6.4%"]], monthly: "Monthly revenue",
    before: "Before — manual hand-offs", after: "After — automated, one human decision", steps: ["Intake", "Read", "Check", "Approve", "Post"],
    data: ["Collect", "Clean", "Model"], reports: "Reports", held: "Held back",
  },
  sl: {
    illustration: "Animirana ponazoritev storitve",
    question: "Vprašanje", plain: "v običajnem jeziku", assistant: "Pomočnik", rules: "model + pravila", tools: ["Prodajna naročila", "Zaloga izdelka", "Zapadli saldi", "Osnutek ponudbe *"], answer: "Jasen odgovor", approve: "* potrebuje odobritev človeka",
    layers: [["Aplikacije in Power Platform", "uporaba"], ["API‑ji (OData v4)", "dostop"], ["Vaše razširitve (AL)", "razširitev"], ["Business Central", "standard"]], core: "Varno za nadgradnje: jedro ostane nespremenjeno",
    integration: "Integracijska", layer: "plast", nodes: ["CRM", "ERP", "Kadri", "Finance", "Zunanji"], retried: "S ponovitvami, z nadzorom in brez dvojnikov",
    kpis: [["Prihodki", "4,8 mio €"], ["Bruto marža", "38,2 %"], ["Letna rast", "+6,4 %"]], monthly: "Mesečni prihodki",
    before: "Prej: ročno predajanje", after: "Potem: samodejno, ena človeška odločitev", steps: ["Prejem", "Branje", "Pregled", "Odobritev", "Knjižba"],
    data: ["Zajem", "Čiščenje", "Model"], reports: "Poročila", held: "Zadržano",
  },
  ru: {
    illustration: "Анимированная иллюстрация услуги",
    question: "Вопрос", plain: "обычными словами", assistant: "Помощник", rules: "модель + правила", tools: ["Заказы клиентов", "Остатки товара", "Просрочка", "Черновик КП *"], answer: "Ясный ответ", approve: "* нужно согласие человека",
    layers: [["Приложения и Power Platform", "использование"], ["API (OData v4)", "доступ"], ["Ваши расширения (AL)", "расширение"], ["Business Central", "стандарт"]], core: "Безопасно для обновлений: ядро не меняется",
    integration: "Слой", layer: "интеграции", nodes: ["CRM", "ERP", "HR", "Финансы", "Внешние"], retried: "С повторами, контролем и без дублей",
    kpis: [["Выручка", "4,8 млн €"], ["Валовая маржа", "38,2 %"], ["Рост за год", "+6,4 %"]], monthly: "Выручка по месяцам",
    before: "До: ручная передача", after: "После: автоматически, одно решение человека", steps: ["Приём", "Чтение", "Проверка", "Решение", "Проводка"],
    data: ["Сбор", "Очистка", "Модель"], reports: "Отчёты", held: "Задержано",
  },
};

function Pulse({ path, dur = 3, begin = 0, r = 2.6, color = S }: { path: string; dur?: number; begin?: number; r?: number; color?: string }) {
  return (
    <circle r={r} fill={color}>
      <animateMotion dur={`${dur}s`} begin={`${begin}s`} repeatCount="indefinite" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="linear" />
    </circle>
  );
}

function Box({ x, y, w, h, label, active, sub }: { x: number; y: number; w: number; h: number; label: string; active?: boolean; sub?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="8" fill="var(--bg-elevated)" stroke={active ? S : LINE} />
      <text x={x + w / 2} y={y + h / 2 + (sub ? -1 : 3)} textAnchor="middle" fill={active ? S : "var(--fg)"} style={mono}>
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 10} textAnchor="middle" fill={DIM} style={{ ...mono, fontSize: 6.5 }}>
          {sub}
        </text>
      )}
    </g>
  );
}

function Agents({ anim }: { anim: boolean }) {
  const t = useT(TEXT);
  return (
    <>
      <Box x={16} y={112} w={84} h={40} label={t.question} sub={t.plain} />
      <circle cx={200} cy={132} r={34} fill="var(--bg-elevated)" stroke={S} />
      <circle cx={200} cy={132} r={44} fill="none" stroke="color-mix(in oklab, var(--accent) 20%, transparent)" strokeDasharray="2 4" />
      <text x={200} y={130} textAnchor="middle" fill={S} style={mono}>{t.assistant}</text>
      <text x={200} y={141} textAnchor="middle" fill={DIM} style={{ ...mono, fontSize: 6 }}>{t.rules}</text>
      {t.tools.map((tool, i) => {
        const y = 40 + i * 52;
        return (
          <g key={tool}>
            <path d={`M234 132 C 266 132, 266 ${y + 14}, 292 ${y + 14}`} fill="none" stroke={i === 0 ? S : LINE} className={i === 0 ? "flow-dash" : undefined} />
            <Box x={292} y={y} w={102} h={28} label={tool} active={i === 0} />
          </g>
        );
      })}
      <path d="M100 132 H166" stroke={LINE} />
      <Box x={150} y={214} w={100} h={34} label={t.answer} active />
      <text x={392} y={256} textAnchor="end" fill={DIM} style={{ ...mono, fontSize: 6.5 }}>{t.approve}</text>
      <path d="M200 166 V214" stroke={LINE} />
      {anim && (
        <>
          <Pulse path="M100 132 H166" dur={3} />
          <Pulse path="M234 132 C 266 132, 266 54, 292 54" dur={3} begin={1} />
          <Pulse path="M200 166 V214" dur={3} begin={2} />
        </>
      )}
    </>
  );
}

function Erp({ anim }: { anim: boolean }) {
  const t = useT(TEXT);
  const layers = t.layers.map(([label, sub], i) => ({ y: 34 + i * 48, label, sub }));
  return (
    <>
      {layers.map((l, i) => (
        <g key={l.label}>
          <path d={`M70 ${l.y} L300 ${l.y} L330 ${l.y + 18} L100 ${l.y + 18} Z`} fill={i === 3 ? "var(--tint)" : "var(--bg-elevated)"} stroke={i === 2 ? S : LINE} />
          <text x={200} y={l.y + 12} textAnchor="middle" fill={i === 2 ? S : "var(--fg)"} style={mono}>{l.label}</text>
          <text x={346} y={l.y + 12} fill={DIM} style={{ ...mono, fontSize: 6.5 }}>{l.sub}</text>
        </g>
      ))}
      {[140, 200, 260].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 24 V216`} stroke={LINE} strokeDasharray="2 4" />
          {anim && <Pulse path={`M${x} 216 V24`} dur={3.4} begin={i * 0.9} r={2.2} />}
        </g>
      ))}
      <text x={70} y={240} fill={DIM} style={mono}>{t.core}</text>
    </>
  );
}

function Integration({ anim }: { anim: boolean }) {
  const t = useT(TEXT);
  const nodes = t.nodes.map((l, i) => ({ l, a: -90 + i * 72 })).map((n) => ({ ...n, x: 200 + 128 * Math.cos((n.a * Math.PI) / 180), y: 132 + 98 * Math.sin((n.a * Math.PI) / 180) }));
  return (
    <>
      <polygon points="200,102 226,117 226,147 200,162 174,147 174,117" fill="var(--bg-elevated)" stroke={S} />
      <text x={200} y={130} textAnchor="middle" fill={S} style={{ ...mono, fontSize: 7 }}>{t.integration}</text>
      <text x={200} y={140} textAnchor="middle" fill={DIM} style={{ ...mono, fontSize: 6 }}>{t.layer}</text>
      {nodes.map((n, i) => {
        const path = `M${n.x.toFixed(1)} ${n.y.toFixed(1)} L200 132`;
        return (
          <g key={n.l}>
            <path d={path} stroke={LINE} />
            <path d={path} stroke={S} strokeOpacity="0.5" className="flow-dash" />
            <circle cx={n.x} cy={n.y} r={22} fill="var(--bg-elevated)" stroke={LINE} />
            <text x={n.x} y={n.y + 3} textAnchor="middle" fill="var(--fg)" style={{ ...mono, fontSize: 7 }}>{n.l}</text>
            {anim && <Pulse path={i % 2 ? `M200 132 L${n.x.toFixed(1)} ${n.y.toFixed(1)}` : path} dur={2.6} begin={i * 0.5} r={2.2} />}
          </g>
        );
      })}
      <text x={16} y={256} fill={DIM} style={mono}>{t.retried}</text>
    </>
  );
}

function Bi({ anim }: { anim: boolean }) {
  const t = useT(TEXT);
  const bars = [42, 58, 50, 71, 64, 82, 76, 90];
  const line = "M220 190 L245 176 L270 182 L295 160 L320 150 L345 138 L370 120";
  return (
    <>
      {t.kpis.map(([l, v], i) => ({ x: 16 + i * 126, l, v })).map((k) => (
        <g key={k.l}>
          <rect x={k.x} y={20} width={116} height={52} rx="8" fill="var(--bg-elevated)" stroke={LINE} />
          <text x={k.x + 10} y={36} fill={DIM} style={{ ...mono, fontSize: 6.5 }}>{k.l}</text>
          <text x={k.x + 10} y={60} fill="var(--fg)" style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>{k.v}</text>
        </g>
      ))}
      <rect x={16} y={86} width={182} height={150} rx="8" fill="var(--bg-elevated)" stroke={LINE} />
      {bars.map((h, i) => (
        <rect
          key={i}
          x={30 + i * 20}
          y={222 - h * 1.3}
          width={11}
          height={h * 1.3}
          fill={i === bars.length - 1 ? "var(--fg)" : "var(--line-strong)"}
          style={anim ? { transformOrigin: `0 222px`, transformBox: "view-box", animation: `bar-grow 3.6s ${i * 0.08}s cubic-bezier(.16,1,.3,1) infinite` } : undefined}
        />
      ))}
      <rect x={206} y={86} width={178} height={150} rx="8" fill="var(--bg-elevated)" stroke={LINE} />
      <path d={`${line} L370 222 L220 222 Z`} fill="color-mix(in oklab, var(--accent) 8%, transparent)" />
      <path d={line} fill="none" stroke={S} strokeWidth="1.4" pathLength={1} strokeDasharray="1" style={anim ? { animation: "line-draw 3.6s cubic-bezier(.16,1,.3,1) infinite" } : undefined} />
      <circle cx={370} cy={120} r={3} fill={S} />
      <text x={218} y={102} fill={DIM} style={{ ...mono, fontSize: 6.5 }}>{t.monthly}</text>
      <style>{`@keyframes bar-grow{0%{transform:scaleY(0)}40%,100%{transform:scaleY(1)}}@keyframes line-draw{0%{stroke-dashoffset:1}50%,100%{stroke-dashoffset:0}}`}</style>
    </>
  );
}

function Process({ anim }: { anim: boolean }) {
  const t = useT(TEXT);
  const before = "M24 70 L60 40 L96 86 L132 46 L168 92 L204 52 L240 96 L276 44 L312 88 L376 62";
  const after = "M24 196 H376";
  return (
    <>
      <text x={24} y={22} fill={DIM} style={mono}>{t.before}</text>
      <path d={before} fill="none" stroke="color-mix(in oklab, var(--negative) 45%, transparent)" strokeDasharray="3 4" />
      {before.match(/\d+ \d+/g)!.map((p, i) => {
        const [x, y] = p.split(" ").map(Number);
        return <rect key={i} x={x - 5} y={y - 5} width={10} height={10} fill="var(--bg-elevated)" stroke="color-mix(in oklab, var(--negative) 60%, transparent)" transform={`rotate(45 ${x} ${y})`} />;
      })}
      {anim && <Pulse path={before} dur={7} color="var(--negative)" r={2} />}
      <text x={24} y={160} fill={S} style={mono}>{t.after}</text>
      <path d={after} stroke={S} strokeWidth="1.2" />
      {[
        { x: 24, l: t.steps[0] },
        { x: 124, l: t.steps[1] },
        { x: 224, l: t.steps[2] },
        { x: 306, l: t.steps[3], human: true },
        { x: 372, l: t.steps[4] },
      ].map((n) => (
        <g key={n.l}>
          <circle cx={n.x} cy={196} r={n.human ? 8 : 5} fill="var(--bg-elevated)" stroke={n.human ? "var(--caution)" : S} />
          <text x={n.x} y={222} textAnchor="middle" fill={n.human ? "var(--caution)" : "var(--fg)"} style={{ ...mono, fontSize: 6.5 }}>{n.l}</text>
        </g>
      ))}
      {anim && (
        <>
          <Pulse path={after} dur={2.4} />
          <Pulse path={after} dur={2.4} begin={1.2} />
        </>
      )}
    </>
  );
}

function Data({ anim }: { anim: boolean }) {
  const t = useT(TEXT);
  const main = "M70 132 H170 H250 H330";
  return (
    <>
      {["ERP", "CRM", t.nodes[2]].map((s, i) => {
        const y = 66 + i * 66;
        return (
          <g key={s}>
            <ellipse cx={40} cy={y - 12} rx={22} ry={6} fill="var(--bg-elevated)" stroke={LINE} />
            <path d={`M18 ${y - 12} V${y + 12} A22 6 0 0 0 62 ${y + 12} V${y - 12}`} fill="var(--bg-elevated)" stroke={LINE} />
            <text x={40} y={y + 6} textAnchor="middle" fill="var(--fg)" style={{ ...mono, fontSize: 7 }}>{s}</text>
            <path d={`M62 ${y} C 90 ${y}, 90 132, 110 132`} fill="none" stroke={LINE} />
            {anim && <Pulse path={`M62 ${y} C 90 ${y}, 90 132, 110 132 H330`} dur={4} begin={i * 1.1} r={2.2} />}
          </g>
        );
      })}
      <Box x={110} y={114} w={66} h={36} label={t.data[0]} />
      <Box x={190} y={114} w={74} h={36} label={t.data[1]} active />
      <Box x={278} y={114} w={58} h={36} label={t.data[2]} />
      <path d={main} stroke="transparent" />
      <rect x={348} y={96} width={40} height={72} rx="8" fill="var(--bg-elevated)" stroke={S} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={355} y={140 - i * 12} width={26 - i * 6} height={6} fill="color-mix(in oklab, var(--accent) 50%, transparent)" />
      ))}
      <text x={368} y={186} textAnchor="middle" fill={DIM} style={{ ...mono, fontSize: 6.5 }}>{t.reports}</text>
      <path d="M227 150 V206" stroke="color-mix(in oklab, var(--caution) 60%, transparent)" strokeDasharray="2 3" />
      <rect x={192} y={206} width={70} height={26} rx="8" fill="var(--bg-elevated)" stroke="color-mix(in oklab, var(--caution) 60%, transparent)" />
      <text x={227} y={222} textAnchor="middle" fill="var(--caution)" style={{ ...mono, fontSize: 6.5 }}>{t.held}</text>
      {anim && <Pulse path="M227 150 V206" dur={4} begin={1.6} color="var(--caution)" r={2.2} />}
    </>
  );
}

const MAP = { agents: Agents, erp: Erp, integration: Integration, bi: Bi, process: Process, data: Data };

export function SolutionVisual({ id, className }: { id: SolutionVisualId; className?: string }) {
  const reduced = useReducedMotion();
  const t = useT(TEXT);
  const Visual = MAP[id];
  return (
    <svg viewBox="0 0 400 264" className={className} role="img" aria-label={t.illustration}>
      <Visual anim={!reduced} />
    </svg>
  );
}

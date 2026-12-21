"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Play, Zap } from "lucide-react";
import { JsonView } from "@/components/ui/JsonView";
import { SimulatedBadge } from "@/components/ui/SectionLabel";
import { useT } from "@/i18n/client";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { cn, sleep } from "@/lib/utils";

type NodeId = "crm" | "erp" | "hris" | "fin" | "ext" | "mon" | "hub";
type Words = { label: string; kind: string; role: string; auth: string };
const TEXT = {
  en: {
    title: "Integration map", sub: "Six business systems connected through one integration layer", badge: "Simulated events · illustrative architecture", send: "Send a test event:", outage: "Simulate an ERP outage", map: "Integration architecture map", inspect: "details",
    hint: "Select a system to see what it sends and receives · hover to trace its routes", sends: "Sends", receives: "Receives", security: "Security:", request: "Example request", response: "Example response", log: "Delivery log", empty: "Send a test event to follow it from system to system.",
    scenarios: { won: "Customer won in CRM", hired: "New hire in HR", rates: "Exchange rates update" },
    emits: (who: string, event: string) => `${who} sends ${event}`, verified: "signature verified · schema valid · duplicate check passed", routing: (to: string) => `routing to ${to}`, retry: (n: number, s: number) => `ERP → 503 Service Unavailable · retry ${n}/3 · wait ${s}s`,
    dead: "ERP delivery moved to the undelivered queue · can be replayed", alert: "Monitoring: ALERT raised · 1 undelivered message", closed: "Monitoring: message c-5f2a closed", delivered: (ok: number, of: number) => `${ok}/${of} delivered`,
    nodes: {
      hub: { label: "Integration layer", kind: "Routes every event", role: "Checks who is calling, validates each event against shared schemas, maps and routes it to subscribers, retries with growing pauses and sets aside what can’t be delivered.", auth: "OAuth 2.0 client credentials per system · HMAC-signed webhooks" },
      crm: { label: "CRM", kind: "Customers & deals", role: "Where customer relationships live. Publishes won deals and account changes; receives credit status from the ERP.", auth: "Outbound webhook signed with HMAC-SHA256" },
      erp: { label: "ERP", kind: "Orders & finance", role: "System of record for customers, items and orders (Business Central). Receives new customers, and employees as resources.", auth: "Entra ID app registration · API.ReadWrite.All scoped to one company" },
      hris: { label: "HR system", kind: "People & roles", role: "System of record for people. Publishes joiners, movers and leavers.", auth: "Scheduled pull via OAuth 2.0 + change webhooks" },
      fin: { label: "Finance", kind: "Payments & reports", role: "Receives cost-centre assignments, new customers and exchange rates; confirms postings.", auth: "mTLS + OAuth 2.0" },
      ext: { label: "External APIs", kind: "Rates, tax, partners", role: "Exchange rates, VAT validation and address services — fetched on schedule, cached and versioned.", auth: "API keys held in the integration layer’s vault" },
      mon: { label: "Monitoring", kind: "Health & alerts", role: "Every message carries its own ID. Tracks delivery, delays and undelivered messages; alerts and allows replay.", auth: "Read-only access to delivery logs" },
    } satisfies Record<NodeId, Words>,
  },
  sl: {
    title: "Zemljevid povezav", sub: "Šest poslovnih sistemov, povezanih prek ene integracijske plasti", badge: "Simulirani dogodki · ponazoritvena arhitektura", send: "Pošljite testni dogodek:", outage: "Simuliraj izpad ERP‑ja", map: "Zemljevid integracijske arhitekture", inspect: "podrobnosti",
    hint: "Izberite sistem in poglejte, kaj pošilja in prejema · z miško sledite njegovim potem", sends: "Pošilja", receives: "Prejema", security: "Varnost:", request: "Primer zahtevka", response: "Primer odgovora", log: "Dnevnik dostave", empty: "Pošljite testni dogodek in mu sledite od sistema do sistema.",
    scenarios: { won: "Nova stranka v CRM‑ju", hired: "Nov sodelavec v kadrih", rates: "Novi menjalni tečaji" },
    emits: (who: string, event: string) => `${who} pošlje ${event}`, verified: "podpis preverjen · shema ustreza · ni dvojnik", routing: (to: string) => `usmerjanje: ${to}`, retry: (n: number, s: number) => `ERP → 503 Service Unavailable · poskus ${n}/3 · čakanje ${s} s`,
    dead: "Dostava v ERP premaknjena med nedostavljene · lahko se ponovi", alert: "Nadzor: OPOZORILO · 1 nedostavljeno sporočilo", closed: "Nadzor: sporočilo c-5f2a zaključeno", delivered: (ok: number, of: number) => `dostavljeno ${ok}/${of}`,
    nodes: {
      hub: { label: "Integracijska plast", kind: "Usmerja vse dogodke", role: "Preveri klicatelja, vsak dogodek primerja s skupnimi shemami, ga preslika in usmeri naročnikom, ponavlja z vse daljšimi premori in odloži, česar ni mogoče dostaviti.", auth: "OAuth 2.0 za vsak sistem · webhooki s podpisom HMAC" },
      crm: { label: "CRM", kind: "Stranke in posli", role: "Kjer živijo odnosi s strankami. Objavlja sklenjene posle in spremembe strank, iz ERP‑ja prejema kreditni status.", auth: "Odhodni webhook s podpisom HMAC-SHA256" },
      erp: { label: "ERP", kind: "Naročila in finance", role: "Glavni vir za stranke, artikle in naročila (Business Central). Prejema nove stranke in zaposlene kot vire.", auth: "Registracija aplikacije v Entra ID · API.ReadWrite.All za eno podjetje" },
      hris: { label: "Kadri", kind: "Ljudje in vloge", role: "Glavni vir za podatke o ljudeh. Objavlja prihode, premestitve in odhode.", auth: "Časovni zajem prek OAuth 2.0 + webhooki ob spremembah" },
      fin: { label: "Finance", kind: "Plačila in poročila", role: "Prejemajo razporeditve na stroškovna mesta, nove stranke in tečaje ter potrjujejo knjiženja.", auth: "mTLS + OAuth 2.0" },
      ext: { label: "Zunanji API‑ji", kind: "Tečaji, davki, partnerji", role: "Menjalni tečaji, preverjanje davčnih številk in naslovov: po urniku, v predpomnilniku in z različicami.", auth: "Ključi API so v trezorju integracijske plasti" },
      mon: { label: "Nadzor", kind: "Stanje in opozorila", role: "Vsako sporočilo ima svojo oznako. Spremlja dostavo, zamude in nedostavljena sporočila, opozarja in omogoča ponovno pošiljanje.", auth: "Dostop samo za branje do dnevnikov dostave" },
    } satisfies Record<NodeId, Words>,
  },
  ru: {
    title: "Карта интеграций", sub: "Шесть бизнес-систем, соединённых через один слой интеграции", badge: "Симуляция событий · условная архитектура", send: "Отправьте тестовое событие:", outage: "Смоделировать сбой ERP", map: "Карта архитектуры интеграций", inspect: "подробнее",
    hint: "Выберите систему, чтобы увидеть, что она отправляет и получает · наведите, чтобы проследить её связи", sends: "Отправляет", receives: "Получает", security: "Защита:", request: "Пример запроса", response: "Пример ответа", log: "Журнал доставки", empty: "Отправьте тестовое событие и проследите его путь между системами.",
    scenarios: { won: "Новый клиент в CRM", hired: "Новый сотрудник в HR", rates: "Обновление курсов валют" },
    emits: (who: string, event: string) => `${who} отправляет ${event}`, verified: "подпись верна · схема подходит · не дубль", routing: (to: string) => `маршрут: ${to}`, retry: (n: number, s: number) => `ERP → 503 Service Unavailable · попытка ${n}/3 · пауза ${s} с`,
    dead: "Доставка в ERP перенесена в недоставленные · можно повторить", alert: "Мониторинг: ТРЕВОГА · 1 недоставленное сообщение", closed: "Мониторинг: сообщение c-5f2a закрыто", delivered: (ok: number, of: number) => `доставлено ${ok}/${of}`,
    nodes: {
      hub: { label: "Слой интеграции", kind: "Направляет все события", role: "Проверяет, кто обращается, сверяет каждое событие с общими схемами, преобразует и направляет подписчикам, повторяет с растущими паузами и откладывает то, что доставить нельзя.", auth: "OAuth 2.0 для каждой системы · вебхуки с подписью HMAC" },
      crm: { label: "CRM", kind: "Клиенты и сделки", role: "Здесь живут отношения с клиентами. Публикует закрытые сделки и изменения клиентов, получает кредитный статус из ERP.", auth: "Исходящий вебхук с подписью HMAC-SHA256" },
      erp: { label: "ERP", kind: "Заказы и финансы", role: "Главный источник по клиентам, товарам и заказам (Business Central). Получает новых клиентов и сотрудников как ресурсы.", auth: "Приложение в Entra ID · API.ReadWrite.All для одной компании" },
      hris: { label: "HR-система", kind: "Люди и роли", role: "Главный источник данных о людях. Публикует приём, переводы и уходы.", auth: "Запрос по расписанию через OAuth 2.0 + вебхуки" },
      fin: { label: "Финансы", kind: "Платежи и отчёты", role: "Получают привязку к центрам затрат, новых клиентов и курсы валют, подтверждают проводки.", auth: "mTLS + OAuth 2.0" },
      ext: { label: "Внешние API", kind: "Курсы, налоги, партнёры", role: "Курсы валют, проверка налоговых номеров и адресов: по расписанию, с кэшем и версиями.", auth: "Ключи API хранятся в сейфе слоя интеграции" },
      mon: { label: "Мониторинг", kind: "Состояние и тревоги", role: "У каждого сообщения свой идентификатор. Следит за доставкой, задержками и недоставленными, предупреждает и позволяет повторить.", auth: "Доступ к журналам только на чтение" },
    } satisfies Record<NodeId, Words>,
  },
};

const N: Record<NodeId, { x: number; y: number; publishes: string[]; consumes: string[]; req: object; res: object }> = {
  hub: {
    x: 320,
    y: 220,
    publishes: ["delivery.status.v1"],
    consumes: ["*.v1"],
    req: { method: "POST", path: "/events", headers: { "ce-type": "com.birya.customer.won.v1", "ce-id": "evt_01JF8Q4K2W" } },
    res: { status: 202, body: { accepted: true, correlationId: "c-5f2a", routes: ["erp", "finance"] } },
  },
  crm: {
    x: 120,
    y: 90,
    publishes: ["customer.won.v1", "account.updated.v1"],
    consumes: ["customer.credit_status.v1"],
    req: { type: "customer.won.v1", data: { externalId: "CRM-ACC-48211", name: "Example Enterprise", vatRegistrationNo: "SI12345678", country: "SI" } },
    res: { status: 202 },
  },
  erp: {
    x: 520,
    y: 90,
    publishes: ["customer.credit_status.v1", "order.released.v1"],
    consumes: ["customer.won.v1", "employee.hired.v1", "rates.updated.v1"],
    req: { method: "POST", path: "/api/v2.0/companies({id})/customers", body: { displayName: "Example Enterprise", taxRegistrationNumber: "SI12345678", currencyCode: "EUR" } },
    res: { status: 201, body: { id: "e1b0…", number: "C00010", displayName: "Example Enterprise", blocked: " " } },
  },
  hris: {
    x: 70,
    y: 250,
    publishes: ["employee.hired.v1", "employee.changed.v1", "employee.left.v1"],
    consumes: [],
    req: { type: "employee.hired.v1", data: { employeeId: "E-20931", costCentre: "OPS-SI-04", startDate: "2027-01-04" } },
    res: { status: 202 },
  },
  fin: {
    x: 570,
    y: 250,
    publishes: ["posting.confirmed.v1"],
    consumes: ["customer.won.v1", "employee.hired.v1", "rates.updated.v1"],
    req: { method: "PUT", path: "/v1/cost-centres/OPS-SI-04/members/E-20931" },
    res: { status: 200, body: { ok: true } },
  },
  ext: {
    x: 170,
    y: 380,
    publishes: ["rates.updated.v1"],
    consumes: [],
    req: { method: "GET", path: "/rates/latest?base=EUR&symbols=USD,GBP,NOK" },
    res: { status: 200, body: { base: "EUR", date: "2026-12-18", rates: { USD: 1.0712, GBP: 0.8431, NOK: 11.6205 }, note: "illustrative sample values" } },
  },
  mon: {
    x: 470,
    y: 380,
    publishes: ["alert.raised.v1"],
    consumes: ["delivery.status.v1"],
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
  won: { source: "crm" as NodeId, event: "customer.won.v1", targets: ["erp", "fin"] as NodeId[] },
  hired: { source: "hris" as NodeId, event: "employee.hired.v1", targets: ["erp", "fin"] as NodeId[] },
  rates: { source: "ext" as NodeId, event: "rates.updated.v1", targets: ["erp", "fin"] as NodeId[] },
};

type Packet = { id: number; from: NodeId; to: NodeId; tone: "ok" | "fail" };
type LogLine = { t: string; text: string; tone?: "ok" | "warn" | "fail" };

export function Ecosystem() {
  const t = useT(TEXT);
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

    add(t.emits(t.nodes[sc.source].label, sc.event));
    await send(sc.source, "hub");
    add(t.verified, "ok");
    await wait(350);
    add(t.routing(sc.targets.map((id) => t.nodes[id].label).join(", ")));
    for (const target of sc.targets) {
      if (target === "erp" && failErp) {
        for (let attempt = 1; attempt <= 3; attempt++) {
          await send("hub", target, "fail");
          add(t.retry(attempt, 2 ** attempt), "warn");
        }
        add(t.dead, "fail");
        await send("hub", "mon", "fail");
        add(t.alert, "fail");
        continue;
      }
      await send("hub", target);
      add(`${t.nodes[target].label} → ${target === "erp" ? "201 Created" : "200 OK"}`, "ok");
    }
    await send("hub", "mon");
    add(`${t.closed} · ${t.delivered(sc.targets.length - (failErp ? 1 : 0), sc.targets.length)}`, failErp ? "warn" : "ok");
    setLit(new Set());
    setRunning(false);
  };

  const node = N[sel];
  const words = t.nodes[sel];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-elevated shadow-[var(--shadow-md)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div>
          <p className="text-[0.9375rem] font-semibold tracking-[-0.01em]">{t.title}</p>
          <p className="text-[0.8125rem] text-muted">{t.sub}</p>
        </div>
        <SimulatedBadge>{t.badge}</SimulatedBadge>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-line bg-sunken/40 px-5 py-3">
        <span className="mr-1 text-[0.8125rem] font-medium text-fg2">{t.send}</span>
        {(Object.keys(SCENARIOS) as Array<keyof typeof SCENARIOS>).map((k) => (
          <button
            key={k}
            type="button"
            disabled={running}
            onClick={() => run(k)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-[0.8125rem] text-fg2 transition-colors hover:border-line-strong hover:text-fg disabled:opacity-40"
          >
            <Play size={11} /> {t.scenarios[k]}
          </button>
        ))}
        <label className="ml-auto flex cursor-pointer items-center gap-2 text-[0.8125rem] text-fg2">
          <input type="checkbox" checked={failErp} onChange={(e) => setFailErp(e.target.checked)} className="accent-[var(--negative)]" disabled={running} />
          <Zap size={13} className={failErp ? "text-negative" : "text-muted"} /> {t.outage}
        </label>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="relative border-b border-line p-3 lg:border-b-0 lg:border-r">
          <svg viewBox="0 0 640 440" className="relative h-auto w-full" role="group" aria-label={t.map}>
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
                  aria-label={`${t.nodes[id].label}: ${t.inspect}`}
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
                        {t.nodes.hub.label}
                      </text>
                      <text textAnchor="middle" y="16" fill="var(--bg)" opacity="0.65" style={{ fontFamily: "var(--font-sans)", fontSize: 10.5 }}>
                        {t.nodes.hub.kind}
                      </text>
                    </>
                  ) : (
                    <>
                      <rect
                        x="-68"
                        y="-27"
                        width="136"
                        height="54"
                        rx="12"
                        fill="var(--bg-elevated)"
                        stroke={on ? "var(--fg)" : lit.has(id) ? "var(--viz-1)" : "var(--line-strong)"}
                        strokeWidth={on ? 1.5 : 1}
                        style={{ transition: "stroke .3s", filter: "drop-shadow(0 1px 2px rgb(0 0 0 / 0.06))" }}
                      />
                      <text textAnchor="middle" y="-2" fill="var(--fg)" style={{ fontFamily: "var(--font-sans)", fontSize: 13, fontWeight: 600 }}>
                        {t.nodes[id].label}
                      </text>
                      <text textAnchor="middle" y="14" fill="var(--muted)" style={{ fontFamily: "var(--font-sans)", fontSize: 10 }}>
                        {t.nodes[id].kind}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
          <p className="relative mt-1 text-center text-[0.8125rem] text-muted">{t.hint}</p>
        </div>

        <div className="flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div key={sel} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="border-b border-line p-5">
              <p className="text-[1.25rem] font-semibold tracking-[-0.015em]">{words.label}</p>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-fg2">{words.role}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-[0.8125rem]">
                <div>
                  <p className="mb-1.5 font-medium text-muted">{t.sends}</p>
                  {node.publishes.length ? node.publishes.map((p) => <p key={p} className="font-mono text-[0.75rem] text-fg">{p}</p>) : <p className="text-subtle">—</p>}
                </div>
                <div>
                  <p className="mb-1.5 font-medium text-muted">{t.receives}</p>
                  {node.consumes.length ? node.consumes.map((p) => <p key={p} className="font-mono text-[0.75rem] text-fg2">{p}</p>) : <p className="text-subtle">—</p>}
                </div>
              </div>
              <p className="mt-3 text-[0.8125rem] text-muted">
                <span className="font-medium">{t.security}</span> <span className="text-fg2">{words.auth}</span>
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div>
                  <p className="mb-1.5 text-[0.8125rem] font-medium text-muted">{t.request}</p>
                  <JsonView value={node.req} className="h-32 rounded-xl border border-line bg-sunken/50 p-2.5 !text-[0.6875rem]" />
                </div>
                <div>
                  <p className="mb-1.5 text-[0.8125rem] font-medium text-muted">{t.response}</p>
                  <JsonView value={node.res} className="h-32 rounded-xl border border-line bg-sunken/50 p-2.5 !text-[0.6875rem]" />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="flex-1 p-5">
            <p className="mb-2 text-[0.875rem] font-semibold">{t.log}</p>
            <div className="thin-scroll h-36 space-y-1 overflow-y-auto font-mono text-[0.6875rem]" data-lenis-prevent role="log" aria-live="polite">
              {!log.length && <p className="font-sans text-[0.8125rem] text-muted">{t.empty}</p>}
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

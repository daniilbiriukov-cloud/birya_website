import type { Localized } from "@/i18n/config";
import { box, check, clamp, lerp, mod, out, rgba, smooth, type Scene } from "./kit";

type Task = { tag: string; title: string; steps: [string, string, string]; human?: boolean };

/** Illustrative work items, matching the examples in data/solutions.ts. */
const TEXT: Localized<{ running: string; handled: string; example: string; fresh: string; tasks: Task[] }> = {
  en: {
    running: "Running on its own",
    handled: "handled today",
    example: "Example data",
    fresh: "New",
    tasks: [
      { tag: "INV", title: "Supplier invoice", steps: ["Reading the document", "Matched to the order", "Sent for approval"] },
      { tag: "SO", title: "Sales order", steps: ["Checking stock", "Created in ERP", "Customer informed"] },
      { tag: "CRM", title: "New customer", steps: ["Deal won in CRM", "Created in ERP", "Finance informed"] },
      { tag: "INV", title: "Unusual invoice", steps: ["Reading the document", "Amount differs from order", "Waiting for a person"], human: true },
      { tag: "BI", title: "Monthly report", steps: ["Collecting figures", "Definitions checked", "Dashboard updated"] },
      { tag: "DOC", title: "Delivery note", steps: ["Reading the scan", "Quantities matched", "Stock updated"] },
      { tag: "HR", title: "New colleague", steps: ["Form received", "Accounts requested", "Manager informed"] },
    ],
  },
  sl: {
    running: "Teče samo od sebe",
    handled: "opravljenih danes",
    example: "Vzorčni podatki",
    fresh: "Novo",
    tasks: [
      { tag: "INV", title: "Prejeti račun", steps: ["Branje dokumenta", "Usklajen z naročilom", "Poslan v odobritev"] },
      { tag: "SO", title: "Prodajno naročilo", steps: ["Preverjanje zaloge", "Ustvarjeno v ERP‑ju", "Stranka obveščena"] },
      { tag: "CRM", title: "Nova stranka", steps: ["Posel sklenjen v CRM‑ju", "Ustvarjena v ERP‑ju", "Finance obveščene"] },
      { tag: "INV", title: "Nenavaden račun", steps: ["Branje dokumenta", "Znesek odstopa od naročila", "Čaka na človeka"], human: true },
      { tag: "BI", title: "Mesečno poročilo", steps: ["Zbiranje številk", "Definicije preverjene", "Plošča posodobljena"] },
      { tag: "DOC", title: "Dobavnica", steps: ["Branje skena", "Količine se ujemajo", "Zaloga posodobljena"] },
      { tag: "HR", title: "Nov sodelavec", steps: ["Obrazec prejet", "Računi zahtevani", "Vodja obveščen"] },
    ],
  },
  ru: {
    running: "Работает само",
    handled: "обработано сегодня",
    example: "Пример данных",
    fresh: "Новое",
    tasks: [
      { tag: "INV", title: "Счёт на оплату", steps: ["Чтение документа", "Сверен с заказом", "Отправлен на согласование"] },
      { tag: "SO", title: "Заказ клиента", steps: ["Проверка остатков", "Создан в ERP", "Клиент уведомлён"] },
      { tag: "CRM", title: "Новый клиент", steps: ["Сделка закрыта в CRM", "Создан в ERP", "Финансы уведомлены"] },
      { tag: "INV", title: "Странный счёт", steps: ["Чтение документа", "Сумма не как в заказе", "Ждёт решения человека"], human: true },
      { tag: "BI", title: "Отчёт за месяц", steps: ["Сбор цифр", "Определения проверены", "Дашборд обновлён"] },
      { tag: "DOC", title: "Накладная", steps: ["Чтение скана", "Количество сходится", "Склад обновлён"] },
      { tag: "HR", title: "Новый коллега", steps: ["Анкета получена", "Доступы запрошены", "Руководитель уведомлён"] },
    ],
  },
};
const EVERY = 2.1;
const ROW = 66;

export const autopilot: Scene = {
  create(env) {
    const { ctx, stage: s, dark, W } = env;
    const text = TEXT[env.lang];
    const ink = dark ? "#ffffff" : "#111312";
    const soft = dark ? "#a7aca9" : "#5a605d";
    const ok = env.accent;
    const warn = dark ? "#f0b962" : "#9a5a06";
    const card = dark ? "#181b1a" : "#ffffff";
    const resting = dark ? "#1d201f" : "#f2f4f3";
    const board = dark ? "#0f1110" : "#ffffff";
    const pw = clamp(s.w * 0.68, 320, 430);
    const px = s.x + Math.max(6, (s.w - pw - 190) * 0.4);
    const head = 74;
    const rows = clamp(Math.floor((s.h - head - 112) / ROW), 3, 7);
    const ph = head + rows * ROW + 12;
    const top = s.y + Math.max(26, (s.h - ph - 90) / 2);
    const rw = pw - 24;

    /** Where work waits before it is picked up: anywhere, at any angle. */
    const NARROW = 200;
    const side = Math.min(px + pw + 98, W - 96);
    const spots = [
          { x: px + pw * 0.7, y: top + ph + 46, r: 0.07, a: 1 },
          { x: side + 6, y: top + ph * 0.86, r: -0.16, a: 1 },
          { x: side - 8, y: top + ph * 0.58, r: 0.13, a: 0.92 },
          { x: side + 10, y: top + ph * 0.3, r: -0.1, a: 0.7 },
          { x: side - 4, y: top + ph * 0.02, r: 0.2, a: 0 },
        ];

    const row = (task: Task, x: number, y: number, age: number, float: number, rw: number) => {
      const done = age > 3.1;
      const h = ROW - 8;
      ctx.save();
      if (float > 0.01) {
        ctx.shadowColor = dark ? "rgba(0,0,0,.5)" : "rgba(20,40,30,.18)";
        ctx.shadowBlur = 30 * float;
        ctx.shadowOffsetY = 12 * float;
      }
      box(ctx, x, y, rw, h, 13);
      ctx.fillStyle = float > 0.01 ? card : rgba(resting, dark ? 0.75 : 0.95);
      ctx.fill();
      ctx.restore();

      const tone = task.human && age > 1.9 ? warn : done ? ok : soft;
      box(ctx, x + 10, y + 10, h - 20, h - 20, 10);
      ctx.fillStyle = rgba(tone, dark ? 0.22 : 0.13);
      ctx.fill();
      ctx.font = `500 11px ${env.mono}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = tone;
      ctx.fillText(task.tag, x + h / 2, y + h / 2 + 0.5);

      ctx.textAlign = "left";
      ctx.fillStyle = ink;
      ctx.font = `600 14.5px ${env.sans}`;
      ctx.fillText(task.title, x + h + 4, y + h / 2 - 9);
      ctx.font = `400 12.5px ${env.sans}`;
      const n = age < 0.7 ? -1 : age < 1.5 ? 0 : age < 2.3 ? 1 : 2;
      ctx.fillStyle = task.human && n > 0 ? warn : soft;
      const since = age - (n < 0 ? 0 : [0.7, 1.5, 2.3][n]);
      ctx.save();
      ctx.globalAlpha *= clamp(since * 5, 0, 1);
      ctx.fillText(n < 0 ? text.fresh : task.steps[n as 0 | 1 | 2], x + h + 4, y + h / 2 + 10 + (1 - out(since * 3)) * 5);
      ctx.restore();

      // progress ring → tick, or a pause for a person
      if (rw < 240) return;
      ctx.globalAlpha *= smooth(240, 300, rw);
      const rx = x + rw - 28;
      const ry = y + h / 2;
      const p = smooth(0.7, 3, age);
      ctx.lineWidth = 2.6;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.arc(rx, ry, 11, 0, 7);
      ctx.strokeStyle = rgba(soft, 0.22);
      ctx.stroke();
      if (p > 0) {
        ctx.beginPath();
        ctx.arc(rx, ry, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (task.human ? Math.min(p, 0.66) : p));
        ctx.strokeStyle = tone;
        ctx.stroke();
      }
      if (task.human && age > 2.3) {
        ctx.beginPath();
        ctx.moveTo(rx - 3, ry - 4); ctx.lineTo(rx - 3, ry + 4);
        ctx.moveTo(rx + 3, ry - 4); ctx.lineTo(rx + 3, ry + 4);
        ctx.stroke();
      } else if (done) {
        const pop = out((age - 3.1) * 2.4);
        ctx.beginPath();
        ctx.arc(rx, ry, 12.3 * pop, 0, 7);
        ctx.fillStyle = ok;
        ctx.fill();
        ctx.strokeStyle = dark ? "#0b1a14" : "#ffffff";
        ctx.lineWidth = 2.2;
        check(ctx, rx, ry, 10, pop);
      }
    };

    /** Work on its way in; q = 0 is the piece being picked up right now. */
    const incoming = (q: number, k: number, u: number, t: number, scroll: number) => {
      const j = k + q;
      const from = spots[q];
      const to = q === 0 ? null : spots[q - 1];
      const bobX = Math.sin(t * 0.7 + j * 2.1) * 5;
      const bobY = Math.cos(t * 0.6 + j * 1.7) * 8;
      const e = to ? smooth(0, 1.1, u) : out(u / 0.85);
      const x = lerp(from.x + bobX, to ? to.x + bobX : px + 12 + rw / 2, e);
      const y = lerp(from.y + bobY, to ? to.y + bobY : top + head + (k - scroll) * ROW + ROW / 2, e);
      const w = to ? NARROW : lerp(NARROW, rw, e);
      ctx.save();
      ctx.globalAlpha = lerp(from.a, to ? to.a : 1, e);
      ctx.translate(x, y);
      ctx.rotate(lerp(from.r, to ? to.r : 0, e));
      row(text.tasks[mod(j, text.tasks.length)], -w / 2, -(ROW - 8) / 2, to ? 0.2 : Math.max(0.2, u), to ? 1 : 1 - e, w);
      ctx.restore();
    };

    return (t) => {
      const k = Math.floor(t / EVERY);
      const u = t - k * EVERY;
      const settle = smooth(0, 0.6, u);
      const scroll = Math.max(0, k - rows + settle);
      const y0 = top + head;

      for (let q = spots.length - 1; q > 0; q--) incoming(q, k, u, t, scroll);

      // panel
      ctx.save();
      ctx.shadowColor = dark ? "rgba(0,0,0,.55)" : "rgba(20,40,30,.16)";
      ctx.shadowBlur = 60;
      ctx.shadowOffsetY = 24;
      box(ctx, px, top, pw, ph, 22);
      ctx.fillStyle = rgba(board, dark ? 0.94 : 0.9);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = dark ? "rgba(255,255,255,.12)" : "rgba(17,19,18,.1)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // header
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      const hy = top + 30;
      ctx.beginPath();
      ctx.arc(px + 26, hy, 4 + pulse * 4, 0, 7);
      ctx.fillStyle = rgba(ok, 0.25 * (1 - pulse * 0.6));
      ctx.fill();
      ctx.beginPath();
      ctx.arc(px + 26, hy, 4, 0, 7);
      ctx.fillStyle = ok;
      ctx.fill();
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.fillStyle = ink;
      ctx.font = `600 16px ${env.sans}`;
      ctx.fillText(text.running, px + 42, hy);
      const finished = 120 + Math.floor((t - 3.1) / EVERY);
      ctx.textAlign = "right";
      ctx.font = `500 22px ${env.display}`;
      ctx.fillText(String(finished), px + pw - 22, hy);
      ctx.font = `400 12px ${env.sans}`;
      ctx.fillStyle = soft;
      ctx.fillText(text.handled, px + pw - 22, hy + 21);
      ctx.textAlign = "left";
      ctx.fillText(text.example, px + 42, hy + 21);

      // work already on the board
      ctx.save();
      box(ctx, px, y0 - 2, pw, rows * ROW + 6, 14);
      ctx.clip();
      for (let j = Math.max(0, k - rows - 1); j < k; j++) {
        const y = y0 + (j - scroll) * ROW + 4;
        const gone = smooth(-ROW * 0.9, 0, y - y0);
        ctx.globalAlpha = gone;
        row(text.tasks[mod(j, text.tasks.length)], px + 12, y, t - j * EVERY, 0, rw);
      }
      ctx.restore();
      ctx.globalAlpha = 1;

      incoming(0, k, u, t, scroll);
    };
  },
};

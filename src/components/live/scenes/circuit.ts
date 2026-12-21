import type { Localized } from "@/i18n/config";
import { WOLF_CREST, WOLF_PATH } from "@/lib/wolf";
import { blend, box, clamp, comet, mod, out, path, pill, rand, rgba, smooth, trace, type Path, type Scene } from "./kit";

type Flow = { from: number; say: string; to: Array<[number, string]> };

/** An event in one system → what happens by itself in the others. Systems 0–2 stand left, 3–5 right. */
const TEXT: Localized<{ systems: string[]; flows: Flow[] }> = {
  en: {
    systems: ["E-mail", "CRM", "HR", "ERP", "Finance", "Reports"],
    flows: [
      { from: 1, say: "Deal won", to: [[3, "Customer created"], [4, "Team informed"]] },
      { from: 0, say: "Invoice arrived", to: [[3, "Order matched"], [4, "Sent for approval"]] },
      { from: 3, say: "Goods received", to: [[5, "Dashboard updated"], [1, "Customer informed"]] },
      { from: 2, say: "New colleague", to: [[3, "Account requested"], [0, "Welcome sent"]] },
      { from: 4, say: "Payment booked", to: [[1, "Status updated"], [5, "Cash flow updated"]] },
    ],
  },
  sl: {
    systems: ["E-pošta", "CRM", "Kadri", "ERP", "Finance", "Poročila"],
    flows: [
      { from: 1, say: "Posel sklenjen", to: [[3, "Stranka ustvarjena"], [4, "Ekipa obveščena"]] },
      { from: 0, say: "Prispel račun", to: [[3, "Naročilo se ujema"], [4, "V odobritvi"]] },
      { from: 3, say: "Blago prevzeto", to: [[5, "Plošča posodobljena"], [1, "Stranka obveščena"]] },
      { from: 2, say: "Nov sodelavec", to: [[3, "Dostop zahtevan"], [0, "Pozdrav poslan"]] },
      { from: 4, say: "Plačilo knjiženo", to: [[1, "Status posodobljen"], [5, "Denarni tok svež"]] },
    ],
  },
  ru: {
    systems: ["Почта", "CRM", "HR", "ERP", "Финансы", "Отчёты"],
    flows: [
      { from: 1, say: "Сделка закрыта", to: [[3, "Клиент создан"], [4, "Команда в курсе"]] },
      { from: 0, say: "Пришёл счёт", to: [[3, "Заказ найден"], [4, "На согласовании"]] },
      { from: 3, say: "Товар принят", to: [[5, "Дашборд обновлён"], [1, "Клиент уведомлён"]] },
      { from: 2, say: "Новый коллега", to: [[3, "Доступ запрошен"], [0, "Письмо отправлено"]] },
      { from: 4, say: "Оплата проведена", to: [[1, "Статус обновлён"], [5, "Поток обновлён"]] },
    ],
  },
};
const PERIOD = 5;

export const circuit: Scene = {
  create(env) {
    const { ctx, stage: s, dark, accent, W, H } = env;
    const { systems, flows } = TEXT[env.lang];
    const ink = dark ? "#ffffff" : "#111312";
    const wire = dark ? "#929a96" : "#7d8682";
    const hot = dark ? "#ffffff" : "#111312";
    const panel = dark ? "#121514" : "#ffffff";
    const size = clamp(Math.min(s.w * 0.33, s.h * 0.32), 110, 210);
    const cx = s.x + s.w * 0.48;
    const cy = s.y + s.h * 0.5;
    const padX = [Math.max(s.x + 66, cx - size * 1.75), Math.min(W - 74, cx + size * 1.75)];
    const row = Math.min(s.h * 0.4, size * 1.75);
    const pads = systems.map((name, i) => ({ name, x: padX[i < 3 ? 0 : 1], y: cy + ((i % 3) - 1) * row }));

    // three parallel tracks from every system to the chip, with bevelled corners
    const links: Path[][] = pads.map((p, i) => {
      const side = i < 3 ? 1 : -1;
      const v = (i % 3) - 1;
      const edge = cx - side * (size / 2 + 9);
      return [-1, 0, 1].map((k) => {
        const o = k * 6;
        if (v === 0) return path([[p.x + side * 44, cy + o], [edge, cy + o]]);
        const py = cy + v * size * 0.29;
        const down = -v;
        const ex = p.x + o;
        const ey = py - o * side * down;
        const c = 20;
        return path([[ex, p.y + down * 17], [ex, ey - down * c], [ex + side * c, ey], [edge, ey]]);
      });
    });

    // the rest of the board
    const board: Path[] = [];
    const g = 26;
    for (let i = 0; i < 90; i++) {
      let x = cx + (rand(i) - 0.5) * Math.max(s.w * 1.7, 900);
      let y = rand(i + 100) * H;
      let dir = Math.floor(rand(i + 200) * 4) * 2;
      const pts: Array<[number, number]> = [[x, y]];
      for (let k = 0; k < 3; k++) {
        const n = 1 + Math.floor(rand(i * 7 + k) * (k % 2 ? 2 : 6));
        x += Math.round(Math.cos((dir * Math.PI) / 4)) * n * g;
        y += Math.round(Math.sin((dir * Math.PI) / 4)) * n * g;
        pts.push([x, y]);
        dir += rand(i * 13 + k) > 0.5 ? 1 : -1;
      }
      board.push(path(pts));
    }
    const fade = (x: number) => smooth(s.x - 130, s.x + 60, x);
    const wolf = new Path2D(WOLF_PATH + WOLF_CREST);

    return (t) => {
      const n = Math.floor(t / PERIOD);
      const u = t - n * PERIOD;
      const flow = flows[mod(n, flows.length)];
      const tone = accent;
      const bye = 1 - smooth(4.55, 4.95, u);
      const think = smooth(1.35, 1.6, u) * (1 - smooth(2.1, 2.7, u));

      ctx.lineJoin = "round";
      board.forEach((p, i) => {
        const a = fade(p.pts[1][0]);
        if (a <= 0) return;
        ctx.strokeStyle = rgba(wire, a * (dark ? 0.2 : 0.22));
        ctx.lineWidth = 1;
        trace(ctx, p);
        ctx.stroke();
        for (const e of [p.pts[0], p.pts[3]]) {
          ctx.beginPath();
          ctx.arc(e[0], e[1], 2.6, 0, 7);
          ctx.stroke();
        }
        if (i % 3 === 0) comet(ctx, p, mod(t * 60 + rand(i) * 900, 900), 46, accent, 1.4, a * 0.7);
      });

      const lit = (i: number) => (i === flow.from ? smooth(0, 0.35, u) * bye : flow.to.some(([k]) => k === i) ? smooth(3, 3.3, u) * bye : 0);
      links.forEach((tracks, i) =>
        tracks.forEach((p) => {
          ctx.strokeStyle = rgba(blend(wire, accent, lit(i)), 0.42 + 0.35 * lit(i));
          ctx.lineWidth = 1.4;
          trace(ctx, p);
          ctx.stroke();
        }),
      );
      links[flow.from].forEach((p, k) => {
        const q = clamp((u - 0.45 - k * 0.09) / 0.95);
        if (q > 0 && q < 1) comet(ctx, p, q * (p.len + 70), 70, tone, 2.6);
      });
      for (const [i] of flow.to)
        links[i].forEach((p, k) => {
          const q = clamp((u - 2.15 - k * 0.09) / 0.95);
          if (q > 0 && q < 1) {
            const back: Path = path([...p.pts].reverse());
            comet(ctx, back, q * (p.len + 70), 70, accent, 2.6);
          }
        });

      // chip
      const h = size / 2;
      for (let r = 0; r < 2; r++) {
        const q = clamp((u - 1.4 - r * 0.35) / 1.3);
        if (q <= 0 || q >= 1) continue;
        const e = h + out(q) * size * 0.5;
        box(ctx, cx - e, cy - e, e * 2, e * 2, 26 + e * 0.12);
        ctx.strokeStyle = rgba(tone, (1 - q) * 0.6);
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      ctx.strokeStyle = rgba(wire, 0.85);
      ctx.lineWidth = 2.4;
      ctx.lineCap = "butt";
      ctx.beginPath();
      for (let i = -4; i <= 4; i++) {
        const o = (i * size) / 11;
        ctx.moveTo(cx + o, cy - h - 9); ctx.lineTo(cx + o, cy - h);
        ctx.moveTo(cx + o, cy + h); ctx.lineTo(cx + o, cy + h + 9);
        ctx.moveTo(cx - h - 9, cy + o); ctx.lineTo(cx - h, cy + o);
        ctx.moveTo(cx + h, cy + o); ctx.lineTo(cx + h + 9, cy + o);
      }
      ctx.stroke();
      ctx.save();
      ctx.shadowColor = dark ? rgba(tone, 0.2 + think * 0.45) : rgba("#111312", 0.28);
      ctx.shadowBlur = 44;
      ctx.shadowOffsetY = dark ? 0 : 16;
      box(ctx, cx - h, cy - h, size, size, size * 0.15);
      const body = ctx.createLinearGradient(cx - h, cy - h, cx + h, cy + h);
      body.addColorStop(0, dark ? "#222726" : "#ffffff");
      body.addColorStop(1, dark ? "#0b0d0c" : "#e5e9e7");
      ctx.fillStyle = body;
      ctx.fill();
      ctx.restore();
      const rim = ctx.createConicGradient(t * 0.9, cx, cy);
      rim.addColorStop(0, rgba(hot, 1));
      rim.addColorStop(0.22, rgba(wire, 0.25));
      rim.addColorStop(0.5, rgba(tone, 0.9));
      rim.addColorStop(0.75, rgba(wire, 0.25));
      rim.addColorStop(1, rgba(hot, 1));
      ctx.strokeStyle = rim;
      ctx.lineWidth = 2;
      ctx.stroke();
      const d = size * 0.33;
      box(ctx, cx - d, cy - d, d * 2, d * 2, size * 0.08);
      ctx.fillStyle = dark ? "#070908" : "#111312";
      ctx.fill();
      ctx.save();
      const k = (size * 0.4) / 64;
      ctx.translate(cx - 32 * k, cy - 32 * k);
      ctx.scale(k, k);
      ctx.fillStyle = blend("#ffffff", dark ? tone : "#ffffff", think);
      ctx.fill(wolf, "evenodd");
      ctx.restore();

      pads.forEach((p, i) => {
        const on = lit(i);
        const bg = blend(panel, accent, on * (dark ? 0.22 : 0.12));
        box(ctx, p.x - 44, p.y - 17, 88, 34, 9);
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.strokeStyle = rgba(blend(wire, accent, on), 0.5 + on * 0.5);
        ctx.lineWidth = 1 + on * 0.6;
        ctx.stroke();
        ctx.font = `600 13px ${env.sans}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = ink;
        ctx.fillText(p.name, p.x, p.y + 0.5);
        const say = i === flow.from ? flow.say : flow.to.find(([x]) => x === i)?.[1];
        if (say && on > 0) {
          const up = i % 3 === 0 ? -1 : 1;
          pill(env, say, p.x, p.y + up * (34 + 6 * on), { bg: accent, fg: dark ? "#070908" : "#ffffff", alpha: on, h: 26, font: `500 12.5px ${env.sans}` });
        }
      });
    };
  },
};

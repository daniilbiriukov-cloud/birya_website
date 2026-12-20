import { NextResponse } from "next/server";
import { validateContact, type ContactPayload } from "@/lib/contact";

/**
 * Contact endpoint. Delivers enquiries through Resend (https://resend.com).
 * Required env: RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL (see .env.example).
 * If any is missing, responds 503 so the UI never pretends a message was sent.
 */

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>(); // best-effort, per server instance

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  let body: Partial<ContactPayload>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  // Honeypot + minimum fill time: quietly accept and discard likely bots.
  const tooFast = typeof body.startedAt === "number" && Date.now() - body.startedAt < 2500;
  if ((body.website && body.website.trim() !== "") || tooFast) {
    return NextResponse.json({ ok: true });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    return NextResponse.json({ error: "rate_limited", message: "Too many messages — please try again later." }, { status: 429 });
  }

  const errors = validateContact(body);
  if (Object.keys(errors).length) return NextResponse.json({ error: "validation", fields: errors }, { status: 422 });

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    return NextResponse.json(
      {
        error: "not_configured",
        message: "Email delivery is not configured on this deployment yet.",
      },
      { status: 503 },
    );
  }

  recent.push(now);
  hits.set(ip, recent);

  const p = body as ContactPayload;
  const rows: Array<[string, string | undefined]> = [
    ["Name", p.name],
    ["Company", p.company],
    ["Email", p.email],
    ["Category", p.category],
    ["Budget", p.budget],
    ["Timeline", p.timeline],
  ];
  const html = `
    <div style="font-family:Inter,Arial,sans-serif;color:#111">
      <h2 style="margin:0 0 16px">New project enquiry — ${escape(p.category)}</h2>
      <table cellpadding="6" style="border-collapse:collapse">
        ${rows
          .filter(([, v]) => v)
          .map(([k, v]) => `<tr><td style="color:#666">${k}</td><td><strong>${escape(String(v))}</strong></td></tr>`)
          .join("")}
      </table>
      <p style="white-space:pre-wrap;margin-top:20px;line-height:1.6">${escape(p.description)}</p>
    </div>`;

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: p.email,
        subject: `BIRYA enquiry · ${p.category} · ${p.name}`,
        html,
        text: rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${p.description}`,
      }),
    });
    if (!res.ok) {
      console.error("Resend error", res.status, await res.text().catch(() => ""));
      return NextResponse.json({ error: "delivery_failed", message: "The message could not be delivered." }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact delivery failed", err);
    return NextResponse.json({ error: "delivery_failed", message: "The message could not be delivered." }, { status: 502 });
  }
}

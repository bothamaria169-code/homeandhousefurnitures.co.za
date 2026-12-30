import "server-only";
import { getSettings } from "./db";
import { orderEta } from "./order-status";
import type { QuoteRequest } from "./quote-schema";
import { getShop } from "./shop";
import { site } from "./site";
import type { Order } from "./types";
import { money } from "./utils";

/** Sends through SMTP2GO's HTTP API. False when email is not configured. */
async function send(mail: { to: string; subject: string; text: string; html: string; replyTo?: string }): Promise<boolean> {
  const key = process.env.SMTP2GO_API_KEY;
  const sender = process.env.EMAIL_FROM;
  if (!key || !sender) return false;
  const res = await fetch("https://api.smtp2go.com/v3/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Smtp2go-Api-Key": key },
    body: JSON.stringify({
      sender, to: [mail.to], subject: mail.subject, text_body: mail.text, html_body: mail.html,
      ...(mail.replyTo ? { custom_headers: [{ header: "Reply-To", value: mail.replyTo }] } : {}),
    }),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  const body = (await res.json().catch(() => null)) as { data?: { succeeded?: number; error?: string } } | null;
  if (!res.ok || !body?.data?.succeeded) throw new Error(`SMTP2GO refused the email (${res.status}): ${body?.data?.error ?? "unknown reason"}`);
  return true;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function sendOrderConfirmation(o: Order): Promise<boolean> {
  if (!o.email) return false;
  const { collection, rules } = getShop();
  const collect = o.shipping_method === "collection";
  const arrival = collect ? `Collect from: ${collection || "address to be confirmed"}. ${orderEta(o, rules)}.` : `Estimated arrival: ${orderEta(o, rules)}`;
  const track = `${site.url}/track`;
  const line = (i: Order["items"][number]) => `${i.qty} x ${i.name} (${i.variant_label})`;
  const totals: [string, string][] = [
    ["Subtotal", money(o.subtotal)],
    ...(o.discount > 0 ? [["Discounts", `-${money(o.discount)}`] as [string, string]] : []),
    [collect ? "Collection" : "Delivery", o.shipping > 0 ? money(o.shipping) : "Free"],
    ["Total", money(o.total)],
  ];
  const row = (a: string, b: string) => `<tr><td style="padding:6px 0">${esc(a)}</td><td style="padding:6px 0;text-align:right;white-space:nowrap">${esc(b)}</td></tr>`;
  return send({
    to: o.email,
    subject: `Order ${o.order_number} confirmed`,
    text: [`Thanks for your order!`, `Order ${o.order_number}`, arrival, "",
      ...o.items.map((i) => `${line(i)}  ${money(i.unit_price * i.qty)}`), "", ...totals.map(([a, b]) => `${a}: ${b}`), "", `Track it: ${track}`].join("\n"),
    html: `<div style="font-family:Arial,sans-serif;color:#222;max-width:560px;margin:auto"><h1 style="background:#FF6A00;padding:20px;margin:0;font-size:22px">${esc(site.name)}</h1><div style="padding:20px"><h2>Thanks for your order!</h2><p>Order <b>${esc(o.order_number)}</b><br>${esc(arrival)}</p><table style="width:100%;border-collapse:collapse">${o.items.map((i) => row(line(i), money(i.unit_price * i.qty))).join("")}<tr><td colspan="2" style="border-top:1px solid #ddd"></td></tr>${totals.map(([a, b]) => row(a, b)).join("")}</table><p><a href="${track}" style="display:inline-block;background:#222;color:#fff;padding:12px 22px;border-radius:24px;text-decoration:none">Track your order</a></p></div></div>`,
  });
}

/** Set under Admin > Settings. The server setting is the fallback until then. */
const teamEmail = () => getSettings()?.notifyEmail || process.env.SUPPORT_EMAIL;

export async function sendSupportMessage(m: { email: string; topic: string; message: string }): Promise<boolean> {
  const to = teamEmail();
  if (!to) return false;
  return send({
    to, replyTo: m.email, subject: `${m.topic} question from the website`,
    text: `From: ${m.email}\n\n${m.message}`,
    html: `<p>From: ${esc(m.email)}</p><p style="white-space:pre-wrap">${esc(m.message)}</p>`,
  });
}

export function quoteLines(q: QuoteRequest): [string, string][] {
  return [
    ["For", q.kind], ["Name", q.name], ...(q.company ? [["Company", q.company] as [string, string]] : []),
    ["Email", q.email], ["Phone", q.phone], ["Delivery", q.delivery === "Deliver to me" ? `Deliver to ${q.area}` : q.delivery],
    ...q.items.map((i): [string, string] => [`${i.qty} x`, i.what]), ...(q.notes ? [["Notes", q.notes] as [string, string]] : []),
  ];
}
export async function sendQuoteRequest(q: QuoteRequest): Promise<boolean> {
  const to = teamEmail();
  if (!to) return false;
  const rows = quoteLines(q);
  return send({
    to, replyTo: q.email, subject: `Quote request: ${q.kind}, ${q.name.replace(/\s+/g, " ")}`,
    text: rows.map(([a, b]) => `${a}: ${b}`).join("\n"),
    html: `<table style="font-family:Arial,sans-serif">${rows.map(([a, b]) => `<tr><td style="padding:4px 16px 4px 0;vertical-align:top"><b>${esc(a)}</b></td><td style="white-space:pre-wrap">${esc(b)}</td></tr>`).join("")}</table>`,
  });
}

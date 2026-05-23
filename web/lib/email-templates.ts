// Hand-rolled HTML templates. Plain inline CSS for max client compatibility.
// Each template returns { subject, html, text }.
import { carrierName, trackingUrl } from "./carriers";

const BRAND = "PRESSROOM CO.";
const BRAND_HEX = "#FF4A1C";

function fmt(cents: number, currency: string) {
  return `${currency.toUpperCase()} ${(cents / 100).toFixed(2)}`;
}

function shell(inner: string, preheader = "") {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#F2EBDC;font-family:'Helvetica Neue',Arial,sans-serif;color:#14110D;">
<span style="display:none;opacity:0;max-height:0;overflow:hidden">${preheader}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F2EBDC;padding:32px 16px;">
  <tr><td align="center">
    <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border:2px solid #14110D;">
      <tr><td style="padding:18px 24px;background:#14110D;color:#F2EBDC;font-family:'Courier New',monospace;font-size:12px;letter-spacing:0.18em;text-transform:uppercase;">${BRAND}</td></tr>
      <tr><td style="padding:24px;">${inner}</td></tr>
      <tr><td style="padding:14px 24px;background:#F2EBDC;font-family:'Courier New',monospace;font-size:10px;letter-spacing:0.14em;color:#6B6258;text-transform:uppercase;text-align:center;">© ${BRAND} · Made in your browser</td></tr>
    </table>
  </td></tr>
</table></body></html>`;
}

type OrderLite = {
  id: string;
  email: string | null;
  name: string | null;
  shipping: { name?: string | null; address?: { line1?: string; line2?: string; city?: string; state?: string; postal_code?: string; country?: string } } | null;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  currency: string;
  tracking_carrier: string | null;
  tracking_number: string | null;
};

type ItemLite = {
  product_name: string;
  color: string;
  size: string;
  qty: number;
  custom: boolean;
  blank_price_cents: number;
  design_price_cents: number;
  line_total_cents: number;
};

function itemsTable(items: ItemLite[], currency: string) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:16px 0;">
    ${items.map(i => `
      <tr><td style="padding:10px 0;border-bottom:1px solid #E8DEC6;">
        <div style="font-weight:700;font-size:14px;">${i.product_name}${i.custom ? ' <span style="color:'+BRAND_HEX+';font-size:10px;">CUSTOM</span>' : ''}</div>
        <div style="font-family:'Courier New',monospace;font-size:11px;color:#6B6258;margin-top:2px;">QTY ${i.qty} · ${i.size} · ${i.color}</div>
      </td><td align="right" style="padding:10px 0;border-bottom:1px solid #E8DEC6;font-variant-numeric:tabular-nums;">
        ${fmt(i.line_total_cents, currency)}
      </td></tr>`).join("")}
  </table>`;
}

function shippingBlock(o: OrderLite) {
  if (!o.shipping?.address) return "";
  const a = o.shipping.address;
  const lines = [a.line1, a.line2, [a.city, a.state, a.postal_code].filter(Boolean).join(" "), a.country].filter(Boolean);
  return `<div style="margin-top:16px;padding-top:16px;border-top:1px solid #E8DEC6;">
    <div style="font-family:'Courier New',monospace;font-size:10px;color:#6B6258;letter-spacing:0.12em;text-transform:uppercase;">SHIP TO</div>
    <div style="font-size:13px;margin-top:6px;line-height:1.5;">${o.shipping.name || o.name || ""}<br>${lines.join("<br>")}</div>
  </div>`;
}

function totals(o: OrderLite) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td style="font-size:12px;color:#6B6258;">Subtotal</td><td align="right" style="font-variant-numeric:tabular-nums;">${fmt(o.subtotal_cents, o.currency)}</td></tr>
    ${o.shipping_cents > 0 ? `<tr><td style="font-size:12px;color:#6B6258;">Shipping</td><td align="right" style="font-variant-numeric:tabular-nums;">${fmt(o.shipping_cents, o.currency)}</td></tr>` : ""}
    <tr><td style="padding-top:8px;border-top:2px solid #14110D;font-weight:700;font-size:16px;">Total</td><td align="right" style="padding-top:8px;border-top:2px solid #14110D;font-weight:700;font-variant-numeric:tabular-nums;font-size:16px;">${fmt(o.total_cents, o.currency)}</td></tr>
  </table>`;
}

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:${BRAND_HEX};color:#fff;padding:12px 22px;text-decoration:none;font-family:'Courier New',monospace;font-size:13px;letter-spacing:0.12em;text-transform:uppercase;border:2px solid #14110D;">${label}</a>`;
}

// ── 1. Customer receipt + order received ────────────────────────────────
export function customerOrderReceived(o: OrderLite, items: ItemLite[], orderUrl: string) {
  const subject = `Order ${o.id.toUpperCase()} received · ${BRAND}`;
  const html = shell(`
    <h1 style="margin:0 0 4px;font-size:28px;">Thanks${o.name ? `, ${o.name.split(" ")[0]}` : ""}!</h1>
    <div style="font-family:'Courier New',monospace;font-size:11px;color:#6B6258;letter-spacing:0.12em;">// ORDER · ${o.id.toUpperCase()}</div>
    <p style="font-size:14px;line-height:1.6;margin:14px 0;">We&apos;ve received your order and we&apos;re queueing it up. You&apos;ll get another email the moment we start preparing it.</p>
    ${itemsTable(items, o.currency)}
    ${totals(o)}
    ${shippingBlock(o)}
    <div style="margin-top:24px;">${button(orderUrl, "VIEW ORDER")}</div>
    <p style="font-size:12px;color:#6B6258;margin-top:24px;">Questions? Reply to this email.</p>
  `, `Order ${o.id} received · ${fmt(o.total_cents, o.currency)}`);
  const text = `Thanks for your order ${o.id}.\nTotal: ${fmt(o.total_cents, o.currency)}\nView: ${orderUrl}`;
  return { subject, html, text };
}

// ── 2. Admin notification on paid ───────────────────────────────────────
export function adminNewOrder(o: OrderLite, items: ItemLite[], adminUrl: string) {
  const subject = `🟢 New paid order ${o.id.toUpperCase()} · ${fmt(o.total_cents, o.currency)}`;
  const html = shell(`
    <h1 style="margin:0 0 4px;font-size:24px;">New paid order</h1>
    <div style="font-family:'Courier New',monospace;font-size:11px;color:#6B6258;letter-spacing:0.12em;">// ${o.id.toUpperCase()} · ${o.email ?? "no email"}</div>
    ${itemsTable(items, o.currency)}
    ${totals(o)}
    ${shippingBlock(o)}
    <div style="margin-top:24px;">${button(adminUrl, "OPEN IN ADMIN")}</div>
    <p style="font-size:12px;color:#6B6258;margin-top:16px;">Download print files + mark preparing/dispatched from the admin page.</p>
  `, `New paid order ${o.id}`);
  return { subject, html, text: `New paid order ${o.id}\n${adminUrl}` };
}

// ── 3. Order preparing ──────────────────────────────────────────────────
export function customerPreparing(o: OrderLite, orderUrl: string) {
  const subject = `Your order is being prepared · ${BRAND}`;
  const html = shell(`
    <h1 style="margin:0 0 4px;font-size:28px;">In the press.</h1>
    <div style="font-family:'Courier New',monospace;font-size:11px;color:#6B6258;letter-spacing:0.12em;">// ORDER · ${o.id.toUpperCase()}</div>
    <p style="font-size:14px;line-height:1.6;margin:14px 0;">We&apos;ve started preparing your order. It should be ready to ship in 1–2 days. You&apos;ll get the tracking number once it&apos;s out the door.</p>
    <div style="margin-top:18px;">${button(orderUrl, "VIEW ORDER")}</div>
  `, `Order ${o.id} is being prepared`);
  return { subject, html, text: `Your order ${o.id} is being prepared. Ready to ship in 1-2 days.\n${orderUrl}` };
}

// ── 4. Order dispatched ─────────────────────────────────────────────────
export function customerDispatched(o: OrderLite, orderUrl: string) {
  const t = trackingUrl(o.tracking_carrier, o.tracking_number);
  const c = carrierName(o.tracking_carrier);
  const subject = `Your order is on the way · ${BRAND}`;
  const html = shell(`
    <h1 style="margin:0 0 4px;font-size:28px;">Shipped.</h1>
    <div style="font-family:'Courier New',monospace;font-size:11px;color:#6B6258;letter-spacing:0.12em;">// ORDER · ${o.id.toUpperCase()}</div>
    <div style="margin:18px 0;padding:14px;background:#F2EBDC;border:2px solid #14110D;">
      <div style="font-family:'Courier New',monospace;font-size:10px;color:#6B6258;letter-spacing:0.12em;text-transform:uppercase;">${c}</div>
      <div style="font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;margin-top:4px;">${o.tracking_number ?? ""}</div>
      ${t ? `<div style="margin-top:12px;">${button(t, "TRACK PARCEL")}</div>` : ""}
    </div>
    <div>${button(orderUrl, "VIEW ORDER")}</div>
  `, `Shipped: ${o.tracking_number ?? ""} (${c})`);
  return { subject, html, text: `Shipped via ${c}. Tracking: ${o.tracking_number ?? ""}\n${t ?? orderUrl}` };
}

// ── 5. Order completed + feedback ───────────────────────────────────────
export function customerCompleted(o: OrderLite, orderUrl: string, feedbackUrl?: string) {
  const subject = `Order complete · ${BRAND}`;
  const fb = feedbackUrl ?? `mailto:${process.env.EMAIL_FROM ?? "hello@pressroom.co"}?subject=Order%20${o.id}%20feedback`;
  const html = shell(`
    <h1 style="margin:0 0 4px;font-size:28px;">Delivered.</h1>
    <div style="font-family:'Courier New',monospace;font-size:11px;color:#6B6258;letter-spacing:0.12em;">// ORDER · ${o.id.toUpperCase()}</div>
    <p style="font-size:14px;line-height:1.6;margin:14px 0;">Your order is marked complete. Hope it landed clean — we sweat the print, the cotton, and the small stuff.</p>
    <p style="font-size:14px;line-height:1.6;">Anything off? Reply to this email or hit the button below. We&apos;ll make it right.</p>
    <div style="margin-top:18px;display:flex;gap:8px;">
      ${button(fb, "REPORT AN ISSUE")}
    </div>
    <div style="margin-top:12px;"><a href="${orderUrl}" style="font-size:12px;color:#6B6258;">View order details</a></div>
  `, `Order ${o.id} delivered`);
  return { subject, html, text: `Order ${o.id} delivered. Issues? Reply to this email.` };
}

// Server-only helpers for status transitions. Each function:
//   - validates current status
//   - updates the order row
//   - sends customer + admin emails as appropriate
// Throws on invalid transitions; callers should map to HTTP errors.
import { getSupabaseAdmin } from "./supabase-server";
import { sendEmail } from "./email";
import {
  customerOrderReceived, adminNewOrder, customerPreparing,
  customerDispatched, customerCompleted,
} from "./email-templates";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyOrder = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyItem  = any;

export async function loadOrder(id: string): Promise<{ order: AnyOrder; items: AnyItem[] } | null> {
  const sb = getSupabaseAdmin();
  const { data: order } = await sb.from("orders").select("*").eq("id", id).maybeSingle();
  if (!order) return null;
  const { data: items } = await sb.from("order_items").select("*").eq("order_id", id).order("sort_order");
  return { order, items: items ?? [] };
}

function customerOrderUrl(o: AnyOrder) {
  return `${SITE}/orders/${o.id}?t=${o.access_token}`;
}
function adminOrderUrl(o: AnyOrder) {
  return `${SITE}/admin/orders/${o.id}`;
}

async function adminEmails(): Promise<string[]> {
  const sb = getSupabaseAdmin();
  const { data, error } = await sb.rpc("admin_emails");
  if (error || !data) return [];
  return (data as { email: string }[]).map(r => r.email).filter(Boolean);
}

// Called by the Stripe webhook AFTER markOrderPaid commits the row update.
export async function onOrderPaid(id: string) {
  const r = await loadOrder(id);
  if (!r) return;
  const { order, items } = r;
  if (order.email) {
    const t = customerOrderReceived(order, items, customerOrderUrl(order));
    await sendEmail({ to: order.email, subject: t.subject, html: t.html, text: t.text });
  }
  const admins = await adminEmails();
  if (admins.length > 0) {
    const t = adminNewOrder(order, items, adminOrderUrl(order));
    await sendEmail({ to: admins, subject: t.subject, html: t.html, text: t.text });
  }
}

const ALLOWED_PREPARE  = new Set(["paid"]);
const ALLOWED_DISPATCH = new Set(["paid", "preparing"]);
const ALLOWED_COMPLETE = new Set(["dispatched"]);

export async function markPreparing(id: string) {
  const sb = getSupabaseAdmin();
  const r = await loadOrder(id);
  if (!r) throw new Error("Order not found");
  if (!ALLOWED_PREPARE.has(r.order.status)) throw new Error(`Cannot prepare a ${r.order.status} order`);
  const { error } = await sb.from("orders").update({ status: "preparing", prepared_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
  if (r.order.email) {
    const t = customerPreparing({ ...r.order, status: "preparing" }, customerOrderUrl(r.order));
    await sendEmail({ to: r.order.email, subject: t.subject, html: t.html, text: t.text });
  }
}

export async function markDispatched(id: string, carrier: string, number: string) {
  if (!carrier || !number) throw new Error("carrier and tracking number required");
  const sb = getSupabaseAdmin();
  const r = await loadOrder(id);
  if (!r) throw new Error("Order not found");
  if (!ALLOWED_DISPATCH.has(r.order.status)) throw new Error(`Cannot dispatch a ${r.order.status} order`);
  const { error } = await sb.from("orders").update({
    status: "dispatched",
    tracking_carrier: carrier,
    tracking_number: number,
    dispatched_at: new Date().toISOString(),
  }).eq("id", id);
  if (error) throw error;
  if (r.order.email) {
    const merged = { ...r.order, tracking_carrier: carrier, tracking_number: number, status: "dispatched" };
    const t = customerDispatched(merged, customerOrderUrl(r.order));
    await sendEmail({ to: r.order.email, subject: t.subject, html: t.html, text: t.text });
  }
}

export async function markCompleted(id: string) {
  const sb = getSupabaseAdmin();
  const r = await loadOrder(id);
  if (!r) throw new Error("Order not found");
  if (!ALLOWED_COMPLETE.has(r.order.status)) throw new Error(`Cannot complete a ${r.order.status} order`);
  const { error } = await sb.from("orders").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
  if (r.order.email) {
    const t = customerCompleted({ ...r.order, status: "completed" }, customerOrderUrl(r.order));
    await sendEmail({ to: r.order.email, subject: t.subject, html: t.html, text: t.text });
  }
}

// Cron: complete orders dispatched >= 14 days ago that haven't been manually completed.
export async function autoCompleteStaleOrders(): Promise<{ completed: string[] }> {
  const sb = getSupabaseAdmin();
  const cutoff = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await sb
    .from("orders")
    .select("id")
    .eq("status", "dispatched")
    .lt("dispatched_at", cutoff);
  const ids = (data ?? []).map((r: { id: string }) => r.id);
  for (const id of ids) {
    try { await markCompleted(id); } catch (e) { console.error("[auto-complete]", id, e); }
  }
  return { completed: ids };
}

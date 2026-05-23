import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase-server";
import { onOrderPaid } from "@/lib/order-actions";

export const runtime = "nodejs";
// Stripe needs the raw request body to verify the signature.
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });

  const sig = req.headers.get("stripe-signature");
  if (!sig) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  const raw = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, sig, secret);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "bad signature";
    return NextResponse.json({ error: `Signature verification failed: ${msg}` }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
      const session = event.data.object as Stripe.Checkout.Session;
      await markOrderPaid(session);
    } else if (event.type === "checkout.session.expired") {
      const session = event.data.object as Stripe.Checkout.Session;
      const order_id = session.metadata?.order_id;
      if (order_id) {
        const sb = getSupabaseAdmin();
        await sb.from("orders").update({ status: "canceled" }).eq("id", order_id).eq("status", "pending");
      }
    }
    return NextResponse.json({ received: true });
  } catch (e) {
    console.error("[webhook handler]", e);
    return NextResponse.json({ error: "handler failed" }, { status: 500 });
  }
}

async function markOrderPaid(session: Stripe.Checkout.Session) {
  const order_id = session.metadata?.order_id;
  if (!order_id) {
    console.warn("[webhook] checkout session missing order_id metadata", session.id);
    return;
  }
  const sb = getSupabaseAdmin();
  const shipping = session.collected_information?.shipping_details ?? null;
  const { error } = await sb.from("orders").update({
    status: "paid",
    stripe_session_id: session.id,
    email: session.customer_details?.email ?? null,
    name:  session.customer_details?.name ?? shipping?.name ?? null,
    shipping: shipping ? {
      name: shipping.name,
      address: shipping.address,
    } : null,
    shipping_cents: session.shipping_cost?.amount_total ?? 0,
    total_cents:    session.amount_total ?? null,
    currency:       (session.currency ?? "sgd").toLowerCase(),
    paid_at: new Date().toISOString(),
  }).eq("id", order_id);
  if (error) throw error;
  // Customer receipt + admin notification.
  try { await onOrderPaid(order_id); } catch (e) { console.error("[webhook email]", e); }
}

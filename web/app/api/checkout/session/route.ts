import { NextRequest, NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase-server";
import type { CartItem } from "@/lib/data";

export const runtime = "nodejs";

type Body = {
  cart: CartItem[];
  session_id?: string;   // anonymous browser session UUID, for order tracking
};

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

function shortOrderId() {
  const rand = Math.random().toString(36).slice(2, 10);
  return `ord_${Date.now().toString(36)}${rand}`.slice(0, 24);
}

export async function POST(req: NextRequest) {
  try {
    const { cart, session_id } = (await req.json()) as Body;
    if (!Array.isArray(cart) || cart.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    const sb = getSupabaseAdmin();

    // Pull authoritative product data so we don't trust client prices.
    const productIds = Array.from(new Set(cart.map(i => i.product?.id).filter(Boolean)));
    const { data: dbProducts, error: pErr } = await sb
      .from("products")
      .select("id, name, price, garment")
      .in("id", productIds);
    if (pErr) throw pErr;
    const byId = new Map<string, { id: string; name: string; price: number; garment: string }>();
    for (const p of dbProducts ?? []) byId.set(p.id, p);

    // Resolve each line: blank price from DB, design price from client snapshot
    // (already committed at add-to-cart time, so we trust the cents value).
    let subtotal_cents = 0;
    const items = cart.map((ci, idx) => {
      const dbP = byId.get(ci.product.id);
      if (!dbP) throw new Error(`Unknown product ${ci.product.id}`);
      const blank_price_cents  = Math.round(dbP.price * 100);
      const design_price_cents = Math.max(0, Number(ci.design_price_cents ?? 0));
      const line_total_cents   = (blank_price_cents + design_price_cents) * ci.qty;
      subtotal_cents += line_total_cents;
      return {
        product_id: dbP.id,
        product_name: dbP.name,
        garment: dbP.garment,
        color: ci.color,
        size: ci.size,
        qty: ci.qty,
        custom: !!ci.custom,
        design: (ci.design ?? null) as object | null,
        blank_price_cents,
        design_price_cents,
        line_total_cents,
        sort_order: idx,
      };
    });

    const order_id = shortOrderId();

    // Pre-create a pending order. The webhook flips it to 'paid' once Stripe
    // confirms. Abandoned checkouts leave a pending row (clean up later).
    const { error: oErr } = await sb.from("orders").insert({
      id: order_id,
      session_id: session_id || null,
      status: "pending",
      subtotal_cents,
      shipping_cents: 0,
      total_cents: subtotal_cents,
      currency: "sgd",
    });
    if (oErr) throw oErr;
    const { error: iErr } = await sb.from("order_items").insert(
      items.map(i => ({ ...i, order_id })),
    );
    if (iErr) throw iErr;

    // Build Stripe line items. Each cart line = one Stripe price_data line.
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      currency: "sgd",
      line_items: items.map(i => ({
        quantity: i.qty,
        price_data: {
          currency: "sgd",
          unit_amount: i.blank_price_cents + i.design_price_cents,
          product_data: {
            name: i.product_name + (i.custom ? " (custom)" : ""),
            description: `${i.color} · size ${i.size}${i.custom ? " · custom design" : ""}`,
            metadata: { product_id: i.product_id },
          },
        },
      })),
      shipping_address_collection: { allowed_countries: ["SG", "MY", "ID", "TH", "PH", "VN", "AU", "US", "GB"] },
      success_url: `${SITE}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:  `${SITE}/checkout/canceled?order=${order_id}`,
      metadata: { order_id },
    });

    return NextResponse.json({ url: session.url, order_id });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Checkout failed";
    console.error("[checkout]", e);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

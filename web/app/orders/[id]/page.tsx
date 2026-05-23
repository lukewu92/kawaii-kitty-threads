import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabaseAdmin } from "@/lib/supabase-server";
import { trackingUrl, carrierName } from "@/lib/carriers";

export const dynamic = "force-dynamic";

type Search = { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> };

const STEPS = ["paid", "preparing", "dispatched", "completed"] as const;

export default async function CustomerOrderPage({ params, searchParams }: Search) {
  const { id } = await params;
  const { t } = await searchParams;
  if (!t) notFound();

  const sb = getSupabaseAdmin();
  const { data: order } = await sb
    .from("orders")
    .select("id, status, email, name, shipping, subtotal_cents, shipping_cents, total_cents, currency, tracking_number, tracking_carrier, created_at, paid_at, prepared_at, dispatched_at, completed_at, access_token")
    .eq("id", id)
    .maybeSingle();
  if (!order || order.access_token !== t) notFound();

  const { data: items } = await sb.from("order_items").select("*").eq("order_id", id).order("sort_order");
  const fmt = (c: number) => `${order.currency.toUpperCase()} ${(c / 100).toFixed(2)}`;
  const tUrl = trackingUrl(order.tracking_carrier, order.tracking_number);
  const stepIdx = STEPS.indexOf(order.status as typeof STEPS[number]);
  const isCanceled = order.status === "canceled" || order.status === "refunded";

  return (
    <div className="container container--wide" style={{ paddingTop: 32, paddingBottom: 80 }}>
      <div className="eyebrow mb-2">// ORDER · {order.id.toUpperCase()}</div>
      <h1 className="display" style={{ fontSize: "clamp(48px, 7vw, 96px)", margin: 0, lineHeight: 1, marginBottom: 24 }}>
        YOUR ORDER.
      </h1>

      {/* Status timeline */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, marginBottom: 32 }}>
        {STEPS.map((s, i) => {
          const reached = !isCanceled && i <= stepIdx;
          return (
            <div key={s} style={{ padding: 12, border: "var(--bw) solid var(--ink)", background: reached ? "var(--ink)" : "var(--paper)", color: reached ? "var(--paper)" : "var(--ink)" }}>
              <div className="mono" style={{ fontSize: 10, opacity: 0.7 }}>STEP {i + 1}</div>
              <div className="display" style={{ fontSize: 16, marginTop: 2 }}>{s.toUpperCase()}</div>
            </div>
          );
        })}
      </div>

      {isCanceled && (
        <div style={{ padding: 14, border: "var(--bw) solid var(--brand)", color: "var(--brand)", marginBottom: 24 }} className="mono">
          THIS ORDER WAS {order.status.toUpperCase()}.
        </div>
      )}

      {order.tracking_number && (
        <div style={{ padding: 18, border: "var(--bw) solid var(--ink)", marginBottom: 24, background: "var(--paper-2)" }}>
          <div className="mono fg-muted" style={{ fontSize: 11, letterSpacing: "0.12em" }}>SHIPPED VIA {carrierName(order.tracking_carrier).toUpperCase()}</div>
          <div className="display" style={{ fontSize: 24, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>{order.tracking_number}</div>
          {tUrl && <a href={tUrl} target="_blank" rel="noopener" className="btn btn--primary btn--sm" style={{ marginTop: 12, textDecoration: "none" }}>TRACK PARCEL →</a>}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24 }}>
        <div>
          {(items ?? []).map(item => (
            <div key={item.id} style={{ padding: 16, border: "var(--bw) solid var(--ink)", marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div>
                  <div className="display" style={{ fontSize: 20 }}>{item.product_name}</div>
                  <div className="mono fg-muted" style={{ fontSize: 11, marginTop: 4 }}>
                    QTY {item.qty} · {item.size} · {item.color}{item.custom && " · CUSTOM"}
                  </div>
                </div>
                <div className="display" style={{ fontSize: 18 }}>{fmt(item.line_total_cents)}</div>
              </div>
            </div>
          ))}
        </div>

        <aside style={{ padding: 18, border: "var(--bw) solid var(--ink)", alignSelf: "start", background: "var(--paper)" }}>
          <div className="eyebrow mb-2">// SUMMARY</div>
          <table style={{ width: "100%", marginTop: 10 }}>
            <tbody>
              <tr><td className="mono fg-muted" style={{ fontSize: 12 }}>Subtotal</td><td align="right" style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(order.subtotal_cents)}</td></tr>
              {order.shipping_cents > 0 && <tr><td className="mono fg-muted" style={{ fontSize: 12 }}>Shipping</td><td align="right" style={{ fontVariantNumeric: "tabular-nums" }}>{fmt(order.shipping_cents)}</td></tr>}
              <tr><td className="display" style={{ fontSize: 16, paddingTop: 10, borderTop: "var(--bw) solid var(--ink)" }}>Total</td><td align="right" className="display" style={{ fontSize: 16, paddingTop: 10, borderTop: "var(--bw) solid var(--ink)", fontVariantNumeric: "tabular-nums" }}>{fmt(order.total_cents)}</td></tr>
            </tbody>
          </table>
          {order.shipping?.address && (
            <>
              <div className="eyebrow mb-2" style={{ marginTop: 18 }}>// SHIP TO</div>
              <div className="mono" style={{ fontSize: 12, lineHeight: 1.5 }}>
                {order.shipping.name || order.name}<br/>
                {[order.shipping.address.line1, order.shipping.address.line2, [order.shipping.address.city, order.shipping.address.state, order.shipping.address.postal_code].filter(Boolean).join(" "), order.shipping.address.country].filter(Boolean).join("\n").split("\n").map((line: string, i: number) => <span key={i}>{line}<br/></span>)}
              </div>
            </>
          )}
        </aside>
      </div>

      <div style={{ marginTop: 40, display: "flex", gap: 12 }}>
        <Link href="/catalog" className="btn btn--primary btn--lg" style={{ textDecoration: "none" }}>KEEP SHOPPING</Link>
        <Link href="/"        className="btn btn--lg"             style={{ textDecoration: "none" }}>HOME</Link>
      </div>
    </div>
  );
}

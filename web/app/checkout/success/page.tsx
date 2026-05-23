import Link from "next/link";
import { getSupabaseAdmin } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

type Search = { searchParams: Promise<{ session_id?: string }> };

export default async function CheckoutSuccess({ searchParams }: Search) {
  const { session_id } = await searchParams;
  const sb = getSupabaseAdmin();
  let order: { id: string; status: string; total_cents: number; currency: string; email: string | null } | null = null;
  if (session_id) {
    const { data } = await sb
      .from("orders")
      .select("id, status, total_cents, currency, email")
      .eq("stripe_session_id", session_id)
      .maybeSingle();
    order = data ?? null;
  }

  return (
    <div className="container container--wide" style={{ paddingTop: 60, paddingBottom: 100, textAlign: "center" }}>
      <div className="eyebrow mb-2">// CHECKOUT · COMPLETE</div>
      <h1 className="display" style={{ fontSize: "clamp(56px, 8vw, 120px)", margin: 0, lineHeight: 1 }}>
        ORDER <em style={{ color: "var(--brand)", fontStyle: "normal" }}>PLACED.</em>
      </h1>

      {order ? (
        <div style={{ marginTop: 24, display: "grid", gap: 8 }}>
          <div className="mono">ORDER #{order.id}</div>
          {order.email && <div className="mono fg-muted">Receipt sent to {order.email}</div>}
          <div className="display" style={{ fontSize: 32, marginTop: 8 }}>
            {order.currency.toUpperCase()} {(order.total_cents / 100).toFixed(2)}
          </div>
          {order.status === "pending" && (
            <div className="mono fg-muted" style={{ marginTop: 12 }}>
              Confirming payment… this updates automatically once Stripe finishes processing.
            </div>
          )}
        </div>
      ) : (
        <div className="mono fg-muted" style={{ marginTop: 24 }}>
          We&apos;re processing your payment. You&apos;ll receive a receipt by email shortly.
        </div>
      )}

      <div style={{ marginTop: 40, display: "flex", gap: 12, justifyContent: "center" }}>
        <Link href="/catalog" className="btn btn--primary btn--lg" style={{ textDecoration: "none" }}>KEEP SHOPPING</Link>
        <Link href="/"        className="btn btn--lg"             style={{ textDecoration: "none" }}>HOME</Link>
      </div>
    </div>
  );
}

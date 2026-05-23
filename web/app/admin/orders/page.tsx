"use client";
import { useState } from "react";
import Link from "next/link";
import { useOrders } from "@/lib/orders-queries";

const STATUS_TABS = ["all", "paid", "fulfilled", "pending", "canceled", "refunded"] as const;

export default function AdminOrdersPage() {
  const [tab, setTab] = useState<(typeof STATUS_TABS)[number]>("paid");
  const { data: orders = [], isLoading } = useOrders(tab === "all" ? undefined : tab);

  return (
    <div className="container container--wide" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <div className="eyebrow mb-2">// ADMIN · ORDERS</div>
      <h1 className="display" style={{ fontSize: 48, margin: 0, lineHeight: 1, marginBottom: 24 }}>ORDERS</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {STATUS_TABS.map(s => (
          <button key={s} className="chip" aria-pressed={tab === s} onClick={() => setTab(s)}>
            {s.toUpperCase()}
          </button>
        ))}
      </div>

      {isLoading && <div className="mono fg-muted">Loading…</div>}
      {!isLoading && orders.length === 0 && (
        <div className="mono fg-muted" style={{ padding: 24, border: "var(--bw) dashed var(--ink)", textAlign: "center" }}>
          No orders.
        </div>
      )}

      {orders.length > 0 && (
        <div style={{ border: "var(--bw) solid var(--ink)", borderRadius: 4, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "180px 1fr 1fr 120px 120px 80px", padding: "10px 14px", background: "var(--paper-2)", borderBottom: "var(--bw) solid var(--ink)", fontFamily: "var(--f-mono)", fontSize: 11, letterSpacing: "0.12em" }}>
            <span>ORDER</span><span>EMAIL</span><span>NAME</span><span>STATUS</span><span style={{ textAlign: "right" }}>TOTAL</span><span></span>
          </div>
          {orders.map(o => (
            <div key={o.id} style={{ display: "grid", gridTemplateColumns: "180px 1fr 1fr 120px 120px 80px", padding: "12px 14px", borderBottom: "1px solid var(--line-soft)", alignItems: "center" }}>
              <span className="mono" style={{ fontSize: 11 }}>{o.id}</span>
              <span className="mono" style={{ fontSize: 12 }}>{o.email ?? "—"}</span>
              <span style={{ fontSize: 13 }}>{o.name ?? "—"}</span>
              <span className="mono" style={{ fontSize: 11, color: o.status === "paid" ? "var(--brand)" : "var(--muted)" }}>
                {o.status.toUpperCase()}
              </span>
              <span className="mono" style={{ textAlign: "right", fontVariantNumeric: "tabular-nums" }}>
                {o.currency.toUpperCase()} {(o.total_cents / 100).toFixed(2)}
              </span>
              <Link href={`/admin/orders/${o.id}`} className="btn btn--sm" style={{ justifyContent: "center", textDecoration: "none" }}>OPEN</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

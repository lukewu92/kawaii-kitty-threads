"use client";
import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { useOrder } from "@/lib/orders-queries";
import { useGarmentViews } from "@/lib/queries";
import { getSupabase } from "@/lib/supabase";
import { exportAllViews, triggerDownloadZip } from "@/lib/export";
import { CARRIERS, trackingUrl, carrierName } from "@/lib/carriers";
import type { Layer, GarmentKind } from "@/lib/data";

async function authedFetch(path: string, init?: RequestInit) {
  const sb = getSupabase();
  const { data: { session } } = sb ? await sb.auth.getSession() : { data: { session: null } };
  return fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
}

const WORKFLOW = ["paid", "preparing", "dispatched", "completed"] as const;

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading } = useOrder(id);
  const { data: allGarmentViews = [] } = useGarmentViews();
  const qc = useQueryClient();
  const [exportingItem, setExportingItem] = useState<number | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [carrier, setCarrier] = useState("spx");
  const [trackingNo, setTrackingNo] = useState("");
  const [err, setErr] = useState<string | null>(null);

  async function runAction(action: "prepare" | "dispatch" | "complete", body?: object) {
    setBusy(action); setErr(null);
    try {
      const res = await authedFetch(`/api/orders/${id}/${action}`, { method: "POST", body: body ? JSON.stringify(body) : undefined });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || `${action} failed`);
      qc.invalidateQueries({ queryKey: ["order", id] });
      qc.invalidateQueries({ queryKey: ["orders"] });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally { setBusy(null); }
  }

  async function downloadItemFiles(idx: number, item: { product_id: string; garment: string; design: Record<string, unknown> | null; color: string }) {
    setExportingItem(idx);
    try {
      const views = allGarmentViews.filter(v => v.garment_id === item.garment);
      const layersByView = (item.design ?? {}) as Record<string, Layer[]>;
      const ctx = { garment: item.garment as GarmentKind, garmentColor: item.color };

      // Run all three exporters in parallel, then bundle the results into a
      // single zip with one subfolder per mode so the printer can grab what
      // they need at a glance.
      const [mockup, design, print] = await Promise.all([
        exportAllViews("mockup", layersByView, views, ctx, { dpi: 150 }),
        exportAllViews("design", layersByView, views, ctx, { dpi: 300 }),
        exportAllViews("print",  layersByView, views, ctx, { dpi: 300 }),
      ]);
      const total = mockup.length + design.length + print.length;
      if (total === 0) { alert("No layers on this item."); return; }

      const allFiles = [
        ...mockup.map(f => ({ ...f, filename: `mockup/${f.filename}` })),
        ...design.map(f => ({ ...f, filename: `design-uncropped/${f.filename}` })),
        ...print .map(f => ({ ...f, filename: `print-ready/${f.filename}` })),
      ];
      triggerDownloadZip(allFiles, `${id}_item${idx + 1}_all-files.zip`);
    } finally {
      setExportingItem(null);
    }
  }

  if (isLoading) return <div style={{ padding: 40, fontFamily: "var(--f-mono)" }}>Loading…</div>;
  if (!data)     return <div style={{ padding: 40, fontFamily: "var(--f-mono)" }}>Order not found.</div>;

  const { order, items } = data;
  const stepIdx = WORKFLOW.indexOf(order.status as typeof WORKFLOW[number]);
  const tUrl = trackingUrl(order.tracking_carrier, order.tracking_number);

  return (
    <div className="container container--wide" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
        <div>
          <div className="eyebrow mb-2">// ORDER · {order.id}</div>
          <h1 className="display" style={{ fontSize: 40, margin: 0, lineHeight: 1 }}>
            {order.currency.toUpperCase()} {(order.total_cents / 100).toFixed(2)}
            <span className="mono" style={{ marginLeft: 12, fontSize: 16, color: order.status === "paid" ? "var(--brand)" : "var(--muted)" }}>
              · {order.status.toUpperCase()}
            </span>
          </h1>
        </div>
        <Link href="/admin/orders" className="btn" style={{ textDecoration: "none" }}>← BACK</Link>
      </div>

      {/* Status workflow */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 4, marginBottom: 16 }}>
        {WORKFLOW.map((s, i) => (
          <div key={s} style={{ padding: 10, border: "var(--bw) solid var(--ink)", background: i <= stepIdx ? "var(--ink)" : "var(--paper)", color: i <= stepIdx ? "var(--paper)" : "var(--ink)" }}>
            <div className="mono" style={{ fontSize: 9, opacity: 0.7 }}>STEP {i + 1}</div>
            <div className="display" style={{ fontSize: 14, marginTop: 2 }}>{s.toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* Workflow actions */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "flex-end", marginBottom: 24, padding: 14, background: "var(--paper-2)", border: "var(--bw) solid var(--ink)" }}>
        {order.status === "paid" && (
          <button className="btn btn--primary" disabled={busy === "prepare"} onClick={() => runAction("prepare")}>
            {busy === "prepare" ? "WORKING…" : "PREPARE ORDER →"}
          </button>
        )}
        {(order.status === "paid" || order.status === "preparing") && (
          <>
            <label className="mono" style={{ fontSize: 11, display: "grid", gap: 4 }}>CARRIER
              <select className="input" value={carrier} onChange={(e) => setCarrier(e.target.value)}>
                {CARRIERS.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="mono" style={{ fontSize: 11, display: "grid", gap: 4, flex: "1 1 200px" }}>TRACKING #
              <input className="input" value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} placeholder="e.g. SPX1234567890"/>
            </label>
            <button className="btn btn--primary" disabled={!trackingNo || busy === "dispatch"} onClick={() => runAction("dispatch", { carrier, number: trackingNo.trim() })}>
              {busy === "dispatch" ? "WORKING…" : "DISPATCH →"}
            </button>
          </>
        )}
        {order.status === "dispatched" && (
          <>
            <div className="mono" style={{ fontSize: 12, flex: 1 }}>
              <strong>{carrierName(order.tracking_carrier)}</strong> · {order.tracking_number}
              {tUrl && <> · <a href={tUrl} target="_blank" rel="noopener">track</a></>}
            </div>
            <button className="btn btn--primary" disabled={busy === "complete"} onClick={() => runAction("complete")}>
              {busy === "complete" ? "WORKING…" : "MARK COMPLETED →"}
            </button>
          </>
        )}
        {order.status === "completed" && (
          <div className="mono fg-muted">Order completed{order.completed_at && ` on ${new Date(order.completed_at).toLocaleString()}`}.</div>
        )}
        {err && <div className="mono" style={{ color: "var(--brand)", fontSize: 11, width: "100%" }}>{err}</div>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24 }}>
        <div>
          {items.map((item, idx) => {
            const design = (item.design ?? {}) as Record<string, Layer[]>;
            const layerCount = Object.values(design).reduce((n, ls) => n + (ls?.length ?? 0), 0);
            return (
              <div key={item.id} style={{ border: "var(--bw) solid var(--ink)", borderRadius: 4, padding: 16, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                  <div>
                    <div className="display" style={{ fontSize: 20 }}>{item.product_name}</div>
                    <div className="mono fg-muted" style={{ fontSize: 11, marginTop: 4 }}>
                      QTY {item.qty} · SIZE {item.size} · COLOR <span style={{ display: "inline-block", width: 9, height: 9, background: item.color, border: "1px solid var(--ink)", verticalAlign: "middle", borderRadius: 999 }}/>
                      {item.custom && ` · ${layerCount} LAYERS`}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div className="display" style={{ fontSize: 18 }}>
                      {order.currency.toUpperCase()} {(item.line_total_cents / 100).toFixed(2)}
                    </div>
                    <div className="mono fg-muted" style={{ fontSize: 10, marginTop: 2 }}>
                      blank ${(item.blank_price_cents / 100).toFixed(2)}{item.design_price_cents > 0 && ` + design $${(item.design_price_cents / 100).toFixed(2)}`}
                    </div>
                  </div>
                </div>
                {item.custom && (
                  <>
                    <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
                      <Link
                        href={`/admin/orders/${id}/items/${idx}`}
                        className="btn btn--sm"
                        style={{ flex: 1, justifyContent: "center", textDecoration: "none" }}>
                        VIEW DESIGN →
                      </Link>
                      <button
                        className="btn btn--sm btn--primary"
                        style={{ flex: 1, justifyContent: "center" }}
                        disabled={exportingItem === idx}
                        onClick={() => downloadItemFiles(idx, item)}>
                        {exportingItem === idx ? "BUILDING…" : "DOWNLOAD ZIP"}
                      </button>
                    </div>
                    <div className="mono fg-muted" style={{ fontSize: 10, marginTop: 4, textAlign: "center" }}>
                      Mockup · Design (uncropped) · Print-ready, per view
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        <aside style={{ border: "var(--bw) solid var(--ink)", borderRadius: 4, padding: 16, alignSelf: "start" }}>
          <div className="eyebrow mb-2">// CUSTOMER</div>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 14 }}>{order.name ?? "—"}</div>
            <div className="mono" style={{ fontSize: 12 }}>{order.email ?? "—"}</div>
          </div>
          {order.shipping?.address && (
            <>
              <div className="eyebrow mb-2">// SHIP TO</div>
              <div className="mono" style={{ fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-line" }}>
                {[
                  order.shipping.address.line1,
                  order.shipping.address.line2,
                  [order.shipping.address.city, order.shipping.address.state, order.shipping.address.postal_code].filter(Boolean).join(" "),
                  order.shipping.address.country,
                ].filter(Boolean).join("\n")}
              </div>
            </>
          )}
          <div className="eyebrow mb-2" style={{ marginTop: 16 }}>// META</div>
          <div className="mono" style={{ fontSize: 11, color: "var(--muted)" }}>
            Created: {new Date(order.created_at).toLocaleString()}<br/>
            {order.paid_at && <>Paid: {new Date(order.paid_at).toLocaleString()}<br/></>}
            {order.stripe_session_id && <>Stripe: {order.stripe_session_id.slice(0, 14)}…</>}
          </div>
        </aside>
      </div>
    </div>
  );
}

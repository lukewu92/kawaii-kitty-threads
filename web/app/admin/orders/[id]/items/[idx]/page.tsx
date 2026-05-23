"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useOrder } from "@/lib/orders-queries";
import { CustomizerCanvas } from "@/components/CustomizerCanvas";
import { Garment } from "@/components/Garment";
import type { Layer, GarmentKind } from "@/lib/data";

export default function AdminOrderItemView() {
  const params = useParams<{ id: string; idx: string }>();
  const router = useRouter();
  const orderId = params.id;
  const itemIdx = parseInt(params.idx, 10);
  const { data } = useOrder(orderId);

  if (!data) return <div style={{ padding: 40, fontFamily: "var(--f-mono)" }}>Loading…</div>;
  const item = data.items[itemIdx];
  if (!item) {
    return (
      <div style={{ padding: 40, fontFamily: "var(--f-mono)" }}>
        Item not found. <Link href={`/admin/orders/${orderId}`}>← back</Link>
      </div>
    );
  }

  const layersByView = (item.design ?? {}) as Record<string, Layer[]>;
  const firstView = Object.keys(layersByView).find(k => (layersByView[k] || []).length > 0) ?? "front";

  return (
    <div className="container container--wide" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
        <div>
          <div className="eyebrow mb-2">// ORDER {orderId.toUpperCase()} · ITEM {itemIdx + 1}</div>
          <h1 className="display" style={{ fontSize: 36, margin: 0, lineHeight: 1 }}>{item.product_name}</h1>
          <div className="mono fg-muted" style={{ fontSize: 12, marginTop: 6 }}>
            QTY {item.qty} · {item.size} · {item.color}
          </div>
        </div>
        <button className="btn" onClick={() => router.push(`/admin/orders/${orderId}`)}>← BACK TO ORDER</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 280px", gap: 16, minHeight: 600 }}>
        <main className="no-grain" style={{ position: "relative", border: "var(--bw) solid var(--ink)", background: "var(--paper-2)" }}>
          <Garment kind={item.garment as GarmentKind} color={item.color} view={firstView}/>
          <CustomizerCanvas
            garment={item.garment as GarmentKind}
            view={firstView}
            layers={layersByView[firstView] ?? []}
            selectedId={null}
            onSelect={() => {}}
            showGuides={false}
          />
        </main>
        <aside style={{ border: "var(--bw) solid var(--ink)", padding: 14 }}>
          <div className="eyebrow mb-2">// VIEWS</div>
          <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
            {Object.entries(layersByView).map(([view, layers]) => (
              <div key={view} className="mono" style={{ display: "flex", justifyContent: "space-between", padding: 8, border: "var(--bw) solid var(--ink)", fontSize: 12 }}>
                <span>{view.toUpperCase()}</span>
                <span>{(layers || []).length} LAYERS</span>
              </div>
            ))}
          </div>
          <div className="mono fg-muted" style={{ fontSize: 10, marginTop: 14 }}>
            Read-only view of the customer&apos;s design. Currently showing <strong>{firstView}</strong>.
          </div>
        </aside>
      </div>
    </div>
  );
}

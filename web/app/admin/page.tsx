"use client";
import Link from "next/link";
import { useTemplates } from "@/lib/queries";
import { useOrders } from "@/lib/orders-queries";

export default function AdminHome() {
  const { data: templates = [] } = useTemplates();
  const { data: paid = [] } = useOrders("paid");
  return (
    <div className="container container--wide" style={{ paddingTop: 40, paddingBottom: 60 }}>
      <div className="eyebrow mb-2">// ADMIN · OVERVIEW</div>
      <h1 className="display" style={{ fontSize: 64, margin: "0 0 24px", lineHeight: 1 }}>STUDIO.</h1>

      <div className="grid grid--3" style={{ gap: 16 }}>
        <Link href="/admin/orders" className="card" style={{ padding: 20, textDecoration: "none", color: "inherit" }}>
          <div className="eyebrow mb-2">PAID ORDERS</div>
          <div className="display" style={{ fontSize: 36, lineHeight: 1 }}>{paid.length}</div>
          <div className="mono fg-muted" style={{ marginTop: 6 }}>Awaiting fulfillment →</div>
        </Link>
        <Link href="/admin/templates" className="card" style={{ padding: 20, textDecoration: "none", color: "inherit" }}>
          <div className="eyebrow mb-2">TEMPLATES</div>
          <div className="display" style={{ fontSize: 36, lineHeight: 1 }}>{templates.length}</div>
          <div className="mono fg-muted" style={{ marginTop: 6 }}>Manage all templates →</div>
        </Link>
      </div>
    </div>
  );
}

import Link from "next/link";

export default function CheckoutCanceled() {
  return (
    <div className="container container--wide" style={{ paddingTop: 60, paddingBottom: 100, textAlign: "center" }}>
      <div className="eyebrow mb-2">// CHECKOUT · CANCELED</div>
      <h1 className="display" style={{ fontSize: "clamp(56px, 8vw, 120px)", margin: 0, lineHeight: 1 }}>
        NO CHARGE. <em style={{ color: "var(--brand)", fontStyle: "normal" }}>YOUR CART&apos;S SAFE.</em>
      </h1>
      <div className="mono fg-muted" style={{ marginTop: 24 }}>
        You closed the checkout before paying. Your cart and design are still here.
      </div>
      <div style={{ marginTop: 32, display: "flex", gap: 12, justifyContent: "center" }}>
        <Link href="/cart" className="btn btn--primary btn--lg" style={{ textDecoration: "none" }}>BACK TO CART</Link>
        <Link href="/"     className="btn btn--lg"             style={{ textDecoration: "none" }}>HOME</Link>
      </div>
    </div>
  );
}

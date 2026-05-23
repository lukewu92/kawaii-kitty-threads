"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../Icon";
import { Garment } from "../Garment";
import { ProductCard } from "../Chrome";
import { useProducts } from "@/lib/queries";
import { useCart } from "@/lib/store";
import { getSessionId } from "@/lib/queries";
import type { CartItem } from "@/lib/types";

export function CartScreen() {
  const router = useRouter();
  const { cart, setCart } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  async function startCheckout() {
    if (cart.length === 0) return;
    setCheckingOut(true);
    setCheckoutError(null);
    try {
      const res = await fetch("/api/checkout/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cart, session_id: getSessionId() }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) throw new Error(json.error || "Checkout failed");
      window.location.href = json.url;
    } catch (e: unknown) {
      setCheckingOut(false);
      setCheckoutError(e instanceof Error ? e.message : "Checkout failed");
    }
  }
  const setRoute = (r: string) => router.push(r === "home" ? "/" : `/${r}`);
  const { data: PRODUCTS = [] } = useProducts();
  const [promo, setPromo] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  function updateQty(idx: number, delta: number) {
    const next = [...cart];
    next[idx] = { ...next[idx], qty: Math.max(1, next[idx].qty + delta) };
    setCart(next);
  }
  function removeItem(idx: number) {
    setCart(cart.filter((_, i) => i !== idx));
  }

  const lineTotal = (i: CartItem) => (i.product.price + (i.design_price_cents ?? 0) / 100) * i.qty;
  const subtotal = cart.reduce((s, i) => s + lineTotal(i), 0);
  const shipping = subtotal >= 80 || subtotal === 0 ? 0 : 8;
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal + shipping - discount;

  if (cart.length === 0) {
    return (
      <div className="container container--wide" style={{ paddingTop: 60, paddingBottom: 100, textAlign: "center" }}>
        <div className="eyebrow mb-4">// CART · EMPTY</div>
        <h1 className="display" style={{ fontSize: "clamp(60px, 10vw, 140px)", margin: 0 }}>
          NOTHING HERE<br/>
          <em style={{ color: "var(--brand)", fontStyle: "normal" }}>YET.</em>
        </h1>
        <p className="fg-muted" style={{ maxWidth: 420, margin: "16px auto 28px" }}>
          Your cart is taking a nap. Wake it up with a fresh tee, a stack of stickers,
          or something from the studio.
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <button className="btn btn--primary btn--lg" onClick={() => setRoute("catalog")}>BROWSE BLANKS</button>
          <button className="btn btn--lg" onClick={() => setRoute("customizer")}>OPEN STUDIO</button>
        </div>

        <div style={{ marginTop: 60, paddingTop: 40, borderTop: "var(--bw) solid var(--ink)" }}>
          <div className="eyebrow mb-4" style={{ textAlign: "left" }}>// SOMETHING TO START WITH</div>
          <div className="grid">
            {PRODUCTS.slice(0, 4).map(p => (
              <ProductCard key={p.id} product={p}
                onClick={() => setRoute("catalog")}
                onCustomize={() => setRoute("customizer")}/>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container container--wide" style={{ paddingTop: 32, paddingBottom: 80 }}>
      <div className="eyebrow mb-2">// CHECKOUT — STEP 01 OF 03</div>
      <h1 className="display" style={{ fontSize: "clamp(56px, 8vw, 120px)", margin: 0, marginBottom: 28 }}>
        YOUR CART <em style={{ color: "var(--brand)", fontStyle: "normal" }}>({cart.length})</em>
      </h1>

      <div className="cart">
        <div className="cart__list">
          {cart.map((item, idx) => (
            <div key={idx} className="cart-item">
              <div className="cart-item__img">
                <Garment kind={item.product.garment} color={item.color}/>
                {item.custom && <span className="tape" style={{ top: 4, left: 4, fontSize: 8, padding: "2px 6px" }}>CUSTOM</span>}
              </div>
              <div>
                <div className="cart-item__title">{item.product.name}</div>
                <div className="cart-item__meta">
                  {item.custom ? "CUSTOM DESIGN · " : ""}
                  SIZE {item.size} · COLOR <span style={{ display: "inline-block", width: 9, height: 9, background: item.color, border: "1px solid var(--ink)", verticalAlign: "middle", borderRadius: 999, marginLeft: 2, marginRight: 4 }}/>
                  {item.custom
                    ? `${Object.values(item.design ?? {}).reduce((n, ls) => n + ls.length, 0)} LAYERS`
                    : "STANDARD"}
                </div>
                <div className="qty">
                  <button onClick={() => updateQty(idx, -1)}>−</button>
                  <span>{item.qty}</span>
                  <button onClick={() => updateQty(idx, 1)}>+</button>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                <span className="cart-item__price">${lineTotal(item).toFixed(2)}</span>
                <div style={{ display: "flex", gap: 4 }}>
                  {item.custom && <button className="iconbtn" style={{ width: 28, height: 28 }} title="Edit design" onClick={() => router.push(`/customizer?edit=${item.id}`)}>
                    <Icon.text width="12" height="12"/>
                  </button>}
                  <button className="iconbtn" style={{ width: 28, height: 28 }} title="Remove" onClick={() => removeItem(idx)}>
                    <Icon.trash width="12" height="12"/>
                  </button>
                </div>
              </div>
            </div>
          ))}

          <div style={{ display: "flex", gap: 8, padding: 14, border: "var(--bw) dashed var(--ink)", borderRadius: 4 }}>
            <input className="input" placeholder="PROMO CODE (try ROAD2024)" value={promo} onChange={(e) => setPromo(e.target.value)} style={{ textTransform: "uppercase" }}/>
            <button className="btn btn--sm" onClick={() => setPromoApplied(promo.toUpperCase() === "ROAD2024")}>APPLY</button>
          </div>
          {promoApplied && (
            <div className="mono" style={{ color: "var(--brand)", padding: "0 4px" }}>★ ROAD2024 APPLIED — 10% OFF</div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 16 }}>
            {[
              ["7-DAY TURN","From press to door"],
              ["FREE OVER $80","Standard ground"],
              ["REAL PEOPLE","Email or call"],
              ["100% GUARANTEED","Reprint or refund"],
            ].map(([t, d], i) => (
              <div key={i} style={{ padding: 12, border: "var(--bw) solid var(--ink)", borderRadius: 4, background: "var(--paper)" }}>
                <div className="display" style={{ fontSize: 16 }}>{t}</div>
                <div className="mono fg-muted">{d}</div>
              </div>
            ))}
          </div>
        </div>

        <aside className="cart__summary">
          <div style={{ padding: "14px 16px", borderBottom: "var(--bw) solid var(--ink)", background: "var(--paper-2)" }}>
            <div className="eyebrow">// ORDER SUMMARY</div>
          </div>
          <div className="cart__summary-row">
            <span>SUBTOTAL · {cart.reduce((s,i) => s+i.qty,0)} ITEMS</span>
            <span>${subtotal}</span>
          </div>
          <div className="cart__summary-row">
            <span>SHIPPING</span>
            <span>{shipping === 0 ? "FREE" : `$${shipping}`}</span>
          </div>
          <div className="cart__summary-row">
            <span>EST. TAX</span>
            <span>${Math.round(subtotal * 0.08)}</span>
          </div>
          {discount > 0 && (
            <div className="cart__summary-row" style={{ color: "var(--brand)" }}>
              <span>PROMO ROAD2024</span>
              <span>−${discount}</span>
            </div>
          )}
          <div className="cart__summary-row cart__summary-row--total">
            <span>TOTAL</span>
            <span>${total + Math.round(subtotal * 0.08)}</span>
          </div>
          <div style={{ padding: 14, display: "grid", gap: 8 }}>
            <button
              className="btn btn--primary btn--lg full"
              style={{ justifyContent: "center" }}
              disabled={checkingOut}
              onClick={startCheckout}>
              {checkingOut ? "REDIRECTING…" : "CHECKOUT — SECURE →"}
            </button>
            {checkoutError && (
              <div className="mono" style={{ color: "var(--brand)", fontSize: 11, textAlign: "center" }}>
                {checkoutError}
              </div>
            )}
            <button className="btn full" style={{ justifyContent: "center" }} onClick={() => setRoute("catalog")}>
              KEEP SHOPPING
            </button>
            <div className="mono fg-muted tcenter" style={{ marginTop: 6 }}>★ SHOP PAY · APPLE PAY · GPAY ★</div>
          </div>
        </aside>
      </div>
    </div>
  );
}

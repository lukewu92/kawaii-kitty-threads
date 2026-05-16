"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../Icon";
import { Garment } from "../Garment";
import { ProductCard } from "../Chrome";
import { useProducts } from "@/lib/queries";
import { useCart } from "@/lib/store";
import type { Product } from "@/lib/types";

export function ProductScreen({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const openCustomizer = (p?: Product) => router.push(p ? `/customizer?product=${p.id}` : "/customizer");
  const openProduct = (p: Product) => router.push(`/products/${p.id}`);
  const setRoute = (r: string) => router.push(r === "home" ? "/" : `/${r}`);
  const { data: PRODUCTS = [] } = useProducts();
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState(product.sizes[Math.min(2, product.sizes.length - 1)]);
  const [view, setView] = useState(0);
  const [qty, setQty] = useState(1);

  const views = ["FRONT", "BACK", "DETAIL"];
  const related = PRODUCTS
    .filter(p => p.id !== product.id && p.categories.some(c => product.categories.includes(c)))
    .slice(0, 4);

  return (
    <div className="container container--wide" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div className="mono fg-muted" style={{ marginBottom: 18 }}>
        <a onClick={() => setRoute("home")} style={{ cursor: "pointer" }}>HOME</a> /
        <a onClick={() => setRoute("catalog")} style={{ cursor: "pointer" }}> SHOP</a> /
        <span style={{ color: "var(--ink)" }}> {product.name.toUpperCase()}</span>
      </div>

      <div className="pdp">
        <div className="pdp__gallery">
          <div className="pdp__thumbs">
            {views.map((v, i) => (
              <button key={v} className="pdp__thumb" aria-pressed={view === i} onClick={() => setView(i)}>
                <Garment kind={product.garment} color={color}/>
                <div style={{ position: "absolute", bottom: 4, left: 0, right: 0, textAlign: "center", fontFamily: "var(--f-mono)", fontSize: 9, letterSpacing: "0.1em" }}>{v}</div>
              </button>
            ))}
            <button className="pdp__thumb" style={{ borderStyle: "dashed", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon.plus width="20" height="20"/>
            </button>
          </div>
          <div className="pdp__main">
            <span className="tape" style={{ top: 16, left: 16 }}>VIEW · {views[view]}</span>
            <Garment kind={product.garment} color={color}/>
            <div style={{ position: "absolute", bottom: 16, right: 16, display: "flex", gap: 8 }}>
              <button className="iconbtn"><Icon.search width="16" height="16"/></button>
              <button className="iconbtn"><Icon.flip width="16" height="16"/></button>
            </div>
          </div>
        </div>

        <div>
          <div className="eyebrow mb-2">/ {product.primary_category.toUpperCase()} · NO. {product.id.slice(1)}</div>
          <h1 className="pdp__title">{product.name}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 8 }}>
            <div className="pdp__price">${product.price}</div>
            <div style={{ color: "var(--brand)", letterSpacing: 2 }}>★★★★★ <span className="mono fg-muted">128 reviews</span></div>
          </div>

          <p style={{ marginTop: 18, maxWidth: 480 }}>
            240 GSM ringspun cotton, garment-dyed for that lived-in hand-feel. Boxy fit
            with reinforced shoulder taping. Made for printing on, made to outlast the print.
          </p>

          <div style={{ marginTop: 22 }}>
            <div className="pdp__row-label">COLOR — {color}</div>
            <div className="pdp__row">
              {product.colors.map(c => (
                <button key={c} className="color-btn" aria-pressed={color === c} style={{ background: c }} onClick={() => setColor(c)}/>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <div className="pdp__row-label" style={{ display: "flex", justifyContent: "space-between" }}>
              <span>SIZE — {size}</span>
              <a style={{ color: "var(--brand)", cursor: "pointer" }}>SIZE GUIDE</a>
            </div>
            <div className="pdp__row">
              {product.sizes.map(s => (
                <button key={s} className="size-btn" aria-pressed={size === s} onClick={() => setSize(s)}>{s}</button>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 22, display: "flex", gap: 12, alignItems: "center" }}>
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty-1))}>−</button>
              <span>{qty}</span>
              <button onClick={() => setQty(qty+1)}>+</button>
            </div>
            <button className="btn btn--primary btn--lg grow" style={{ justifyContent: "center" }}
                    onClick={() => { addToCart({ product, color, size, qty }); setRoute("cart"); }}>
              ADD TO CART — ${product.price * qty}
            </button>
          </div>

          <button className="btn btn--lg full" style={{ marginTop: 10, justifyContent: "center" }} onClick={() => openCustomizer(product)}>
            CUSTOMIZE THIS → DESIGN STUDIO
          </button>

          <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, border: "var(--bw) solid var(--ink)", borderRadius: 4 }}>
            {[
              ["FREE SHIPPING", "Orders $80+"],
              ["7-DAY TURN", "From press to door"],
              ["NO MINIMUMS", "Order 1 or 1,000"],
              ["UNION MADE", "Brooklyn, NY"],
            ].map(([t, d], i) => (
              <div key={i} style={{ padding: 14, borderRight: i % 2 === 0 ? "var(--bw) solid var(--ink)" : "none", borderBottom: i < 2 ? "var(--bw) solid var(--ink)" : "none" }}>
                <div className="display" style={{ fontSize: 18 }}>{t}</div>
                <div className="mono fg-muted" style={{ marginTop: 2 }}>{d}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 22 }}>
            {[
              ["FABRIC + FIT", "240 GSM heavyweight ringspun cotton. Pre-shrunk. Garment-dyed for natural variation. Boxy fit — size down for fitted."],
              ["PRINT METHODS", "Screen print (1–6 colors), DTG full-color, embroidery up to 12K stitches. Studio recommends the right method based on your file."],
              ["CARE", "Cold wash inside out. Tumble dry low. Iron reverse if needed. Ink stays where it should."],
            ].map(([t, d], i) => (
              <details key={i} style={{ borderTop: "var(--bw) solid var(--line-soft)", padding: "12px 0" }}>
                <summary style={{ cursor: "pointer", display: "flex", justifyContent: "space-between", listStyle: "none" }}>
                  <span className="display" style={{ fontSize: 18 }}>{t}</span>
                  <span style={{ fontFamily: "var(--f-mono)" }}>+</span>
                </summary>
                <p style={{ marginTop: 8, fontSize: 14 }}>{d}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <div style={{ borderTop: "var(--bw) solid var(--ink)", paddingTop: 40 }}>
        <div className="section__head">
          <h2 className="display" style={{ fontSize: 48, margin: 0 }}>YOU MIGHT ALSO <em style={{ color: "var(--brand)", fontStyle: "normal" }}>WANT</em></h2>
          <button className="btn" onClick={() => setRoute("catalog")}>BACK TO SHOP →</button>
        </div>
        <div className="grid">
          {related.map(p => (
            <ProductCard key={p.id} product={p} onClick={() => { window.scrollTo(0, 0); openProduct(p); }} onCustomize={openCustomizer}/>
          ))}
        </div>
      </div>
    </div>
  );
}

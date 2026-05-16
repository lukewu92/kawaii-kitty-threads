"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ProductCard } from "../Chrome";
import { useProducts, useCategories } from "@/lib/queries";
import { useTweaks } from "@/lib/store";
import type { Product } from "@/lib/types";

export function CatalogScreen() {
  const router = useRouter();
  const { tweaks } = useTweaks();
  const layout = tweaks.layout;
  const openProduct = (p: Product) => router.push(`/products/${p.id}`);
  const openCustomizer = (p?: Product) => router.push(p ? `/customizer?product=${p.id}` : "/customizer");
  const { data: PRODUCTS = [] } = useProducts();
  const { data: CATEGORIES = [] } = useCategories();
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState("featured");
  const [printType, setPrintType] = useState("all");

  let products = PRODUCTS.filter(p => cat === "all" || p.categories.includes(cat));
  if (sort === "price-low") products = [...products].sort((a,b) => a.price - b.price);
  if (sort === "price-high") products = [...products].sort((a,b) => b.price - a.price);

  const layoutClass = layout === "Editorial" ? "catalog--editorial" : layout === "Dense" ? "catalog--dense" : "";

  return (
    <div className={"container container--wide " + layoutClass} style={{ paddingTop: 36, paddingBottom: 60 }}>
      <div style={{ marginBottom: 24 }}>
        <div className="eyebrow mb-2">// SHOP ALL — {products.length} STYLES</div>
        <h1 className="display" style={{ fontSize: "clamp(48px, 6.5vw, 96px)", margin: 0, lineHeight: 0.9 }}>
          EVERY <em style={{ color: "var(--brand)", fontStyle: "normal" }}>BLANK</em> WE GOT.
        </h1>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", marginBottom: 20, gap: 8, flexWrap: "wrap" }}>
        <span className="mono fg-muted" style={{ marginRight: 4 }}>SORT BY:</span>
        {[["featured","Featured"],["price-low","Price ↑"],["price-high","Price ↓"],["new","Newest"]].map(([id, l]) => (
          <button key={id} className="chip" aria-pressed={sort === id} onClick={() => setSort(id)}>{l}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: 28 }}>
        <aside className="filters">
          <div>
            <div className="filter__title">CATEGORY</div>
            <div className="filter__row">
              <button className="chip" aria-pressed={cat === "all"} onClick={() => setCat("all")}>ALL · {PRODUCTS.length}</button>
              {CATEGORIES.map(c => (
                <button key={c.id} className="chip" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="filter__title">PRINT METHOD</div>
            <div className="filter__row">
              {[["all","All"],["screen","Screen"],["dtg","DTG"],["embroidered","Embroidered"],["riso","Riso"]].map(([id,l]) => (
                <button key={id} className="chip" aria-pressed={printType === id} onClick={() => setPrintType(id)}>{l}</button>
              ))}
            </div>
          </div>
          <div>
            <div className="filter__title">PRICE</div>
            <div style={{ padding: "8px 0" }}>
              <input type="range" min="6" max="100" defaultValue="100" className="slider"/>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                <span className="mono">$6</span>
                <span className="mono">$100+</span>
              </div>
            </div>
          </div>
          <div>
            <div className="filter__title">FEATURES</div>
            <div className="filter__row">
              {["No Minimum","Eco Cotton","Heavyweight","Union-Made","Riso-printed"].map(t => (
                <button key={t} className="chip">{t}</button>
              ))}
            </div>
          </div>
          <div style={{ borderTop: "var(--bw) dashed var(--ink)", paddingTop: 14 }}>
            <div className="filter__title">START FROM SCRATCH</div>
            <button className="btn btn--primary btn--sm full" style={{ justifyContent: "center" }} onClick={() => openCustomizer()}>
              OPEN DESIGN STUDIO →
            </button>
          </div>
        </aside>

        <div>
          <div className="grid">
            {products.map(p => (
              <ProductCard key={p.id} product={p} onClick={() => openProduct(p)} onCustomize={openCustomizer}/>
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 40 }}>
            <button className="btn">LOAD MORE →</button>
          </div>
        </div>
      </div>
    </div>
  );
}

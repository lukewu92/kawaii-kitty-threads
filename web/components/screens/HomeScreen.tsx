"use client";
import React from "react";
import { useRouter } from "next/navigation";
import { Icon } from "../Icon";
import { Garment } from "../Garment";
import { TemplateArt } from "../TemplateArt";
import { TemplatePreview } from "../TemplatePreview";
import { ProductCard, TemplateCard } from "../Chrome";
import { useCategories, useProducts, useTemplates, useReviews } from "@/lib/queries";
import type { Product, Template } from "@/lib/types";

export function HomeScreen() {
  const router = useRouter();
  const openProduct = (p: Product) => router.push(`/products/${p.id}`);
  const openTemplate = (t: Template) => router.push(`/customizer?template=${t.id}`);
  const openCustomizer = (p?: Product) => router.push(p ? `/customizer?product=${p.id}` : "/customizer");
  const setRoute = (r: string) => router.push(r === "home" ? "/" : `/${r}`);
  const { data: PRODUCTS = [] } = useProducts();
  const { data: TEMPLATES = [] } = useTemplates();
  const { data: CATEGORIES = [] } = useCategories();
  const { data: REVIEWS = [] } = useReviews();
  const featuredProducts = PRODUCTS.slice(0, 4);
  const featuredTpls = TEMPLATES.slice(0, 4);
  // Hero showcases the first template; falls back to legacy art if layers
  // haven't loaded yet.
  const heroTemplate = TEMPLATES.find(t => t.id === "t01") ?? TEMPLATES[0];

  return (
    <>
      <section className="hero">
        <div className="container container--wide">
          <div className="hero__grid">
            <div>
              <div className="eyebrow" style={{ marginBottom: 18 }}>
                <span style={{ background: "var(--brand)", color: "#fff", padding: "2px 8px", marginRight: 8 }}>NEW</span>
                Drop No. 014 · Spring template pack
              </div>
              <h1 className="hero__title">
                PRINT IT<br/>
                <em>LIKE YOU</em><br/>
                <span className="outline">MEAN IT.</span>
              </h1>
              <p className="hero__sub">
                Heavyweight blanks. Real screen-printed ink. Pick a template,
                drop your logo, ship in 7 days. No minimums, no surprises.
              </p>
              <div className="hero__meta">
                <button className="btn btn--primary btn--lg" onClick={() => openCustomizer()}>
                  START DESIGNING <Icon.arrow width="20" height="20"/>
                </button>
                <button className="btn btn--lg" onClick={() => setRoute("catalog")}>BROWSE BLANKS</button>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ color: "var(--brand)", letterSpacing: 2 }}>★★★★★</div>
                  <span className="mono">4.9 / 6,184 makers</span>
                </div>
              </div>
            </div>
            <div className="hero__shirt">
              <span className="tape" style={{ top: 14, left: 14 }}>NO. 014 / SS24</span>
              <Garment kind="tee" color="#E8DEC6" print={
                heroTemplate?.layers && heroTemplate.layers.length > 0
                  ? <TemplatePreview layers={heroTemplate.layers}/>
                  : <TemplateArt kind="delivery" color="#A53B2E" size={0.7}/>
              }/>
              <span className="burst" style={{ position: "absolute", right: 18, bottom: 18, fontSize: 14, padding: "10px 16px" }}>
                FROM $38
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="marquee">
        <div className="marquee__track">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k}>
              <span>SCREEN PRINTED</span><span className="marquee__dot"/>
              <span>WATER-BASED INK</span><span className="marquee__dot"/>
              <span>SHIPS IN 7 DAYS</span><span className="marquee__dot"/>
              <span>NO ORDER MINIMUMS</span><span className="marquee__dot"/>
              <span>HEAVYWEIGHT BLANKS</span><span className="marquee__dot"/>
              <span>UNION-MADE</span><span className="marquee__dot"/>
            </span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container container--wide">
          <div className="section__head">
            <div>
              <div className="eyebrow mb-2">// 01 — START WITH A TEMPLATE</div>
              <h2 className="section__title">PICK ONE.<br/><em>MAKE IT YOURS.</em></h2>
            </div>
            <p className="section__sub">
              Our in-house design team draws these. Swap the text, swap the colors,
              drop your logo on top — every layer is editable in the Design Studio.
            </p>
            <button className="btn" onClick={() => setRoute("templates")}>SEE ALL 38 →</button>
          </div>
          <div className="templates">
            {featuredTpls.map(t => <TemplateCard key={t.id} template={t} onClick={() => openTemplate(t)}/>)}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container container--wide">
          <div className="section__head">
            <div>
              <div className="eyebrow mb-2">// 02 — OR START WITH A BLANK</div>
              <h2 className="section__title">CATEGORIES.</h2>
            </div>
            <p className="section__sub">
              8 product types. 244 SKUs. Every blank is sourced from union shops
              and ships from the same Brooklyn warehouse we print in.
            </p>
          </div>
          <div className="cats">
            {CATEGORIES.map((c) => (
              <div key={c.id} className="cat" onClick={() => setRoute("catalog")}>
                <div className="cat__art halftone">
                  <Garment
                    kind={c.id === "tees" ? "tee" : c.id === "hoodies" ? "hood" : c.id === "caps" ? "cap"
                          : c.id === "totes" ? "tote" : c.id === "mugs" ? "mug" : c.id === "stickers" ? "sticker"
                          : c.id === "posters" ? "poster" : "case"}
                    color="#F2EBDC"
                  />
                </div>
                <div className="cat__num">[ {c.num} / 08 ]</div>
                <div className="cat__name">{c.name}</div>
                <div className="cat__count">{c.count} STYLES — {c.blurb}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container container--wide">
          <div className="section__head">
            <div>
              <div className="eyebrow mb-2">// 03 — FAN FAVORITES</div>
              <h2 className="section__title">BEST <em>SELLERS.</em></h2>
            </div>
            <button className="btn" onClick={() => setRoute("catalog")}>SHOP ALL →</button>
          </div>
          <div className="grid">
            {featuredProducts.map(p => (
              <ProductCard key={p.id} product={p} onClick={() => openProduct(p)} onCustomize={openCustomizer}/>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-paper2" style={{ background: "var(--paper-2)" }}>
        <div className="container container--wide">
          <div className="section__head">
            <div>
              <div className="eyebrow mb-2">// 04 — HOW IT WORKS</div>
              <h2 className="section__title">THREE STEPS<br/><em>FLAT.</em></h2>
            </div>
          </div>
          <div className="grid grid--3">
            {[
              ["01", "PICK YOUR BLANK", "Eight product types, every weight, every fit. All blanks photographed in studio so what you see is what we ship."],
              ["02", "DESIGN IT", "Drag in artwork, type, or pick a template. Our studio handles bleeds, color separations, and print sizing automatically."],
              ["03", "WE PRESS & SHIP", "Real screen-print, real ink, real humans. Out the door in 7 business days. Tracking the moment it's pressed."],
            ].map(([n,t,d]) => (
              <div key={n} style={{ display: "flex", gap: 16, padding: 24, background: "var(--paper)", border: "var(--bw) solid var(--ink)", borderRadius: 4 }}>
                <div className="display" style={{ fontSize: 80, color: "var(--brand)", lineHeight: 0.9 }}>{n}</div>
                <div>
                  <div className="display" style={{ fontSize: 24, marginBottom: 6 }}>{t}</div>
                  <div style={{ fontSize: 14 }}>{d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container container--wide">
          <div className="section__head">
            <div>
              <div className="eyebrow mb-2">// 05 — KIND WORDS</div>
              <h2 className="section__title">4.9 <span style={{ color: "var(--brand)" }}>★★★★★</span><br/>
              ON <em>6,184</em> REVIEWS.</h2>
            </div>
          </div>
          <div className="reviews-strip">
            {REVIEWS.map((r,i) => (
              <div key={i} className="review">
                <div className="review__stars">{"★".repeat(r.stars)}</div>
                <div className="review__text">&ldquo;{r.text}&rdquo;</div>
                <div className="review__author">{r.author}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ background: "var(--ink)", color: "var(--paper)" }}>
        <div className="container container--wide" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, flexWrap: "wrap" }}>
          <div>
            <div className="eyebrow mb-2" style={{ color: "var(--brand)" }}>// READY?</div>
            <h2 className="section__title" style={{ color: "var(--paper)" }}>
              MAKE SOMETHING<br/>
              <span style={{ color: "var(--brand)" }}>NOBODY ELSE HAS.</span>
            </h2>
          </div>
          <button className="btn btn--primary btn--lg" onClick={() => openCustomizer()}>
            OPEN THE STUDIO <Icon.arrow width="20" height="20"/>
          </button>
        </div>
      </section>
    </>
  );
}

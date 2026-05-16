"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";
import { Garment } from "./Garment";
import { TemplateArt } from "./TemplateArt";
import { TemplatePreview } from "./TemplatePreview";
import { useCart } from "@/lib/store";
import type { Product, Template } from "@/lib/types";

export function BrandMark({ size = 36, name = "PRESSROOM", suffix = "CO." }: { size?: number; name?: string; suffix?: string }) {
  return (
    <div className="header__logo">
      <div className="header__logo-img" style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/brand-logo.png" alt={name}/>
      </div>
      <div className="header__logo-name">
        {name}<em>{suffix}</em>
      </div>
    </div>
  );
}

export function TopBanner() {
  return (
    <div className="banner">
      <div style={{ display:"flex", justifyContent:"center", gap:32, flexWrap:"wrap" }}>
        <span>★ FREE SHIPPING OVER $80</span>
        <span>★ 7-DAY TURNAROUND</span>
        <span>★ NO MINIMUM ORDER</span>
      </div>
    </div>
  );
}

export function Header({ brandName, brandSuffix }: { brandName: string; brandSuffix: string }) {
  const pathname = usePathname();
  const { cart } = useCart();
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const links: [string, string][] = [
    ["/", "Shop"],
    ["/catalog", "All Products"],
    ["/customizer", "Design Studio"],
    ["/templates", "Templates"],
  ];
  return (
    <header className="header">
      <div className="container">
        <div className="header__inner">
          <nav className="header__nav">
            {links.map(([href, label]) => (
              <Link key={href} href={href} className={pathname === href ? "active" : ""}>{label}</Link>
            ))}
          </nav>
          <Link href="/" style={{ textDecoration: "none", color: "inherit" }}>
            <BrandMark name={brandName} suffix={brandSuffix}/>
          </Link>
          <div className="header__actions">
            <button className="iconbtn" title="Search"><Icon.search width="18" height="18"/></button>
            <button className="iconbtn" title="Account"><Icon.user width="18" height="18"/></button>
            <Link href="/cart" className="iconbtn" title="Cart" style={{ textDecoration: "none", color: "inherit" }}>
              <Icon.cart width="18" height="18"/>
              {cartCount > 0 && <span className="iconbtn__badge">{cartCount}</span>}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export function Footer({ brandName, brandSuffix }: { brandName: string; brandSuffix: string }) {
  return (
    <footer className="footer">
      <div className="container container--wide">
        <div className="footer__big">
          MAKE&nbsp;IT.<br/>
          WEAR&nbsp;IT.<br/>
          <span style={{ color: "var(--brand)" }}>SHIP&nbsp;IT.</span>
        </div>
        <div className="footer__cols">
          <div className="footer__col">
            <h4>{brandName} {brandSuffix}</h4>
            <a>Our Story</a><a>The Print Shop</a><a>Sustainability</a><a>Wholesale</a>
          </div>
          <div className="footer__col">
            <h4>Shop</h4>
            <a>New Arrivals</a><a>Bestsellers</a><a>Gift Cards</a><a>Sale</a>
          </div>
          <div className="footer__col">
            <h4>Help</h4>
            <a>Sizing</a><a>Shipping & Returns</a><a>Print FAQ</a><a>Contact</a>
          </div>
          <div className="footer__col">
            <h4>Newsletter</h4>
            <p style={{ fontSize: 13, marginTop: 0 }}>Drops, restocks, and the occasional discount code.</p>
            <div style={{ display: "flex", gap: 0, marginTop: 8 }}>
              <input className="input" placeholder="you@inbox" style={{ borderRadius: "4px 0 0 4px" }}/>
              <button className="btn btn--primary" style={{ borderRadius: "0 4px 4px 0", height: 38 }}>GO</button>
            </div>
          </div>
        </div>
        <div style={{ marginTop: 32, paddingTop: 16, borderTop: "1px solid var(--paper)", display: "flex", justifyContent: "space-between", fontFamily: "var(--f-mono)", fontSize: 11, letterSpacing: "0.12em", opacity: 0.6, textTransform: "uppercase" }}>
          <span>© 2024 {brandName} {brandSuffix} / All rights reserved</span>
          <span>EST. 2024 / NO. 0001</span>
        </div>
      </div>
    </footer>
  );
}

export function ProductCard({ product, onClick, onCustomize }: {
  product: Product;
  onClick?: () => void;
  onCustomize?: (p: Product) => void;
}) {
  return (
    <div className="card" onClick={onClick}>
      {product.tag && <span className={"card__tag" + (product.tag === "NEW" || product.tag === "BESTSELLER" ? " card__tag--brand" : "")}>{product.tag}</span>}
      <div className="card__img">
        <Garment kind={product.garment} color={product.colors[0]}/>
      </div>
      <div className="card__body">
        <div className="card__title">{product.name}</div>
        <div className="card__meta">
          <div className="card__price">${product.price}</div>
          <div className="card__swatches">
            {product.colors.slice(0,4).map((c,i) => (
              <span key={i} className="swatch" style={{ background: c }}/>
            ))}
          </div>
        </div>
        <button
          className="btn btn--sm btn--ghost"
          style={{ marginTop: 6, justifyContent: "center" }}
          onClick={(e) => { e.stopPropagation(); onCustomize && onCustomize(product); }}>
          CUSTOMIZE →
        </button>
      </div>
    </div>
  );
}

export function TemplateCard({ template, onClick }: { template: Template; onClick?: () => void }) {
  // Templates are universal — preview on a neutral tee silhouette. If the
  // template has real layer data, render it (faithful preview); otherwise
  // fall back to the legacy TemplateArt stylization.
  const hasLayers = template.layers && template.layers.length > 0;
  return (
    <div className="tpl" onClick={onClick}>
      <div style={{ position: "absolute", inset: 0, padding: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Garment
          kind="tee"
          color="#E8DEC6"
          print={
            hasLayers
              ? <TemplatePreview layers={template.layers}/>
              : <TemplateArt kind={template.art} color={template.color} size={0.6}/>
          }
        />
      </div>
      <div className="tpl__label">
        <span className="tpl__label-name">{template.name}</span>
        <span className="tpl__label-tag">{template.vibe}</span>
      </div>
    </div>
  );
}

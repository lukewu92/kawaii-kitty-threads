"use client";
import React, { useState, useEffect } from "react";
import { TopBanner, Header, Footer } from "./Chrome";
import { HomeScreen } from "./screens/HomeScreen";
import { CatalogScreen } from "./screens/CatalogScreen";
import { ProductScreen } from "./screens/ProductScreen";
import { CustomizerScreen } from "./screens/CustomizerScreen";
import { CartScreen } from "./screens/CartScreen";
import { TemplatesScreen } from "./screens/TemplatesScreen";
import { TweaksPanel, TweakSection, TweakColor, TweakRadio, TweakSelect, TweakText, TweakToggle, useTweaks } from "./tweaks/TweaksPanel";
import type { Product, Template, Route, CartItem } from "@/lib/types";

const TWEAK_DEFAULTS = {
  brand: "#FF4A1C",
  paperTone: "warm",
  dark: false,
  fontPairing: "anton-archivo",
  layout: "Default",
  brandName: "PRESSROOM",
  brandSuffix: "CO.",
  showGrain: true,
};

const PAPER_TONES: Record<string, { paper: string; paper2: string; ink: string }> = {
  warm:    { paper: "#F2EBDC", paper2: "#E8DEC6", ink: "#14110D" },
  cool:    { paper: "#ECEEEF", paper2: "#DEE2E4", ink: "#0E1218" },
  neutral: { paper: "#EFEDE8", paper2: "#E2DFDA", ink: "#15140F" },
  bone:    { paper: "#F5F1E8", paper2: "#E9E3D2", ink: "#1A1814" },
};

const FONT_PAIRINGS: Record<string, { display: string; body: string; mono: string }> = {
  "anton-archivo":  { display: "'Anton', Impact, sans-serif",           body: "'Archivo', Helvetica, sans-serif",   mono: "'JetBrains Mono', monospace" },
  "bebas-space":    { display: "'Bebas Neue', Impact, sans-serif",       body: "'Space Grotesk', sans-serif",        mono: "'IBM Plex Mono', monospace" },
  "oswald-inter":   { display: "'Oswald', Impact, sans-serif",           body: "'Manrope', sans-serif",              mono: "'JetBrains Mono', monospace" },
  "archivo-black":  { display: "'Archivo Black', Impact, sans-serif",    body: "'Archivo', sans-serif",              mono: "'IBM Plex Mono', monospace" },
};

type CustomizerSeed = { product?: Product | null; template?: Template | null };

export function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useState<Route>("home");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [customizerSeed, setCustomizerSeed] = useState<CustomizerSeed | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty("--brand", t.brand);
    const tone = PAPER_TONES[t.paperTone] || PAPER_TONES.warm;
    if (!t.dark) {
      r.style.setProperty("--paper", tone.paper);
      r.style.setProperty("--paper-2", tone.paper2);
      r.style.setProperty("--ink", tone.ink);
    }
    r.dataset.dark = t.dark ? "true" : "false";
    const pair = FONT_PAIRINGS[t.fontPairing] || FONT_PAIRINGS["anton-archivo"];
    r.style.setProperty("--f-display", pair.display);
    r.style.setProperty("--f-body", pair.body);
    r.style.setProperty("--f-mono", pair.mono);
  }, [t]);

  useEffect(() => {
    const styleId = "grain-toggle";
    if (!t.showGrain) {
      document.documentElement.style.setProperty("--grain-opacity", "0");
      let style = document.getElementById(styleId) as HTMLStyleElement | null;
      if (!style) {
        style = document.createElement("style");
        style.id = styleId;
        document.head.appendChild(style);
      }
      style.textContent = "body::before { display: none; }";
    } else {
      const style = document.getElementById(styleId);
      if (style) style.textContent = "";
    }
  }, [t.showGrain]);

  function openProduct(p: Product) {
    setActiveProduct(p);
    setRoute("product");
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }
  function openTemplate(tpl: Template) {
    setCustomizerSeed({ template: tpl });
    setRoute("customizer");
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }
  function openCustomizer(seed?: Product) {
    setCustomizerSeed({ product: seed || null, template: null });
    setRoute("customizer");
    if (typeof window !== "undefined") window.scrollTo(0, 0);
  }
  function addToCart(item: CartItem) {
    setCart(prev => [...prev, item]);
  }

  return (
    <div className="app">
      <TopBanner/>
      <Header
        route={route}
        setRoute={setRoute}
        cartCount={cart.reduce((s, i) => s + i.qty, 0)}
        brandName={t.brandName}
        brandSuffix={t.brandSuffix}
      />

      {route === "home" && <HomeScreen setRoute={setRoute} openProduct={openProduct} openTemplate={openTemplate} openCustomizer={openCustomizer}/>}
      {route === "catalog" && <CatalogScreen openProduct={openProduct} openCustomizer={openCustomizer} layout={t.layout}/>}
      {route === "product" && activeProduct && <ProductScreen product={activeProduct} openCustomizer={openCustomizer} openProduct={openProduct} addToCart={addToCart} setRoute={setRoute}/>}
      {route === "customizer" && <CustomizerScreen
         key={customizerSeed ? (customizerSeed.template?.id || customizerSeed.product?.id || "blank") : "blank"}
         initialProduct={customizerSeed?.product || activeProduct}
         initialTemplate={customizerSeed?.template}
         addToCart={addToCart}
         setRoute={setRoute}/>}
      {route === "cart" && <CartScreen cart={cart} setCart={setCart} setRoute={setRoute}/>}
      {route === "templates" && <TemplatesScreen setRoute={setRoute} openTemplate={openTemplate}/>}

      {route !== "customizer" && <Footer brandName={t.brandName} brandSuffix={t.brandSuffix}/>}

      <TweaksPanel title="TWEAKS / BRAND">
        <TweakSection title="Brand">
          <TweakColor
            label="Brand color"
            value={t.brand}
            onChange={(v) => setTweak("brand", v)}
            options={["#FF4A1C","#A53B2E","#1F1B16","#3B5A3F","#5A6F8B","#D9A441","#E84A5F","#2E7DBE"]}/>
          <TweakText label="Brand name" value={t.brandName} onChange={(v) => setTweak("brandName", v.toUpperCase())}/>
          <TweakText label="Brand suffix" value={t.brandSuffix} onChange={(v) => setTweak("brandSuffix", v.toUpperCase())}/>
        </TweakSection>

        <TweakSection title="Theme">
          <TweakSelect
            label="Paper tone"
            value={t.paperTone}
            onChange={(v) => setTweak("paperTone", v)}
            options={[
              { value: "warm", label: "Warm Sand" },
              { value: "cool", label: "Cool Newsprint" },
              { value: "neutral", label: "Neutral" },
              { value: "bone", label: "Bone" },
            ]}/>
          <TweakToggle label="Dark mode" value={t.dark} onChange={(v) => setTweak("dark", v)}/>
          <TweakToggle label="Paper grain texture" value={t.showGrain} onChange={(v) => setTweak("showGrain", v)}/>
        </TweakSection>

        <TweakSection title="Type">
          <TweakSelect
            label="Font pairing"
            value={t.fontPairing}
            onChange={(v) => setTweak("fontPairing", v)}
            options={[
              { value: "anton-archivo",  label: "Anton + Archivo (default)" },
              { value: "bebas-space",    label: "Bebas + Space Grotesk" },
              { value: "oswald-inter",   label: "Oswald + Manrope" },
              { value: "archivo-black",  label: "Archivo Black + Archivo" },
            ]}/>
        </TweakSection>

        <TweakSection title="Catalog layout">
          <TweakRadio
            label="Grid density"
            value={t.layout}
            onChange={(v) => setTweak("layout", v)}
            options={["Default", "Editorial", "Dense"]}/>
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

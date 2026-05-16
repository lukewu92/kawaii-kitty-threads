/* global React, ReactDOM, PR_DATA, Header, Footer, TopBanner, HomeScreen, CatalogScreen, ProductScreen, CustomizerScreen, CartScreen, TweaksPanel, useTweaks, TweakSection, TweakColor, TweakRadio, TweakSelect, TweakText, TweakToggle, TweakSlider, Icon, BrandMark, TemplateCard */
const { useState, useEffect } = React;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "brand": "#FF4A1C",
  "paperTone": "warm",
  "dark": false,
  "fontPairing": "anton-archivo",
  "layout": "Default",
  "brandName": "PRESSROOM",
  "brandSuffix": "CO.",
  "showGrain": true
}/*EDITMODE-END*/;

const PAPER_TONES = {
  warm:    { paper: "#F2EBDC", paper2: "#E8DEC6", ink: "#14110D" },
  cool:    { paper: "#ECEEEF", paper2: "#DEE2E4", ink: "#0E1218" },
  neutral: { paper: "#EFEDE8", paper2: "#E2DFDA", ink: "#15140F" },
  bone:    { paper: "#F5F1E8", paper2: "#E9E3D2", ink: "#1A1814" },
};

const FONT_PAIRINGS = {
  "anton-archivo":  { display: "'Anton', Impact, sans-serif",           body: "'Archivo', Helvetica, sans-serif",   mono: "'JetBrains Mono', monospace" },
  "bebas-space":    { display: "'Bebas Neue', Impact, sans-serif",       body: "'Space Grotesk', sans-serif",        mono: "'IBM Plex Mono', monospace" },
  "oswald-inter":   { display: "'Oswald', Impact, sans-serif",           body: "'Manrope', sans-serif",              mono: "'JetBrains Mono', monospace" },
  "archivo-black":  { display: "'Archivo Black', Impact, sans-serif",    body: "'Archivo', sans-serif",              mono: "'IBM Plex Mono', monospace" },
};

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [route, setRoute] = useState("home");
  const [activeProduct, setActiveProduct] = useState(null);
  const [activeTemplate, setActiveTemplate] = useState(null);
  const [customizerSeed, setCustomizerSeed] = useState(null);
  const [cart, setCart] = useState([]);

  // Apply CSS variables based on tweaks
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

  function openProduct(p) {
    setActiveProduct(p);
    setRoute("product");
    window.scrollTo(0, 0);
  }
  function openTemplate(tpl) {
    setActiveTemplate(tpl);
    setCustomizerSeed({ template: tpl });
    setRoute("customizer");
    window.scrollTo(0, 0);
  }
  function openCustomizer(seed) {
    // seed is the product (if any) clicked from a card; clear any prior template.
    setCustomizerSeed({ product: seed || null, template: null });
    setRoute("customizer");
    window.scrollTo(0, 0);
  }
  function addToCart(item) {
    setCart([...cart, item]);
  }
  // Expose for related products nav
  window.PR_OPEN_PRODUCT = openProduct;

  // Add grain toggle
  useEffect(() => {
    if (!t.showGrain) {
      document.documentElement.style.setProperty("--grain-opacity", "0");
      const style = document.getElementById("grain-toggle") || (() => {
        const s = document.createElement("style"); s.id = "grain-toggle"; document.head.appendChild(s); return s;
      })();
      style.textContent = "body::before { display: none; }";
    } else {
      const style = document.getElementById("grain-toggle");
      if (style) style.textContent = "";
    }
  }, [t.showGrain]);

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
      {route === "product" && activeProduct && <ProductScreen product={activeProduct} openCustomizer={openCustomizer} addToCart={addToCart} setRoute={setRoute}/>}
      {route === "customizer" && <CustomizerScreen
         key={customizerSeed ? (customizerSeed.template?.id || customizerSeed.product?.id || "blank") : "blank"}
         initialProduct={customizerSeed?.product || activeProduct}
         initialTemplate={customizerSeed?.template}
         addToCart={addToCart}
         setRoute={setRoute}/>}
      {route === "cart" && <CartScreen cart={cart} setCart={setCart} setRoute={setRoute}/>}
      {route === "templates" && <TemplatesScreen setRoute={setRoute} openTemplate={openTemplate}/>}

      {route !== "customizer" && <Footer brandName={t.brandName} brandSuffix={t.brandSuffix}/>}

      {/* Tweaks panel */}
      <TweaksPanel title="TWEAKS / BRAND">
        <TweakSection title="Brand">
          <TweakColor
            label="Brand color"
            value={t.brand}
            onChange={(v)=>setTweak("brand", v)}
            options={["#FF4A1C","#A53B2E","#1F1B16","#3B5A3F","#5A6F8B","#D9A441","#E84A5F","#2E7DBE"]}/>
          <TweakText label="Brand name" value={t.brandName} onChange={(v)=>setTweak("brandName", v.toUpperCase())}/>
          <TweakText label="Brand suffix" value={t.brandSuffix} onChange={(v)=>setTweak("brandSuffix", v.toUpperCase())}/>
        </TweakSection>

        <TweakSection title="Theme">
          <TweakSelect
            label="Paper tone"
            value={t.paperTone}
            onChange={(v)=>setTweak("paperTone", v)}
            options={[
              { value: "warm", label: "Warm Sand" },
              { value: "cool", label: "Cool Newsprint" },
              { value: "neutral", label: "Neutral" },
              { value: "bone", label: "Bone" },
            ]}/>
          <TweakToggle label="Dark mode" value={t.dark} onChange={(v)=>setTweak("dark", v)}/>
          <TweakToggle label="Paper grain texture" value={t.showGrain} onChange={(v)=>setTweak("showGrain", v)}/>
        </TweakSection>

        <TweakSection title="Type">
          <TweakSelect
            label="Font pairing"
            value={t.fontPairing}
            onChange={(v)=>setTweak("fontPairing", v)}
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
            onChange={(v)=>setTweak("layout", v)}
            options={["Default", "Editorial", "Dense"]}/>
        </TweakSection>

        <TweakSection title="Logo">
          <div style={{ fontSize: 12, color: "var(--muted)", lineHeight: 1.5 }}>
            The logo lives at <code style={{ fontFamily: "var(--f-mono)" }}>assets/brand-logo.png</code>.
            Replace it from the file pane to swap it everywhere — header, footer, customizer, templates.
          </div>
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

// ============================================================
// Templates screen (small — gallery)
// ============================================================
function TemplatesScreen({ setRoute, openTemplate }) {
  const { TEMPLATES } = window.PR_DATA;
  const [tag, setTag] = useState("all");
  const tags = ["all", ...Array.from(new Set(TEMPLATES.map(t => t.vibe)))];
  const items = TEMPLATES.filter(t => tag === "all" || t.vibe === tag);

  return (
    <div className="container container--wide" style={{ paddingTop: 32, paddingBottom: 80 }}>
      <div className="eyebrow mb-8">// 38 TEMPLATES — STARTING POINTS</div>
      <h1 className="display" style={{ fontSize: "clamp(60px, 9vw, 130px)", margin: 0, marginBottom: 28 }}>
        DESIGN <em style={{ color: "var(--brand)", fontStyle: "normal" }}>TEMPLATES.</em>
      </h1>
      <p className="fg-muted" style={{ maxWidth: 600 }}>
        Every template is fully editable in the Design Studio — swap colors, replace
        text, drop your own logo on top. Made by our in-house team.
      </p>
      <div style={{ display: "flex", gap: 8, margin: "24px 0", flexWrap: "wrap" }}>
        {tags.map(t => (
          <button key={t} className="chip" aria-pressed={tag === t} onClick={()=>setTag(t)}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="templates" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {items.map(t => <TemplateCard key={t.id} template={t} onClick={()=>openTemplate(t)}/>)}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App/>);

/* global React */

// ============================================================
// Icons — tiny inline SVGs
// ============================================================
const Icon = {
  cart: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M3 5h2l2.5 11h11L21 8H6"/><circle cx="9" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/></svg>,
  search: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/></svg>,
  user: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>,
  text: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M5 6h14M12 6v14M8 20h8"/></svg>,
  image: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>,
  shape: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><circle cx="7" cy="7" r="4"/><rect x="13" y="13" width="8" height="8"/></svg>,
  layers: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5M3 17l9 5 9-5"/></svg>,
  trash: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>,
  eye: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>,
  lock: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>,
  plus: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M12 5v14M5 12h14"/></svg>,
  minus: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M5 12h14"/></svg>,
  arrow: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M5 12h14M13 6l6 6-6 6"/></svg>,
  star: (p) => <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z"/></svg>,
  flip: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M4 7h12M16 7l-3-3M16 7l-3 3M20 17H8M8 17l3-3M8 17l3 3"/></svg>,
  align: (p) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M12 3v18M5 8h14M5 16h14"/></svg>,
};

// ============================================================
// Garment placeholder mockups — SVG silhouettes
// ============================================================
function Garment({ kind = "tee", color = "#F2EBDC", print = null, printScale = 1, printOffset = { x: 0, y: 0 } }) {
  const stroke = "#1F1B16";

  const shapes = {
    tee: (
      <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid meet">
        <path d="M60 30 L80 20 Q100 32 120 20 L140 30 L180 50 L168 92 L150 84 L150 200 L50 200 L50 84 L32 92 L20 50 Z"
          fill={color} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"/>
        <path d="M80 20 Q100 36 120 20" fill="none" stroke={stroke} strokeWidth="2.4"/>
      </svg>
    ),
    long: (
      <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid meet">
        <path d="M60 30 L80 20 Q100 32 120 20 L140 30 L180 50 L196 156 L168 168 L150 122 L150 200 L50 200 L50 122 L32 168 L4 156 L20 50 Z"
          fill={color} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"/>
        <path d="M80 20 Q100 36 120 20" fill="none" stroke={stroke} strokeWidth="2.4"/>
      </svg>
    ),
    hood: (
      <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid meet">
        <path d="M70 14 Q100 4 130 14 L150 36 L184 54 L172 100 L154 92 L154 204 L46 204 L46 92 L28 100 L16 54 L50 36 Z"
          fill={color} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"/>
        <path d="M70 14 Q100 38 130 14" fill="none" stroke={stroke} strokeWidth="2.4"/>
        <path d="M82 36 Q100 56 118 36 L114 86 Q100 96 86 86 Z" fill={color} stroke={stroke} strokeWidth="2.2"/>
        <line x1="92" y1="86" x2="92" y2="120" stroke={stroke} strokeWidth="2"/>
        <line x1="108" y1="86" x2="108" y2="120" stroke={stroke} strokeWidth="2"/>
        <rect x="76" y="160" width="48" height="32" rx="6" fill="none" stroke={stroke} strokeWidth="2"/>
      </svg>
    ),
    cap: (
      <svg viewBox="0 0 200 160" preserveAspectRatio="xMidYMid meet">
        <path d="M40 90 Q40 40 100 36 Q160 40 160 90 L168 102 L32 102 Z" fill={color} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"/>
        <path d="M32 102 Q100 132 168 102 L188 132 L12 132 Z" fill={color} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"/>
        <line x1="100" y1="36" x2="100" y2="102" stroke={stroke} strokeWidth="1.6" strokeDasharray="3 3"/>
      </svg>
    ),
    tote: (
      <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid meet">
        <path d="M70 24 Q70 4 100 4 Q130 4 130 24" fill="none" stroke={stroke} strokeWidth="2.4"/>
        <path d="M40 40 L160 40 L172 200 L28 200 Z" fill={color} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"/>
      </svg>
    ),
    mug: (
      <svg viewBox="0 0 200 180" preserveAspectRatio="xMidYMid meet">
        <rect x="36" y="32" width="116" height="120" rx="6" fill={color} stroke={stroke} strokeWidth="2.4"/>
        <path d="M152 60 Q186 64 186 96 Q186 128 152 132" fill="none" stroke={stroke} strokeWidth="2.4"/>
      </svg>
    ),
    sticker: (
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid meet">
        <path d="M40 30 L160 30 L170 170 L30 170 Z" fill={color} stroke={stroke} strokeWidth="2.4" strokeLinejoin="round"/>
        <path d="M40 30 L160 30 L170 170 L30 170 Z" fill="none" stroke={stroke} strokeDasharray="6 4" strokeWidth="1.4" transform="translate(-6 -6)"/>
      </svg>
    ),
    poster: (
      <svg viewBox="0 0 200 240" preserveAspectRatio="xMidYMid meet">
        <rect x="22" y="14" width="156" height="212" fill={color} stroke={stroke} strokeWidth="2.4"/>
        <line x1="22" y1="42" x2="178" y2="42" stroke={stroke} strokeWidth="1.5"/>
        <line x1="22" y1="200" x2="178" y2="200" stroke={stroke} strokeWidth="1.5"/>
      </svg>
    ),
    case: (
      <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid meet">
        <rect x="56" y="14" width="88" height="200" rx="14" fill={color} stroke={stroke} strokeWidth="2.4"/>
        <rect x="62" y="22" width="76" height="184" rx="10" fill="none" stroke={stroke} strokeWidth="1.2"/>
        <rect x="68" y="34" width="32" height="20" rx="4" fill={stroke} opacity="0.4"/>
      </svg>
    ),
  };

  return (
    <div className="mock">
      {shapes[kind] || shapes.tee}
      {print && (
        <div style={{
          position: "absolute",
          top: "44%",
          left: "50%",
          transform: `translate(calc(-50% + ${printOffset.x}px), calc(-50% + ${printOffset.y}px)) scale(${printScale})`,
          width: kind === "cap" ? "26%" : kind === "mug" ? "36%" : "34%",
          aspectRatio: "1/1",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}>
          {print}
        </div>
      )}
    </div>
  );
}

// ============================================================
// Template artwork — drawn placeholders
// ============================================================
function TemplateArt({ kind, color = "#A53B2E", size = 1 }) {
  const text = (
    <div style={{
      fontFamily: "var(--f-display)",
      color,
      textAlign: "center",
      lineHeight: 0.9,
      letterSpacing: "0.02em",
      transform: "rotate(-2deg)",
      textShadow: "2px 2px 0 rgba(0,0,0,0.1)",
    }}>
    </div>
  );

  const wrap = (children, rotate = -3) => (
    <div style={{
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--f-display)",
      color,
      transform: `rotate(${rotate}deg) scale(${size})`,
      textAlign: "center",
      lineHeight: 0.85,
    }}>{children}</div>
  );

  switch (kind) {
    case "delivery":
      return wrap(
        <div>
          <div style={{ fontSize: "36px", letterSpacing: "0.02em" }}>LOCAL</div>
          <div style={{ fontSize: "60px", letterSpacing: "0.01em" }}>DELIVERY</div>
          <div style={{ fontSize: "12px", fontFamily: "var(--f-mono)", letterSpacing: "0.2em", marginTop: 6 }}>EST. 2024 / NO. 7</div>
        </div>
      );
    case "garage":
      return wrap(
        <div style={{ border: `3px solid ${color}`, padding: "8px 16px", transform: "rotate(2deg)" }}>
          <div style={{ fontSize: "28px" }}>GARAGE</div>
          <div style={{ fontSize: "48px" }}>SALE</div>
        </div>
      , -4);
    case "sunset":
      return (
        <div style={{ width: "70%", aspectRatio: "1/1", position: "relative", transform: "rotate(-2deg)" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "999px", background: color, opacity: 0.9 }}/>
          <div style={{ position: "absolute", inset: "20% 0 0 0", background: "var(--paper-2)", height: "30%" }}/>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: "20%", textAlign: "center", fontFamily: "var(--f-display)", fontSize: 30, color: "var(--ink)" }}>SUNSET</div>
        </div>
      );
    case "cat":
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: "rotate(-3deg)" }}>
          <img src="assets/brand-logo.png" style={{ width: 90, height: 90, filter: color === "#F2EBDC" ? "invert(1)" : "none" }} alt=""/>
          <div style={{ fontFamily: "var(--f-display)", fontSize: 22, color, marginTop: 4 }}>CAT CLUB</div>
        </div>
      );
    case "numeric":
      return wrap(
        <div>
          <div style={{ fontSize: 14, fontFamily: "var(--f-mono)", letterSpacing: "0.3em", color: "var(--ink)" }}>WORKSHOP</div>
          <div style={{ fontSize: 100, color }}>07</div>
          <div style={{ fontSize: 14, fontFamily: "var(--f-mono)", letterSpacing: "0.3em", color: "var(--ink)" }}>/ EST 2024</div>
        </div>
      , -2);
    case "gift":
      return wrap(
        <div>
          <div style={{ fontSize: 16, fontFamily: "var(--f-mono)" }}>WORLD'S</div>
          <div style={{ fontSize: 30 }}>BEST MOM</div>
          <div style={{ fontSize: 60, color }}>★</div>
        </div>
      , -3);
    case "diner":
      return wrap(
        <div>
          <div style={{ fontSize: 18, fontFamily: "var(--f-mono)", color: "var(--ink)" }}>— OPEN —</div>
          <div style={{ fontSize: 56, color }}>LATE</div>
          <div style={{ fontSize: 16, fontFamily: "var(--f-mono)", color: "var(--ink)" }}>24 HRS / DINER</div>
        </div>
      );
    case "stamp":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 16, transform: "rotate(-2deg)" }}>
          {["A+","No.7","★","NEW"].map((t,i)=>(
            <div key={i} style={{
              border: `2px dashed ${color}`,
              padding: 6,
              fontFamily: "var(--f-display)",
              fontSize: 20,
              color,
              textAlign: "center",
              borderRadius: 999,
            }}>{t}</div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

// ============================================================
// Brand logo block (used in header + footer + customizer)
// ============================================================
function BrandMark({ size = 36, name = "PRESSROOM", suffix = "CO." }) {
  return (
    <div className="header__logo">
      <div className="header__logo-img" style={{ width: size, height: size }}>
        <img src="assets/brand-logo.png" alt={name}/>
      </div>
      <div className="header__logo-name">
        {name}<em>{suffix}</em>
      </div>
    </div>
  );
}

// ============================================================
// Banner across the top
// ============================================================
function TopBanner() {
  return (
    <div className="banner">
      <div style={{display:"flex",justifyContent:"center",gap:32,flexWrap:"wrap"}}>
        <span>★ FREE SHIPPING OVER $80</span>
        <span>★ 7-DAY TURNAROUND</span>
        <span>★ NO MINIMUM ORDER</span>
      </div>
    </div>
  );
}

// ============================================================
// Header / nav
// ============================================================
function Header({ route, setRoute, cartCount, brandName, brandSuffix }) {
  const links = [
    ["home", "Shop"],
    ["catalog", "All Products"],
    ["customizer", "Design Studio"],
    ["templates", "Templates"],
  ];
  return (
    <header className="header">
      <div className="container">
        <div className="header__inner">
          <nav className="header__nav">
            {links.map(([id, label])=>(
              <a key={id}
                 className={route === id ? "active" : ""}
                 onClick={() => setRoute(id)}>{label}</a>
            ))}
          </nav>
          <div onClick={()=>setRoute("home")}>
            <BrandMark name={brandName} suffix={brandSuffix}/>
          </div>
          <div className="header__actions">
            <button className="iconbtn" title="Search"><Icon.search width="18" height="18"/></button>
            <button className="iconbtn" title="Account"><Icon.user width="18" height="18"/></button>
            <button className="iconbtn" title="Cart" onClick={()=>setRoute("cart")}>
              <Icon.cart width="18" height="18"/>
              {cartCount > 0 && <span className="iconbtn__badge">{cartCount}</span>}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

// ============================================================
// Footer
// ============================================================
function Footer({ brandName, brandSuffix }) {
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
            <a>Our Story</a>
            <a>The Print Shop</a>
            <a>Sustainability</a>
            <a>Wholesale</a>
          </div>
          <div className="footer__col">
            <h4>Shop</h4>
            <a>New Arrivals</a>
            <a>Bestsellers</a>
            <a>Gift Cards</a>
            <a>Sale</a>
          </div>
          <div className="footer__col">
            <h4>Help</h4>
            <a>Sizing</a>
            <a>Shipping & Returns</a>
            <a>Print FAQ</a>
            <a>Contact</a>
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

// ============================================================
// Product card
// ============================================================
function ProductCard({ product, onClick, onCustomize }) {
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
            {product.colors.slice(0,4).map((c,i)=>(
              <span key={i} className="swatch" style={{ background: c }}/>
            ))}
          </div>
        </div>
        <button
          className="btn btn--sm btn--ghost"
          style={{ marginTop: 6, justifyContent: "center" }}
          onClick={(e)=>{ e.stopPropagation(); onCustomize && onCustomize(product); }}>
          CUSTOMIZE →
        </button>
      </div>
    </div>
  );
}

// ============================================================
// Template card
// ============================================================
function TemplateCard({ template, onClick }) {
  return (
    <div className="tpl" onClick={onClick}>
      <div style={{ position: "absolute", inset: 0, padding: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Garment kind={template.garment} color={template.garment === "poster" || template.garment === "sticker" ? "#F2EBDC" : "#E8DEC6"}
                 print={<TemplateArt kind={template.art} color={template.color} size={0.6}/>}/>
      </div>
      <div className="tpl__label">
        <span className="tpl__label-name">{template.name}</span>
        <span className="tpl__label-tag">{template.vibe}</span>
      </div>
    </div>
  );
}

Object.assign(window, { Icon, Garment, TemplateArt, BrandMark, TopBanner, Header, Footer, ProductCard, TemplateCard });

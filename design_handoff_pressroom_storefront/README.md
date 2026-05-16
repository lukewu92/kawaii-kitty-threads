# Handoff: Pressroom Co. — Custom Apparel Storefront & Product Customizer

## Overview

A full-flow print-on-demand storefront for custom apparel & gifts (T-shirts, hoodies, caps, totes, mugs, stickers, posters, phone cases). Features a homepage with hero/templates/categories/reviews, a filterable catalog, product detail pages, a **full-featured design studio** (multi-layer customizer with text/image/shape layers, per-view designs, 3D preview, shareable URLs), templates gallery, and cart.

Built as a "design system in a box" — a brand color, logo, font pairing, paper tone, and layout density are all swappable via a runtime Tweaks panel, so the same codebase can be themed to any apparel brand.

**Aesthetic direction:** Retro / streetwear — condensed display type (Anton), halftone textures, paper grain overlay, hand-stamped tape labels, marquee tickers, heavy borders with offset shadows, oversized typography that runs into the edges. Inspired by zine design, screen-print posters, and skate/workwear catalogs.

---

## About the Design Files

The files in this bundle are **design references created in HTML/JSX** — high-fidelity prototypes showing intended look, layout, interactions, and behavior. They are **not production code to copy directly**.

The task is to **recreate these designs in the target codebase's existing environment** — production-grade React/Next.js + a real headless commerce backend (Shopify Hydrogen, Medusa, BigCommerce, Saleor, or custom), or another framework appropriate to the project. Use the codebase's established patterns, component libraries, state management, and routing.

The customizer in particular is a *visual spec only* — in production you'll want a real canvas library (Fabric.js, Konva, or Polotno) behind it for proper hit-testing, transforms, layer manipulation, undo/redo, export to print-ready files, and integration with a print-on-demand fulfillment API (Printful, Printify, Gelato, or in-house production).

---

## Fidelity

**High-fidelity (hifi).** Pixel-perfect mockups with final colors, typography, spacing, copy, and interactions. Recreate the UI faithfully using the target codebase's existing libraries and patterns. All design tokens (colors, type scale, spacing, shadows, radii) are itemized below — extract them into the codebase's token system.

---

## Tech recommendations

| Concern | Recommendation |
|---|---|
| Framework | **Next.js 14+ (App Router)** with React Server Components for product/catalog pages, client components for the customizer |
| Commerce backend | **Shopify Hydrogen** (fastest path) or **Medusa.js** (self-hosted, open-source). Both expose product catalog, cart, checkout, and customer auth. |
| Customizer canvas | **Fabric.js** or **Polotno SDK** — both handle layers, text/image/shape, transforms, export to PNG/SVG. Polotno is purpose-built for product customizers; Fabric is general-purpose and free. |
| Print-on-demand | **Printful API**, **Printify API**, or **Gelato API** for fulfillment. Their APIs accept the print-area PNG you export from the canvas + a product SKU + size/color and handle production + shipping. |
| Styling | **Tailwind CSS** with the token mapping in this doc, or **CSS modules** + custom-property tokens. The current design uses CSS custom properties throughout — port that pattern. |
| State | **Zustand** or **Jotai** for customizer state (lots of frequent updates); Server actions / React Query for cart and catalog. |
| Forms / inputs | **react-hook-form** + **zod** validation |
| Fonts | Google Fonts via `next/font` — Anton, Archivo, JetBrains Mono (defaults); Bebas Neue, Oswald, Manrope, Space Grotesk, Archivo Black, DM Serif Display, Caveat, Bungee (optional pairings) |

---

## Routes / Screens

The current single-page React prototype maps to these routes:

| Route | Component | Purpose |
|---|---|---|
| `/` | `HomeScreen` | Marketing homepage with hero, templates, categories, bestsellers, reviews, CTA |
| `/shop` | `CatalogScreen` | Filterable product grid (category, print method, price, features) |
| `/shop/[handle]` | `ProductScreen` | Product detail page with gallery, color/size pickers, accordion specs |
| `/templates` | `TemplatesScreen` | Gallery of pre-made design templates, filterable by vibe |
| `/studio` or `/customize/[productId]` | `CustomizerScreen` | Full design studio — layers, text/image/shape tools, per-view designs, 3D preview, share links |
| `/cart` | `CartScreen` | Shopping cart with line items, promo code, summary, checkout CTA |
| Empty cart state | `CartScreen` empty | Big "nothing here yet" with cross-sell grid |

All routes share `<Header>` (sticky nav) + `<Footer>` (big-type wordmark, 4-col link grid).

---

## Design Tokens

These live in `styles.css` as CSS custom properties. Port to the codebase's token system (Tailwind config, CSS vars, design tokens JSON).

### Colors — light theme (default "warm sand")
```
--brand:    #FF4A1C       /* primary action / ink — replaceable per brand */
--accent:   #1F1B16       /* secondary punch (= ink) */
--ink:      #14110D       /* near-black, all type & strokes */
--paper:    #F2EBDC       /* warm off-white background */
--paper-2:  #E8DEC6       /* deeper paper, cards/hover */
--line:     #1F1B16 @ 40%
--line-soft:#1F1B16 @ 13%
--muted:    #6B6258
```

### Colors — dark theme
```
--paper:    #14110D
--paper-2:  #1F1B16
--ink:      #F2EBDC
--line:     #F2EBDC @ 33%
--line-soft:#F2EBDC @ 13%
--muted:    #968B7C
```

### Alternative paper tones (selectable in Tweaks)
| Tone | --paper | --paper-2 | --ink |
|---|---|---|---|
| Warm Sand (default) | #F2EBDC | #E8DEC6 | #14110D |
| Cool Newsprint | #ECEEEF | #DEE2E4 | #0E1218 |
| Neutral | #EFEDE8 | #E2DFDA | #15140F |
| Bone | #F5F1E8 | #E9E3D2 | #1A1814 |

### Brand color swatches (curated in Tweaks)
```
#FF4A1C  Vermilion (default)
#A53B2E  Brick
#1F1B16  Ink
#3B5A3F  Forest
#5A6F8B  Slate Blue
#D9A441  Mustard
#E84A5F  Coral Red
#2E7DBE  Workshop Blue
```

### Typography

**Default font pairing:**
- `--f-display`: **Anton** (Google Fonts), fallback Oswald, Archivo Narrow, Impact, sans-serif
- `--f-body`: **Archivo** (Google Fonts), fallback Helvetica Neue, Helvetica, Arial
- `--f-mono`: **JetBrains Mono** (Google Fonts), fallback IBM Plex Mono, ui-monospace

**Alternative pairings (selectable in Tweaks):**

| ID | Display | Body | Mono |
|---|---|---|---|
| `anton-archivo` (default) | Anton | Archivo | JetBrains Mono |
| `bebas-space` | Bebas Neue | Space Grotesk | IBM Plex Mono |
| `oswald-inter` | Oswald | Manrope | JetBrains Mono |
| `archivo-black` | Archivo Black | Archivo | IBM Plex Mono |

**Type scale (used throughout):**

| Class | Usage | Size | Family | Weight | Letter-spacing | Line-height | Transform |
|---|---|---|---|---|---|---|---|
| `.display` | Display text base | inherit | display | 400 | 0.005em | 0.88 | uppercase |
| Hero title | Home hero `<h1>` | clamp(72px, 11vw, 168px) | display | 400 | -0.01em | 0.86 | uppercase |
| Section title | `<h2>` per section | clamp(40px, 6vw, 80px) | display | 400 | normal | 0.9 | uppercase |
| Product title (card) | `.card__title` | 22px | display | 400 | 0.01em | 1 | uppercase |
| Product title (PDP) | `.pdp__title` | 64px | display | 400 | normal | 0.9 | uppercase |
| Body | Default | 15px / 1.45 | body | 400 | normal | 1.45 | none |
| Eyebrow | Section markers `// 01 — …` | 11px | mono | 400 | 0.18em | 1.45 | uppercase |
| Mono small | Buttons, tags, meta | 11px | mono | 400 | 0.08em–0.14em | 1 | uppercase |
| Footer big | `.footer__big` | clamp(80px, 13vw, 220px) | display | 400 | -0.01em | 0.86 | uppercase |

### Spacing
4px-based scale. Section padding: 56px vertical (40px on tablet, 32px on mobile). Container max-widths: 1440px standard, 1640px wide. Container side padding: 32px desktop, 20px tablet, 14px mobile.

### Radii
```
--radius:    4px       /* default — most components */
--radius-lg: 8px       /* rare, larger panels */
999px                  /* fully round — chips, icon buttons */
```

### Borders
```
--bw:        1.5px     /* hairlines on chips, cards, inputs, layers */
--bw-heavy:  2.5px     /* buttons, primary frames, header bottom, hero shirt */
```

### Shadows
The signature streetwear "offset hard shadow" — no blur, solid ink color:
```
Button rest:    box-shadow: 2px 2px 0 var(--ink)
Button hover:   transform: translate(-1px,-1px); box-shadow: 3px 3px 0 var(--ink)
Button active:  transform: translate(1px,1px);   box-shadow: 1px 1px 0 var(--ink)
Card hover:     transform: translate(-2px,-2px); box-shadow: 4px 4px 0 var(--ink)
Cat hover:      transform: translate(-2px,-2px); box-shadow: 4px 4px 0 var(--ink)
3D modal:       box-shadow: 6px 6px 0 var(--brand)
```

### Textures / decoration
- **Paper grain overlay** — fixed-position SVG fractal-noise filter, `mix-blend-mode: multiply`, 18% opacity, applied to `body::before`. Toggleable via Tweaks.
- **Halftone dot grid** — `radial-gradient(var(--ink) 1.1px, transparent 1.4px); background-size: 6px 6px`. Used on hero shirt backgrounds, category card art.
- **Stripes** — `repeating-linear-gradient(-45deg, var(--ink) 0, var(--ink) 6px, transparent 6px, transparent 14px)`. Reserved for decorative panels.

---

## Components

Each is fully specified in the JSX files; the inventory below is for fast lookup. Recreate using the codebase's component primitives.

### Atoms

| Component | Key props | Notes |
|---|---|---|
| `Button` | `variant: default \| primary \| ghost`, `size: sm \| md \| lg` | Heavy 2.5px border + 2px ink offset shadow. Display font, uppercase, 0.04em tracking. |
| `Chip` | `pressed: bool`, `variant: brand` | Pill, 1.5px border, mono font 11px, hover-fills-ink. |
| `IconButton` | `badge?` | 40×40 round, hairline border. Shows count badge top-right (cart icon). |
| `Tape` | `children` | Brand-color label rotated -3°, mono 10px, used as "NEW" / "VIEW · FRONT" markers. |
| `Burst` | `children` | Brand-color pill rotated -4°, mono 10px, used as "FROM $38" callouts. |
| `Eyebrow` | `children` | Mono 11px / 0.18em / uppercase / muted color. Section markers like `// 01 — START WITH A TEMPLATE`. |
| `Marquee` | content array | Animated horizontal scroll, 28s linear infinite. Ink bg / paper text. |
| `Banner` | links | Top promo strip, brand bg, mono uppercase, 18% letter-spacing. |

### Garment mockups (`<Garment>`)

SVG silhouettes per product type. **In production, replace with photographed product images** (one per color × view). The SVGs in this prototype are placeholders.

Kinds: `tee`, `long` (long-sleeve), `hood`, `cap`, `tote`, `mug`, `sticker`, `poster`, `case`.

Each takes `color` (fills the silhouette) and optional `print` (a React node positioned in the front print area). Print position varies by garment:
- `tee`/`long`/`hood`/`tote`: top 40%
- `cap`: top 30%
- `mug`: top 44%
- `poster`/`sticker`: centered

### Header

Sticky, 64px tall, 2.5px ink bottom border, paper bg with `backdrop-filter: blur(8px)`. Three-column grid: nav (left) / wordmark (center) / actions (right). On tablet/mobile, nav drops below as a horizontal-scrolling strip.

**Wordmark composition:** 36×36 dark square containing the brand logo image (white-inverted), followed by the brand name in display font. The suffix (`CO.`) sits in a brand-color box: `<span>PRESSROOM</span><em>CO.</em>` where `em` has `background: brand; color: white; padding: 0 6px`.

**Actions:** Search, Account, Cart icon-buttons (40×40 round, hairline border). Cart shows a brand-color badge with item count.

### Footer

Dark ink section. Massive 3-line wordmark at top (`MAKE IT. / WEAR IT. / SHIP IT.`) in display font, clamp(80px, 13vw, 220px). The third line is brand color. Below: 4-column link grid (Brand / Shop / Help / Newsletter), thin paper-color divider, copyright row in mono 11px.

### Product card

| Element | Spec |
|---|---|
| Wrapper | 1.5px ink border, 4px radius, paper bg, hover translates -2,-2 + 4px offset shadow |
| Image | 4:5 aspect, paper-2 bg, halftone dot overlay, bottom hairline |
| Tag | Top-left, absolute, ink bg / paper text, 10px mono uppercase, 3px radius. Variant `--brand` uses brand bg/white. |
| Title | Display font, 22px, uppercase, line-height 1 |
| Price | Display font, 18px |
| Swatches | 14×14 round, 1.5px ink border, color fills |
| Customize button | `.btn--sm.btn--ghost`, full-width centered |

### Category card

5:4 aspect, padding 18px 16px. Layout: small mono number (`[ 01 / 08 ]`) top-left, garment artwork in a circular halftone "patch" top-right (offset -8px), name in 32px display font bottom-left, count + blurb in 11px mono.

### Template card (`.tpl`)

4:5 aspect, 1.5px ink border. Garment thumbnail centered (smaller mock with template art applied as print). Black label bar at the bottom spanning full width: template name (display 18px) on the left, vibe tag (mono 10px) on the right.

### PDP (`/shop/[handle]`)

Two-column layout (1.1fr / 0.9fr), 40px gap, 80px bottom padding.

**Left — Gallery:** 80px-wide thumb column + main 1:1 frame. Thumbs are pressable squares with view labels (FRONT / BACK / DETAIL). Main frame has a 2.5px ink border, gets a tape label top-left and floating action buttons (zoom, flip) bottom-right.

**Right — Info column:**
1. Eyebrow with category + product number
2. `.pdp__title` (display 64px)
3. Price (display 36px) + 5-star + review count
4. 18px max-width paragraph description
5. Color picker — 36×36 round buttons with 1.5px ink border, pressed state adds an offset-by-5px ring
6. Size picker — 44px min-width / 40px tall pills, mono 12px, pressed = ink bg
7. Quantity stepper (round capsule) + full-width primary CTA "ADD TO CART — $XX"
8. Secondary CTA "CUSTOMIZE THIS → DESIGN STUDIO"
9. 2×2 service grid (Free Shipping / 7-Day Turn / No Minimums / Union Made) — internal ink borders
10. Accordion: Fabric+Fit, Print Methods, Care

**Below:** "You might also want" — 4-up related products grid.

### Catalog (`/shop`)

H1: `EVERY <em>BLANK</em> WE GOT.` clamp(48px, 6.5vw, 96px).

Sort row aligned right: mono "SORT BY:" + chips for Featured / Price ↑ / Price ↓ / Newest.

Two-column body: 240px sticky filter sidebar + product grid (4 cols at default density, 3 at editorial, 5 at dense). On tablet, sidebar moves above the grid.

**Filter sidebar contents:**
- Category — chip group, includes "ALL · N" count
- Print method — All / Screen / DTG / Embroidered / Riso
- Price — single-thumb slider with $6 / $100+ labels
- Features — checkbox-like chips (No Minimum, Eco Cotton, etc.)
- "Start From Scratch" CTA in a dashed-top section

### Customizer (`/studio`) — most complex screen

Three-column desktop grid: **248px left panel | flexible canvas | 320px right panel**. Top-bordered with hairline. Height = `100vh - header - banner`.

On mobile/tablet the studio stacks: canvas (56vh) → left panel → right panel.

#### Left panel — Tools

**Top:** 4-tab nav (`LAYERS / TEXT / IMAGES / SHAPES`). Each tab has an icon + label in mono 10px. Pressed tab = ink bg / paper text.

**Tab: LAYERS** — vertical list, newest on top (`[...layers].reverse()`).
Each row:
- 28×28 icon square (text/image/shape)
- Layer name (truncates)
- Eye / Lock / Trash action buttons (50% opacity, 100% on hover)
- Pressed (selected) row = brand bg / white text

Bottom of list: stacked `+ TEXT / + IMAGE / + SHAPE` small buttons.

**Tab: TEXT** — 2-col font preset grid (6 presets — Anton / Archivo / Jet Mono / Serif / Script / Bungee). Each preset is a pressable cell showing `AbcDef` in that font + label below. Clicking applies to selected text layer, or adds new text if nothing's selected. Below: "+ Add Text Layer" primary button, then a "Quick Phrases" chip list (EST. 2024, NO. 7, LIMITED EDITION, MADE BY HAND, HOMETOWN HERO, SHIP IT).

**Tab: IMAGES** — "Your Logo" block showing the brand logo image; "+ Drop on Garment" adds it as a layer. Then a 3-col "Stamp Library" grid (text-only glyphs like ★ ✦ ✺ ♥ NO. 07 EST 24 APPROVED LIMITED) and a dashed "Upload" cell.

**Tab: SHAPES** — 3-col grid of basic shapes (star, circle, square, line, dot, heart) and a "Borders" sub-grid.

#### Center — Canvas

Light paper-2 grid background (16px halftone dot pattern). The garment mockup centered, 70% width / 4:5 aspect (max 540px). The print area is a dashed brand-color rectangle overlay at the print position; the area label (`PRINT AREA · 12×16"`) sits above the dashed border in mono 10px brand color; 10×10 paper-color resize handles at each corner (visual only in current prototype).

**Top toolbar (centered, floating pill, paper bg + 1.5px ink border):** Undo / Redo / Guides toggle / Center / Zoom %.

**Bottom-left:** View toggle pill (FRONT / BACK / SLEEVE) — each shows a layer-count badge if non-empty.

**Bottom-right:** "3D Preview" + "Share Link" small buttons.

#### Right panel — Properties (context-sensitive)

Header strip: "EDIT — [Layer Name]" or "PRODUCT" when nothing selected.

**Product block (always visible):** Product picker (`<select>` grouped by category), then color swatches (26×26 rounded, 1.5px ink border).

**When a TEXT layer is selected:**
- TEXT — multi-line textarea
- FONT — `<select>` of font presets
- SIZE — slider, 8–120px
- COLOR — 8 swatches
- ALIGN — 3-button segmented (Left / Center / Right)
- STYLE — 3-button segmented (Straight / Arch / Circle)
- ROTATION — slider, -45° to +45°

**When an IMAGE layer is selected:** Image preview, scale slider 20–200%, rotation -180° to +180°, Effect (None / Mono / Halftone).

**When a SHAPE layer is selected:** Shape switcher (Star / Circle / Square / Line), color swatches, scale slider.

**Always below:** PRINT METHOD (AUTO) block showing detected method + price impact.

**Quick Templates** strip — 2×2 mini-template grid, click to replace canvas layers.

**Sticky footer:** Subtotal + primary "ADD TO CART →" button.

#### Behaviors

- **Per-view design state** — `layersByView = { front: [], back: [], sleeve: [] }`. Switching the bottom view toggle swaps which array is displayed/edited. The 3D preview shows all three together.
- **Inline text editing** — Double-click any text layer on the canvas. The element becomes `contentEditable`, with a dashed brand-color outline. Enter or Escape commits; blur also commits. The right-panel TEXT field stays in sync.
- **Share Link** — Encodes `{ p: productId, c: color, v: view, l: layersByView }` to a base64 hash (`#design=…`) and copies the URL to clipboard. On page load, if a `#design=` hash is present, the customizer rehydrates from it. A toast confirms the copy (200ms slide-up, auto-dismiss 2.4s).
- **3D Preview** — A modal opens with a CSS 3D scene: a 320×380 container with `transform-style: preserve-3d` containing three faces of the garment positioned at `rotateY(0/120/240deg) translateZ(180px)`. The wrapper auto-spins via `requestAnimationFrame` (0.04°/ms) until the user drags on it (pointer events accumulate horizontal delta × 0.6 into the angle). Click a view label to snap to that side.
- **Template loading** — Clicking a template in the Templates page or right-panel quick-templates calls `makeTemplateLayers(art)` which returns a fresh array of seed layers and replaces the current view's layers. Templates also seed the product type (e.g. "Sunset Loop" picks a poster, "Best Mom Mug" picks a mug).

#### Layer data model

```ts
type Layer =
  | { id: string; type: "text";  name: string; text: string;
      font: FontPresetId; size: number; color: string;
      x: number; y: number; rot: number; scale: number;
      visible: boolean; locked: boolean }
  | { id: string; type: "image"; name: string; src: string;
      x: number; y: number; rot: number; scale: number;
      visible: boolean; locked: boolean }
  | { id: string; type: "shape"; name: string;
      shape: "star" | "circle" | "square" | "line" | "dot" | "heart";
      color: string; x: number; y: number; scale: number;
      visible: boolean; locked: boolean };
```

### Cart (`/cart`)

Two-column: line items (1.4fr) + sticky summary (0.6fr).

**Empty state:** Centered. Eyebrow `// CART · EMPTY`, huge headline `NOTHING HERE / YET.`, support copy, two CTAs (Browse Blanks / Open Studio), then a "Something to start with" 4-up product grid.

**Cart item row:** 100px square thumbnail (with garment mockup + optional "CUSTOM" tape) | name/meta/qty-stepper | price + edit/remove icons.

**Below items:**
- Promo row (dashed border, "TRY ROAD2024" hint, brand-color confirmation when applied)
- 4-up service grid (7-Day Turn / Free Over $80 / Real People / Guaranteed)

**Summary card:** Subtotal / Shipping (free over $80) / Est. Tax (8% calc) / Promo (if applied) / Total in display 28px. Primary CTA "CHECKOUT — SECURE →", secondary "KEEP SHOPPING", payment badges row in mono.

### Templates (`/templates`)

Filterable gallery — vibe chips at top (All, Service crew, Type only, Riso poster, Hand-drawn, etc.) and a 4-up grid below. Each card opens the customizer with its layers pre-seeded and a matching product type.

---

## Interactions & Behavior

### Navigation flows
- **Home → Templates** (header link or "See all 38" button) → Customizer (clicking a template card)
- **Home → Catalog** ("Browse Blanks") → PDP (click product card) → Cart (Add to Cart) or Customizer (Customize button)
- **Catalog → PDP**: product card click. **Catalog → Customizer**: card's "Customize →" CTA.
- **Customizer → Cart**: Add-to-Cart in right panel footer.
- **Cart empty → Catalog / Customizer**: CTAs in empty state.
- **Cross-sell from PDP**: "You might also want" cards navigate to that product's PDP.

### Hover states
- **Buttons:** translate -1,-1 + offset shadow grows from 2px to 3px (80ms ease).
- **Buttons :active:** translate +1,+1 + offset shadow shrinks to 1px.
- **Cards (product/category/template):** translate -2,-2 + 4px offset shadow appears.
- **Chips:** static; pressed state = ink fill / paper text.
- **Nav links:** bottom border becomes ink (active = brand color).
- **Icon buttons:** fill with ink, text flips to paper.
- **Layer rows in customizer:** selected row gets brand bg.

### Animations
- **Marquee:** `animation: marq 28s linear infinite` — translates the inner track from 0 to -50%. Content is doubled in source so the loop seams.
- **Toast in customizer:** `keyframes toastIn` — 200ms ease, slides up 8px + fades in.
- **3D preview auto-spin:** requestAnimationFrame, 0.04°/ms. Pauses on drag start or pause-button click.
- **3D snap-to-view:** sets target angle, 200ms ease-out transition.
- **Customizer canvas drag** (not yet implemented in prototype — TODO): layers should support pointer-drag with x/y delta accumulation, snapping to print-area bounds.

### Form behaviors
- **Newsletter input + GO button** — single inline group, GO is brand-color primary, no spacing.
- **Promo code input** — uppercase as you type. `ROAD2024` triggers a 10% discount row.
- **Quantity steppers** — `−` and `+` buttons, min 1.

### Responsive breakpoints
- **≤1024px (tablet):** Header nav drops to a second row, sidebar layouts collapse, hero stacks, grids go 4→3 cols, customizer becomes vertical stack.
- **≤640px (mobile):** Grids → 2 cols, hero stacks fully, customizer canvas takes 50vh, only one banner message shows, buttons get full-width treatment in the hero.
- **≤380px (small phone):** Headline sizes drop further.

Desktop styles are authoritative — mobile is purely additive media-query overrides. **Don't rewrite desktop in a "mobile-first" pass** without recreating the exact desktop layout first.

---

## State Management

### Customizer state (most complex — use Zustand or Jotai)
```ts
interface CustomizerState {
  product: Product;
  garmentColor: string;
  view: "front" | "back" | "sleeve";
  layersByView: Record<View, Layer[]>;
  selectedLayerId: string | null;
  printArea: { x: number; y: number; w: number; h: number };
  showGuides: boolean;
  toast: string | null;
  show3D: boolean;
  // Derived:
  layers: Layer[];          // = layersByView[view]
  selected: Layer | null;   // = layers.find(l => l.id === selectedLayerId)
}
```

Actions: `setProduct`, `setGarmentColor`, `setView`, `addLayer(type)`, `updateLayer(id, patch)`, `deleteLayer(id)`, `loadTemplate(art)`, `shareDesign()`, `setSelected(id)`, `toggleVisible(id)`, `toggleLock(id)`.

### Cart state
```ts
interface CartItem {
  product: Product;
  color: string;
  size: string;
  qty: number;
  custom?: boolean;
  design?: { layersByView: Record<View, Layer[]>; productId: string };
}
type Cart = CartItem[];
```

Actions: `addItem`, `updateQty(idx, delta)`, `removeItem(idx)`, `applyPromo(code)`.

In production, persist to the commerce backend's cart endpoint (Shopify cart API / Medusa cart). Don't keep cart purely client-side.

### Tweaks state (theming — runtime only, useful for white-labeling demos; in production these are build-time tokens)
```ts
interface Tweaks {
  brand: string;          // hex
  paperTone: "warm" | "cool" | "neutral" | "bone";
  dark: boolean;
  fontPairing: "anton-archivo" | "bebas-space" | "oswald-inter" | "archivo-black";
  layout: "Default" | "Editorial" | "Dense";
  brandName: string;
  brandSuffix: string;
  showGrain: boolean;
}
```

Apply by mutating CSS custom properties on `:root` whenever values change (see `app.jsx` `useEffect` for the current implementation pattern).

---

## Backend integration checklist

When wiring this up to real commerce:

1. **Products** — Source from Shopify (Storefront API) or Medusa. The `data.jsx` array mirrors the schema you'll need: `id, cat (category handle), name, price, colors[], sizes[], tag?, garment (silhouette key)`.
2. **Product images** — Replace `<Garment>` SVG placeholders with photographed product images. Variant images by color, plus FRONT/BACK/DETAIL view images per color.
3. **Categories** — `data.jsx CATEGORIES` is the taxonomy. Map to your backend's collection/category records.
4. **Cart** — Replace client-side `cart` state with cart API calls. Persist line items, including custom design payloads (see Custom design checkout below).
5. **Customizer → Print-on-demand integration:**
   - On "Add to Cart" for a custom item, **export the print area as PNG** at the production resolution (e.g. 4500×5400px for 15"×18" at 300dpi). Use Fabric.js's `canvas.toDataURL` or html-to-image for HTML/CSS-based composition.
   - Attach the PNG + product variant ID + size as a custom cart line item attribute.
   - On order placement, forward to Printful/Printify/Gelato API to trigger production.
6. **Auth / Account icon** — Wire to your auth provider (Shopify Customer accounts, Auth.js, Clerk, etc.).
7. **Search icon** — Implement product search; results screen not in this design (add modal or `/search` route).
8. **Shareable design URLs** — In production, store the design state server-side keyed by a short ID, then the share URL is `/d/[id]` instead of a long hash. Saves URL length and lets you analyze popular designs.
9. **Templates** — In production, these should be editable from an admin panel. Store as records with name, vibe, garment type, and a layers array (same shape as customizer state).

---

## Assets

| File | Source | Notes |
|---|---|---|
| `assets/brand-logo.png` | User-uploaded | Tabby cat illustration, transparent PNG. Used in header logo box (inverted to white), footer wordmark, customizer Images panel, template card art ("Cat Club" template). In production, the brand should provide a vector logo (SVG) and a small mark. |

**Photography needed** (not in this prototype):
- One product image per category × view (front/back/detail), per color variant. ~80 SKUs × 3 views × ~3 colors = ~720 product photos for full coverage. Phase 1 can do front + 1 color = ~80 images.
- 3–5 lifestyle hero images for the home hero (currently a placeholder SVG mockup).
- Template thumbnails (currently rendered from `TemplateArt` SVG placeholders) — once a brand has its own template designs, replace with rendered thumbnails of each.

**Fonts:** Load via `next/font` from Google Fonts: Anton, Archivo, Archivo Black, Bebas Neue, Oswald, Manrope, Space Grotesk, JetBrains Mono, IBM Plex Mono, DM Serif Display, Caveat, Bungee.

---

## Files in this bundle

```
design_files/
├── Pressroom Storefront.html      # Entry point — open this in a browser
├── styles.css                      # All design tokens + component styles + responsive media queries
├── app.jsx                         # Root <App>, routing state, Tweaks panel wiring
├── data.jsx                        # CATEGORIES, PRODUCTS, TEMPLATES, REVIEWS arrays
├── components.jsx                  # Icons, Garment, TemplateArt, BrandMark, TopBanner, Header, Footer, ProductCard, TemplateCard
├── tweaks-panel.jsx                # Runtime theming panel (port to build-time tokens in production)
├── assets/
│   └── brand-logo.png              # Demo logo (user-uploaded cat)
└── screens/
    ├── home.jsx                    # HomeScreen — hero, marquee, templates, categories, bestsellers, how-it-works, reviews, CTA
    ├── catalog.jsx                 # CatalogScreen — filter sidebar + product grid
    ├── product.jsx                 # ProductScreen — PDP with gallery, options, accordion
    ├── customizer.jsx              # CustomizerScreen + Preview3D + LayerRender + makeTemplateLayers + STARTER_LAYERS + FONT_PRESETS
    └── cart.jsx                    # CartScreen + empty state
```

**Recommended reading order for the implementing developer:**
1. `styles.css` — see all design tokens at a glance, especially `:root` custom-property block and the section/component selectors. Port these tokens to your codebase first.
2. `components.jsx` `Header`, `Footer`, `BrandMark` — shared chrome.
3. `screens/home.jsx` — establishes the section rhythm and typography patterns.
4. `screens/catalog.jsx` + `screens/product.jsx` — standard commerce screens.
5. `screens/customizer.jsx` — the hardest piece; read the layer model first, then `CustomizerScreen`, then `LayerRender` and `Preview3D`.

---

## Out of scope / future work

These are *not* in the prototype but would be expected in production:

- Actual draggable layer manipulation on the canvas (current prototype has selection but not drag/resize/rotate via pointer)
- Undo / redo history (the toolbar shows buttons but they're not wired)
- Save designs to a user account / "My Designs" page
- Account / profile screens
- Checkout flow (the prototype's "Checkout — Secure →" button isn't wired)
- Search modal + search results page
- Product reviews page (only a strip of 3 is shown on home)
- Wholesale / bulk-order quote flow
- Order tracking / "My Orders"
- Help center / FAQ pages
- Sizing chart modal (PDP has a "Size Guide" link but it's not implemented)
- Email confirmation / receipt designs
- Mobile-specific photo gallery interactions on PDP (swipe carousel)
- Loading skeletons / empty states for catalog filtering
- Real product photography (replace SVG `<Garment>` mockups)

If any of these are needed for launch, design them next.

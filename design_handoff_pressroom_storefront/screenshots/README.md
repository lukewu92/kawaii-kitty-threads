# Screenshots

Visual reference captures of the Pressroom Co. storefront at desktop width (1440px). All screenshots come from the working HTML prototype in `../design_files/`.

For **mobile and tablet layouts**, open the prototype in a browser and resize:
- **Tablet:** ≤ 1024px width
- **Mobile:** ≤ 640px width

The responsive media queries are at the bottom of `../design_files/styles.css`. Full responsive behavior is documented in `../README.md` under "Responsive breakpoints."

## Inventory

| # | Screenshot | Shows |
|---|---|---|
| 01 | `01_desktop_home_hero.png` | Home hero — display headline, hero shirt mockup, primary CTAs, marquee strip below. |
| 02 | `02_desktop_home_templates.png` | Home — "Pick One. Make It Yours." templates section + first row of category cards. |
| 03 | `03_desktop_home_categories.png` | Home — full category grid (4×2). |
| 04 | `04_desktop_home_bestsellers.png` | Home — Bestsellers product grid + "Three Steps Flat" how-it-works section. |
| 05 | `05_desktop_home_footer.png` | Home — Reviews strip + final CTA + giant footer wordmark. |
| 06 | `06_desktop_catalog.png` | All Products — filterable catalog with sticky sidebar, sort chips. |
| 08 | `08_desktop_product_detail.png` | Product detail page — gallery, color/size pickers, CTAs, service grid. |
| 09 | `09_desktop_templates.png` | Templates page — vibe-tag filters + template grid. |
| 10 | `10_desktop_customizer.png` | Design Studio — full 3-column layout with "Local Delivery" template loaded as editable layers. |
| 11 | `11_desktop_customizer_3d.png` | Design Studio — 3D Preview modal showing all 3 views on a rotating cylinder. |
| 12 | `12_desktop_cart.png` | Cart — with 1 item, promo input, summary panel. |

## Key visual elements to preserve

When implementing, pay close attention to these recurring details from the screenshots:

- **The brand orange used as accent only** — never as a flood. It punches one word per headline, tags ("NEW," "BESTSELLER"), CTAs, cart badge, and the footer's third wordmark line.
- **Heavy black borders + offset hard shadows** on buttons and cards (2px ink shadow, no blur). On hover the shadow grows to 3–4px and the element shifts -1, -1 px. Signature streetwear interaction.
- **Display type runs huge** — hero clamp(72px, 11vw, 168px), footer clamp(80px, 13vw, 220px). Letting type bleed off the edges is intentional.
- **Paper grain texture** sits behind everything at 18% multiply blend. Without it the design feels too clean / digital.
- **Halftone dot pattern** on hero shirt + product card image backgrounds + category card art.
- **Mono uppercase labels** with wide letter-spacing (0.12em–0.18em) for eyebrows (`// 01 — START WITH A TEMPLATE`), chips, badges, and meta.
- **`PRESSROOM` wordmark** — display font with `CO.` in a brand-color box (`<span>PRESSROOM</span><em style="background: brand; color: white; padding: 0 6px">CO.</em>`).
- **Marquee ticker** between hero and content — moves continuously, contains brand-color dots between phrases.

## Not captured (verify in browser)

- Mobile (390×844) and tablet (768×1024) layouts — see `styles.css` media-query blocks
- Hover states on buttons + cards (translation + shadow growth)
- Toast on share-link copy
- Inline text-editing state (dashed outline) when double-clicking a text layer
- Empty cart state — different layout than the populated cart shown
- Dark mode — toggleable via the Tweaks panel
- Alternative brand colors, paper tones, and font pairings (8 brand swatches, 4 paper tones, 4 font pairings curated in the Tweaks panel)

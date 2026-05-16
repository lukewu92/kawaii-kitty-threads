import type { Layer, GarmentView, PrintSizeTier } from "./data";

// Approximate fractional bounding box for a single layer. All values are
// fractions of the (square) print-area edge. Rotation is ignored for v1
// — refinement later if it matters for tier picks.
export function estimateLayerSize(layer: Layer): { w: number; h: number } {
  const scale = layer.scale ?? 1;
  if (layer.type === "text") {
    const text = layer.text || "";
    const fontFrac = layer.size;
    // Mean glyph aspect ratio (~0.6 for sans). Multiline isn't accounted for.
    const naturalW = text.length * fontFrac * 0.6;
    const boxFrac = layer.boxWidth ?? 2.0;
    const w = Math.min(naturalW, boxFrac) * scale;
    const h = fontFrac * 1.4 * scale; // line height
    return { w, h };
  }
  if (layer.type === "image") {
    const s = 0.225 * scale;
    return { w: s, h: s };
  }
  if (layer.type === "shape") {
    if (layer.shape === "line") return { w: 0.30 * scale, h: 0.01 * scale };
    return { w: 0.12 * scale, h: 0.12 * scale };
  }
  return { w: 0, h: 0 };
}

// Union bounding box of all visible layers in cm.
// Print area is rendered as a square in pixels; cm dimensions are rectangular.
// We convert fractional w/h to cm using the longer print dimension as the
// reference so the bbox doesn't *under*state the actual size on garment.
export function viewBoundingBoxCm(layers: Layer[], view: GarmentView): { w: number; h: number } | null {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  let any = false;
  for (const l of layers) {
    if (!l.visible) continue;
    const { w, h } = estimateLayerSize(l);
    if (w <= 0 || h <= 0) continue;
    any = true;
    minX = Math.min(minX, l.x - w / 2);
    maxX = Math.max(maxX, l.x + w / 2);
    minY = Math.min(minY, l.y - h / 2);
    maxY = Math.max(maxY, l.y + h / 2);
  }
  if (!any) return null;
  const refCm = Math.max(view.print_width_cm, view.print_height_cm);
  return { w: (maxX - minX) * refCm, h: (maxY - minY) * refCm };
}

// Pick the smallest tier whose max width AND height cover the bbox.
// Returns null if the bbox exceeds every tier (caller treats as over-size).
export function findTier(bbox: { w: number; h: number }, tiers: PrintSizeTier[]): PrintSizeTier | null {
  const sorted = [...tiers].sort((a, b) => a.sort_order - b.sort_order);
  for (const t of sorted) {
    if (bbox.w <= t.max_w_cm && bbox.h <= t.max_h_cm) return t;
  }
  return null;
}

export type DesignViewPrice = {
  view_key: string;
  label: string;
  bbox_cm: { w: number; h: number };
  tier: PrintSizeTier | null;
  price_cents: number;
};

export type DesignPrice = {
  perView: DesignViewPrice[];
  total_cents: number;
};

export function computeDesignPrice(
  layersByView: Record<string, Layer[]>,
  views: GarmentView[],
  tiers: PrintSizeTier[],
): DesignPrice {
  const perView: DesignViewPrice[] = [];
  let total = 0;
  for (const view of views) {
    const ls = layersByView[view.view_key] || [];
    const bbox = viewBoundingBoxCm(ls, view);
    if (!bbox) continue;
    const tier = findTier(bbox, tiers);
    const price = tier?.price_cents ?? 0;
    perView.push({ view_key: view.view_key, label: view.label, bbox_cm: bbox, tier, price_cents: price });
    total += price;
  }
  return { perView, total_cents: total };
}

// Print-ready PNG export. Builds an offscreen Konva stage per view and
// renders the visible design layers. Three modes:
//   - "print":  layers within the print area in real cm (transparent bg)
//   - "design": tight bounding box of just the layers, no crop
//   - "mockup": layers composited on the garment silhouette (preview)
//
// The visible customizer uses a SQUARE print area; the real cm area is
// rectangular. Layer fractions are relative to the inscribed-square edge
// (min of width/height) so designs match what the customizer shows.
import Konva from "konva";
import { zipSync, strToU8 } from "fflate";
import type { Layer, GarmentView, GarmentKind } from "./data";
import { garmentSvgString, garmentViewBox } from "./garment-svg";

const FONT_FAMILY: Record<string, string> = {
  anton:   "Anton, Impact, sans-serif",
  archivo: "Archivo, Helvetica, sans-serif",
  mono:    "JetBrains Mono, monospace",
  serif:   "DM Serif Display, Georgia, serif",
  script:  "Caveat, cursive",
  bungee:  "Bungee, Impact, sans-serif",
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

async function svgStringToImage(svg: string): Promise<HTMLImageElement> {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.src = url;
  try {
    await img.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  return img;
}

export type ExportedFile = {
  view_key: string;
  filename: string;
  dataUrl: string;
  width_px: number;
  height_px: number;
};

// Shared layer builder. centerX/Y and printPx position + scale layers.
async function buildNode(
  layer: Layer, centerX: number, centerY: number, printPx: number,
): Promise<Konva.Group | Konva.Shape | null> {
  const x = centerX + layer.x * printPx;
  const y = centerY + layer.y * printPx;
  const rotation = layer.rot ?? 0;
  const scale = layer.scale ?? 1;

  if (layer.type === "text") {
    const fontFamily = FONT_FAMILY[layer.font] || "sans-serif";
    const text = fontFamily.includes("Caveat") ? layer.text : layer.text.toUpperCase();
    const BOX = (layer.boxWidth ?? 2.0) * printPx;
    const fontSize = layer.size * printPx;
    const group = new Konva.Group({ x, y, rotation, scaleX: scale, scaleY: scale });
    group.add(new Konva.Text({
      text, fontSize, fontFamily,
      fill: layer.color, align: "center",
      width: BOX, offsetX: BOX / 2, offsetY: fontSize / 2,
      letterSpacing: 0.4,
    }));
    return group;
  }
  if (layer.type === "image") {
    const img = await loadImage(layer.src);
    // Prefer stored natural dimensions; fall back to the loaded element's.
    const natW = layer.natural_w || img.naturalWidth || 1;
    const natH = layer.natural_h || img.naturalHeight || 1;
    const naturalAspect = natW / natH;
    const longSide = 0.225 * printPx;
    const w = naturalAspect >= 1 ? longSide : longSide * naturalAspect;
    const h = naturalAspect >= 1 ? longSide / naturalAspect : longSide;
    return new Konva.Image({
      image: img, x, y, width: w, height: h,
      offsetX: w / 2, offsetY: h / 2,
      rotation, scaleX: scale, scaleY: scale,
    });
  }
  if (layer.type === "shape") {
    const c = layer.color;
    const u = printPx;
    let inner: Konva.Group | Konva.Shape;
    switch (layer.shape) {
      case "star":   inner = new Konva.Star({ numPoints: 5, innerRadius: 0.025 * u, outerRadius: 0.06 * u, fill: c }); break;
      case "circle": inner = new Konva.Circle({ radius: 0.06 * u, fill: c }); break;
      case "square": inner = new Konva.Rect({ width: 0.12 * u, height: 0.12 * u, offsetX: 0.06 * u, offsetY: 0.06 * u, fill: c }); break;
      case "line":   inner = new Konva.Rect({ width: 0.30 * u, height: 0.01 * u, offsetX: 0.15 * u, offsetY: 0.005 * u, fill: c }); break;
      case "heart":
        inner = new Konva.Path({
          data: "M12 21s-7-4.5-9-9c-1.5-3.5 1-7 4.5-7 2 0 3.5 1 4.5 2.5 1-1.5 2.5-2.5 4.5-2.5 3.5 0 6 3.5 4.5 7-2 4.5-9 9-9 9z",
          fill: c, offsetX: 12, offsetY: 12, scaleX: 0.005 * u, scaleY: 0.005 * u,
        });
        break;
      case "dot": {
        const g = new Konva.Group();
        g.add(new Konva.Circle({ x: -0.025 * u, radius: 0.01 * u, fill: c }));
        g.add(new Konva.Circle({ x: 0,           radius: 0.01 * u, fill: c }));
        g.add(new Konva.Circle({ x:  0.025 * u, radius: 0.01 * u, fill: c }));
        inner = g; break;
      }
      default: inner = new Konva.Star({ numPoints: 5, innerRadius: 0.025 * u, outerRadius: 0.06 * u, fill: c });
    }
    const group = new Konva.Group({ x, y, rotation, scaleX: scale, scaleY: scale });
    group.add(inner);
    return group;
  }
  return null;
}

// Approximate per-layer bbox in fractional units (same heuristic as pricing).
function layerSizeFrac(l: Layer): { w: number; h: number } {
  const scale = l.scale ?? 1;
  if (l.type === "text") {
    const text = l.text || "";
    const fontFrac = l.size;
    const natW = text.length * fontFrac * 0.6;
    const box  = l.boxWidth ?? 2.0;
    return { w: Math.min(natW, box) * scale, h: fontFrac * 1.4 * scale };
  }
  if (l.type === "image") return { w: 0.225 * scale, h: 0.225 * scale };
  if (l.type === "shape") {
    if (l.shape === "line") return { w: 0.30 * scale, h: 0.01 * scale };
    return { w: 0.12 * scale, h: 0.12 * scale };
  }
  return { w: 0, h: 0 };
}

async function withStage<T>(
  W: number, H: number,
  fn: (stage: Konva.Stage, layer: Konva.Layer) => Promise<T>,
): Promise<T> {
  const container = document.createElement("div");
  container.style.cssText = "position:absolute;left:-99999px;top:-99999px;";
  document.body.appendChild(container);
  const stage = new Konva.Stage({ container, width: W, height: H });
  const kLayer = new Konva.Layer();
  stage.add(kLayer);
  try {
    return await fn(stage, kLayer);
  } finally {
    stage.destroy();
    container.remove();
  }
}

// Variant that gives the caller a dedicated background layer and a foreground
// layer so z-order is locked regardless of add() ordering.
async function withTwoLayerStage<T>(
  W: number, H: number,
  fn: (stage: Konva.Stage, bg: Konva.Layer, fg: Konva.Layer) => Promise<T>,
): Promise<T> {
  const container = document.createElement("div");
  container.style.cssText = "position:absolute;left:-99999px;top:-99999px;";
  document.body.appendChild(container);
  const stage = new Konva.Stage({ container, width: W, height: H });
  const bg = new Konva.Layer();
  const fg = new Konva.Layer();
  stage.add(bg);
  stage.add(fg);
  try {
    return await fn(stage, bg, fg);
  } finally {
    stage.destroy();
    container.remove();
  }
}

const cmToPx = (cm: number, dpi: number) => Math.max(1, Math.round((cm * dpi) / 2.54));

// 1. PRINT MODE — stage exactly the cm print area. Design space is the
//    inscribed square (min of width/height) so layers don't spill.
export async function exportPrintArea(
  layers: Layer[],
  view: GarmentView,
  opts: { dpi?: number } = {},
): Promise<ExportedFile | null> {
  const visible = layers.filter(l => l.visible);
  if (visible.length === 0) return null;
  if (typeof document !== "undefined" && document.fonts) await document.fonts.ready;

  const dpi = opts.dpi ?? 300;
  const W = cmToPx(view.print_width_cm,  dpi);
  const H = cmToPx(view.print_height_cm, dpi);
  const printPx = Math.min(W, H);   // inscribed square — matches customizer
  const cx = W / 2;
  const cy = H / 2;

  return withStage(W, H, async (stage, kLayer) => {
    for (const l of visible) {
      const node = await buildNode(l, cx, cy, printPx);
      if (node) kLayer.add(node);
    }
    kLayer.draw();
    return {
      view_key: view.view_key,
      filename: `${view.view_key}_print_${view.print_width_cm}x${view.print_height_cm}cm_${W}x${H}px.png`,
      dataUrl: stage.toDataURL({ mimeType: "image/png", pixelRatio: 1 }),
      width_px: W, height_px: H,
    };
  });
}

// 2. DESIGN MODE — tight bounding box of just the layers. No crop, no
//    print-area constraints. Useful for vector-style print files where the
//    printer aligns by themselves.
export async function exportDesignBbox(
  layers: Layer[],
  view: GarmentView,
  opts: { dpi?: number; padding_cm?: number } = {},
): Promise<ExportedFile | null> {
  const visible = layers.filter(l => l.visible);
  if (visible.length === 0) return null;
  if (typeof document !== "undefined" && document.fonts) await document.fonts.ready;

  // Union bbox in fractional units.
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const l of visible) {
    const { w, h } = layerSizeFrac(l);
    minX = Math.min(minX, l.x - w / 2);
    maxX = Math.max(maxX, l.x + w / 2);
    minY = Math.min(minY, l.y - h / 2);
    maxY = Math.max(maxY, l.y + h / 2);
  }
  if (!isFinite(minX)) return null;

  // Convert frac → cm. Use the inscribed-square edge (min cm) as 1.0 frac.
  const dpi = opts.dpi ?? 300;
  const pad = opts.padding_cm ?? 1;
  const fracToCm = Math.min(view.print_width_cm, view.print_height_cm);
  const bboxWcm = (maxX - minX) * fracToCm + pad * 2;
  const bboxHcm = (maxY - minY) * fracToCm + pad * 2;
  const W = cmToPx(bboxWcm, dpi);
  const H = cmToPx(bboxHcm, dpi);
  const printPx = cmToPx(fracToCm, dpi);

  // Center the bbox in the stage by shifting layer center against bbox midpoint.
  const bboxCx = (minX + maxX) / 2;
  const bboxCy = (minY + maxY) / 2;
  const cx = W / 2 - bboxCx * printPx;
  const cy = H / 2 - bboxCy * printPx;

  return withStage(W, H, async (stage, kLayer) => {
    for (const l of visible) {
      const node = await buildNode(l, cx, cy, printPx);
      if (node) kLayer.add(node);
    }
    kLayer.draw();
    return {
      view_key: view.view_key,
      filename: `${view.view_key}_design_${bboxWcm.toFixed(1)}x${bboxHcm.toFixed(1)}cm_${W}x${H}px.png`,
      dataUrl: stage.toDataURL({ mimeType: "image/png", pixelRatio: 1 }),
      width_px: W, height_px: H,
    };
  });
}

// 3. MOCKUP MODE — garment silhouette behind, layers on top. Preview-style.
export async function exportMockup(
  layers: Layer[],
  view: GarmentView,
  garment: GarmentKind,
  garmentColor: string,
  opts: { dpi?: number; canvasCm?: number } = {},
): Promise<ExportedFile | null> {
  const visible = layers.filter(l => l.visible);
  if (typeof document !== "undefined" && document.fonts) await document.fonts.ready;

  const dpi = opts.dpi ?? 150;             // mockup doesn't need 300dpi
  const canvasCm = opts.canvasCm ?? 50;    // virtual canvas size
  const vb = garmentViewBox(garment);
  const aspect = vb.height / vb.width;
  const W = cmToPx(canvasCm, dpi);
  const H = Math.round(W * aspect);

  // Print area placement (matches Garment.tsx + CustomizerCanvas).
  const printWpx = (W * view.print_width_pct) / 100;
  const printTopPx = (H * view.print_top_pct) / 100;
  const cx = W / 2;
  const cy = printTopPx + printWpx / 2;
  const printPx = printWpx;   // design space = visible square print area

  const svg = garmentSvgString(garment, garmentColor, vb);
  const garmentImg = await svgStringToImage(svg);

  return withTwoLayerStage(W, H, async (stage, bg, fg) => {
    // Background layer: garment silhouette stretched to the full canvas.
    bg.add(new Konva.Image({ image: garmentImg, x: 0, y: 0, width: W, height: H }));
    bg.draw();
    // Foreground layer: design.
    for (const l of visible) {
      const node = await buildNode(l, cx, cy, printPx);
      if (node) fg.add(node);
    }
    fg.draw();
    return {
      view_key: view.view_key,
      filename: `${view.view_key}_mockup_${W}x${H}px.png`,
      dataUrl: stage.toDataURL({ mimeType: "image/png", pixelRatio: 1 }),
      width_px: W, height_px: H,
    };
  });
}

// Convenience: run a given exporter across every view that has layers.
export async function exportAllViews(
  mode: "print" | "design" | "mockup",
  layersByView: Record<string, Layer[]>,
  views: GarmentView[],
  context: { garment: GarmentKind; garmentColor: string },
  opts: { dpi?: number } = {},
): Promise<ExportedFile[]> {
  const out: ExportedFile[] = [];
  for (const view of views) {
    const layers = layersByView[view.view_key] || [];
    let res: ExportedFile | null = null;
    if (mode === "print")  res = await exportPrintArea(layers, view, opts);
    if (mode === "design") res = await exportDesignBbox(layers, view, opts);
    if (mode === "mockup") res = await exportMockup(layers, view, context.garment, context.garmentColor, opts);
    if (res) out.push(res);
  }
  return out;
}

export function triggerDownload(file: ExportedFile) {
  const a = document.createElement("a");
  a.href = file.dataUrl;
  a.download = file.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

// Convert a PNG data URL back to bytes for zip packaging.
function dataUrlToBytes(dataUrl: string): Uint8Array {
  const comma = dataUrl.indexOf(",");
  const base64 = dataUrl.slice(comma + 1);
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// Bundle the exported files into a single .zip and trigger one download.
// Includes a small manifest.txt so the receiving printer knows what they got.
export function triggerDownloadZip(files: ExportedFile[], zipName: string) {
  if (files.length === 0) return;
  if (files.length === 1) { triggerDownload(files[0]); return; }
  const entries: Record<string, Uint8Array> = {};
  const manifestLines: string[] = [
    `${zipName}`,
    `Generated: ${new Date().toISOString()}`,
    `Files: ${files.length}`,
    ``,
    ...files.map(f => `${f.filename}\t${f.width_px}×${f.height_px}px`),
  ];
  entries["manifest.txt"] = strToU8(manifestLines.join("\n"));
  for (const f of files) entries[f.filename] = dataUrlToBytes(f.dataUrl);
  const zipped = zipSync(entries, { level: 6 });
  const blob = new Blob([zipped], { type: "application/zip" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = zipName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

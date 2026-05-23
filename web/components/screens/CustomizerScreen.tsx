"use client";
import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { Icon } from "../Icon";
import { Garment } from "../Garment";
import { TemplateArt } from "../TemplateArt";
import { useRouter } from "next/navigation";
import { useProducts, useTemplates, useCategories, useCustomizerSession, useSaveCustomizerSession, useGarmentViews, usePrintSizeTiers } from "@/lib/queries";
import { useCart } from "@/lib/store";
import { computeDesignPrice } from "@/lib/pricing";
import { exportAllViews, triggerDownloadZip, type ExportedFile } from "@/lib/export";
import { uploadUserImage, MAX_UPLOAD_BYTES } from "@/lib/uploads";
import type { Product, Template, Route, CartItem, Layer, ViewKey, TemplateArtKind } from "@/lib/types";
import { CustomizerCanvas } from "../CustomizerCanvas";
import { TemplatePreview } from "../TemplatePreview";

type LIBStamp = { id: string; label: string; kind: "glyph" | "stamp" | "round" };

const LIB_STAMPS: LIBStamp[] = [
  { id: "s1", label: "★",        kind: "glyph" },
  { id: "s2", label: "✦",        kind: "glyph" },
  { id: "s3", label: "✺",        kind: "glyph" },
  { id: "s4", label: "♥",        kind: "glyph" },
  { id: "s5", label: "NO. 07",   kind: "stamp" },
  { id: "s6", label: "EST 24",   kind: "stamp" },
  { id: "s7", label: "APPROVED", kind: "round" },
  { id: "s8", label: "LIMITED",  kind: "round" },
];

const FONT_PRESETS = [
  { id: "anton",    name: "ANTON",     family: "var(--f-display)",                          sample: "AbcDef" },
  { id: "archivo",  name: "ARCHIVO",   family: "Archivo, Helvetica, sans-serif",            sample: "AbcDef" },
  { id: "mono",     name: "JET MONO",  family: "var(--f-mono)",                             sample: "AbcDef" },
  { id: "serif",    name: "SERIF",     family: "'DM Serif Display', Georgia, serif",        sample: "AbcDef" },
  { id: "script",   name: "SCRIPT",    family: "'Caveat', cursive",                         sample: "AbcDef" },
  { id: "bungee",   name: "BUNGEE",    family: "'Bungee', Impact, sans-serif",              sample: "AbcDef" },
];

// Reference print-area edge (in px) the original templates were designed
// against. Layer fractions are produced by dividing pixel values by this.
const REF = 400;
const F = (px: number) => px / REF; // px → fraction helper for migration

// Legacy customizer_sessions and templates rows may still hold raw pixel
// values. Detect and convert at load time (px values are typically > 1).
function normalizeLegacyLayer(l: Layer): Layer {
  const big = (n: number | undefined) => typeof n === "number" && Math.abs(n) > 1;
  const out: Layer = { ...l } as Layer;
  if (big(out.x)) out.x = out.x / REF;
  if (big(out.y)) out.y = out.y / REF;
  if (out.type === "text") {
    const t = out as typeof out & { size: number; boxWidth?: number };
    if (big(t.size)) t.size = t.size / REF;
    if (typeof t.boxWidth === "number" && t.boxWidth > 1) t.boxWidth = t.boxWidth / REF;
  }
  return out;
}
const normalizeLayers = (ls: Layer[]): Layer[] => ls.map(normalizeLegacyLayer);
const normalizeLayersByView = (lbv: Record<string, Layer[]>): Record<string, Layer[]> =>
  Object.fromEntries(Object.entries(lbv).map(([k, v]) => [k, normalizeLayers(v)]));

const STARTER_LAYERS: Layer[] = [
  { id: "l1", type: "text",  name: "LOCAL DELIVERY", text: "LOCAL DELIVERY", font: "anton",  size: F(64), color: "#A53B2E", x: 0,    y: F(-40), rot: 0, scale: 1, visible: true, locked: false },
  { id: "l2", type: "text",  name: "EST 2024 / NO 7", text: "EST. 2024 / NO. 7", font: "mono", size: F(12), color: "#1F1B16", x: 0, y: F(40), rot: 0, scale: 1, visible: true, locked: false },
  { id: "l3", type: "shape", name: "Frame line", shape: "line", color: "#1F1B16", x: 0, y: F(10), scale: 1, visible: true, locked: false },
];

function makeTemplateLayers(art: TemplateArtKind): Layer[] | null {
  const t = (n: number) => "lt" + n + "_" + Date.now();
  switch (art) {
    case "delivery":
      return [
        { id: t(1), type: "text", name: "LOCAL", text: "LOCAL", font: "anton", size: F(52), color: "#A53B2E", x: 0, y: F(-50), rot: -3, scale: 1, visible: true, locked: false },
        { id: t(2), type: "text", name: "DELIVERY", text: "DELIVERY", font: "anton", size: F(72), color: "#A53B2E", x: 0, y: F(10), rot: -3, scale: 1, visible: true, locked: false },
        { id: t(3), type: "text", name: "EST 2024", text: "EST. 2024 / NO. 7", font: "mono", size: F(11), color: "#1F1B16", x: 0, y: F(64), rot: 0, scale: 1, visible: true, locked: false },
      ];
    case "garage":
      return [
        { id: t(1), type: "text", name: "GARAGE", text: "GARAGE", font: "bungee", size: F(42), color: "#1F1B16", x: 0, y: F(-30), rot: 2, scale: 1, visible: true, locked: false },
        { id: t(2), type: "text", name: "SALE", text: "SALE", font: "bungee", size: F(64), color: "#A53B2E", x: 0, y: F(30), rot: 2, scale: 1, visible: true, locked: false },
      ];
    case "sunset":
      return [
        { id: t(1), type: "shape", name: "Sun", shape: "circle", color: "#FF7A2E", x: 0, y: F(-20), scale: 1.8, visible: true, locked: false },
        { id: t(2), type: "text", name: "SUNSET LOOP", text: "SUNSET LOOP", font: "anton", size: F(32), color: "#1F1B16", x: 0, y: F(40), rot: 0, scale: 1, visible: true, locked: false },
      ];
    case "cat":
      return [
        { id: t(1), type: "image", name: "Cat", src: "/assets/brand-logo.png", x: 0, y: F(-28), scale: 0.9, rot: 0, visible: true, locked: false },
        { id: t(2), type: "text",  name: "CAT CLUB", text: "CAT CLUB", font: "anton", size: F(32), color: "#1F1B16", x: 0, y: F(60), rot: 0, scale: 1, visible: true, locked: false },
      ];
    case "numeric":
      return [
        { id: t(1), type: "text", name: "WORKSHOP", text: "WORKSHOP", font: "mono", size: F(13), color: "#1F1B16", x: 0, y: F(-60), rot: 0, scale: 1, visible: true, locked: false },
        { id: t(2), type: "text", name: "07", text: "07", font: "anton", size: F(110), color: "#A53B2E", x: 0, y: F(4), rot: 0, scale: 1, visible: true, locked: false },
        { id: t(3), type: "text", name: "EST 2024", text: "/ EST 2024", font: "mono", size: F(12), color: "#1F1B16", x: 0, y: F(64), rot: 0, scale: 1, visible: true, locked: false },
      ];
    case "gift":
      return [
        { id: t(1), type: "text", name: "WORLD'S", text: "WORLD'S", font: "mono", size: F(14), color: "#1F1B16", x: 0, y: F(-50), rot: 0, scale: 1, visible: true, locked: false },
        { id: t(2), type: "text", name: "BEST MOM", text: "BEST MOM", font: "anton", size: F(40), color: "#1F1B16", x: 0, y: F(-10), rot: 0, scale: 1, visible: true, locked: false },
        { id: t(3), type: "shape", name: "Star", shape: "star", color: "#A53B2E", x: 0, y: F(50), scale: 1.4, visible: true, locked: false },
      ];
    case "diner":
      return [
        { id: t(1), type: "text", name: "— OPEN —", text: "— OPEN —", font: "mono", size: F(14), color: "#1F1B16", x: 0, y: F(-50), rot: 0, scale: 1, visible: true, locked: false },
        { id: t(2), type: "text", name: "LATE", text: "LATE", font: "anton", size: F(78), color: "#A53B2E", x: 0, y: F(4), rot: 0, scale: 1, visible: true, locked: false },
        { id: t(3), type: "text", name: "24 HRS / DINER", text: "24 HRS / DINER", font: "mono", size: F(12), color: "#1F1B16", x: 0, y: F(60), rot: 0, scale: 1, visible: true, locked: false },
      ];
    case "stamp":
      return [
        { id: t(1), type: "text", name: "NO. 7", text: "NO. 7", font: "anton", size: F(24), color: "#1F1B16", x: F(-40), y: F(-30), rot: -6, scale: 1, visible: true, locked: false },
        { id: t(2), type: "text", name: "★", text: "★", font: "anton", size: F(36), color: "#A53B2E", x: F(40), y: F(-30), rot: 4, scale: 1, visible: true, locked: false },
        { id: t(3), type: "text", name: "APPROVED", text: "APPROVED", font: "mono", size: F(14), color: "#A53B2E", x: 0, y: F(40), rot: -3, scale: 1, visible: true, locked: false },
      ];
    default:
      return null;
  }
}

type Props = {
  initialProduct?: Product | null;
  initialTemplate?: Template | null;
  initialColor?: string;
  initialSize?: string;
  editItem?: CartItem | null;   // when set, the customizer updates this cart item instead of adding a new one
};

type LayersByView = Record<ViewKey, Layer[]>;

export function CustomizerScreen({ initialProduct, initialTemplate, initialColor, initialSize, editItem }: Props) {
  const router = useRouter();
  const { addToCart, updateCartItem } = useCart();
  const setRoute = (r: string) => router.push(r === "home" ? "/" : `/${r}`);
  const { data: PRODUCTS = [] } = useProducts();
  const { data: TEMPLATES = [] } = useTemplates();
  const { data: CATEGORIES = [] } = useCategories();
  const { data: cloudSession, isFetched: cloudFetched } = useCustomizerSession();
  const saveSession = useSaveCustomizerSession();
  const { data: allGarmentViews = [] } = useGarmentViews();
  const { data: tiers = [] } = usePrintSizeTiers();

  // Edit-mode short-circuits everything else: the customizer hydrates from
  // the cart item being edited (product, color, size, design).
  const editing = !!editItem;

  const seedProduct = useMemo(() => {
    if (editItem) return editItem.product;
    return initialProduct || PRODUCTS[0];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [product, setProduct] = useState<Product>(seedProduct);
  const [garmentColor, setGarmentColor] = useState<string>(() => {
    if (editItem) return editItem.color;
    if (initialColor && seedProduct?.colors.includes(initialColor)) return initialColor;
    return seedProduct?.colors[0] ?? "#F2EBDC";
  });
  const initialView = (initialTemplate?.target_view ?? "front") as ViewKey;
  const [view, setView] = useState<ViewKey>(initialView);
  const [activePanel, setActivePanel] = useState<"layers"|"text"|"images"|"shapes">("layers");

  const seedLayers = useMemo<Layer[]>(() => {
    if (editItem?.design?.[initialView]) return normalizeLayers(editItem.design[initialView]);
    if (!initialTemplate) return STARTER_LAYERS;
    return (initialTemplate.layers && initialTemplate.layers.length > 0)
      ? normalizeLayers(initialTemplate.layers)
      : (makeTemplateLayers(initialTemplate.art) || STARTER_LAYERS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [layersByView, setLayersByView] = useState<LayersByView>(() => {
    if (editItem?.design) {
      // Normalize every saved view and ensure standard buckets exist.
      const out: LayersByView = { front: [], back: [], sleeve: [] } as LayersByView;
      for (const [k, v] of Object.entries(editItem.design)) {
        (out as Record<string, Layer[]>)[k] = normalizeLayers(v);
      }
      return out;
    }
    return { front: seedLayers, back: [], sleeve: [] } as LayersByView;
  });

  // One-shot hydrate from the cloud session. Skipped in edit mode (the cart
  // item is the source of truth) and when an explicit template/product was
  // passed in (those override saved state).
  const cloudHydrated = useRef(false);
  useEffect(() => {
    if (editing) { cloudHydrated.current = true; return; }
    if (cloudHydrated.current || !cloudFetched) return;
    cloudHydrated.current = true;
    if (initialTemplate || initialProduct || !cloudSession) return;
    const p = PRODUCTS.find(x => x.id === cloudSession.product_id);
    if (p) { setProduct(p); setGarmentColor(cloudSession.garment_color || p.colors[0]); }
    if (cloudSession.view) setView(cloudSession.view);
    if (cloudSession.layers_by_view) setLayersByView(normalizeLayersByView(cloudSession.layers_by_view) as LayersByView);
  }, [cloudFetched, cloudSession, PRODUCTS, initialTemplate, initialProduct, editing]);
  const layers = layersByView[view];
  const setLayers = useCallback((next: Layer[] | ((prev: Layer[]) => Layer[])) => {
    setLayersByView(prev => ({
      ...prev,
      [view]: typeof next === "function" ? (next as (p: Layer[]) => Layer[])(prev[view]) : next,
    }));
  }, [view]);

  const [selectedId, setSelectedId] = useState<string | null>(seedLayers[0]?.id ?? null);
  // Right-panel collapse state. Templates defaults to collapsed since it's
  // the bulky section the customer rarely needs after the first pick.
  const [panelOpen, setPanelOpen] = useState({ product: true, templates: false });
  const [printArea] = useState({ x: 0, y: 0, w: 36, h: 36 });
  const [showGuides, setShowGuides] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [show3D, setShow3D] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [uploading, setUploading] = useState(false);
  // Track recently uploaded images for this session so users can re-drop
  // them without re-uploading.
  const [uploads, setUploads] = useState<Array<{ url: string; w: number; h: number }>>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function onPickUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";  // allow re-uploading the same file
    if (!file) return;
    setUploading(true);
    try {
      const { url, width, height } = await uploadUserImage(file);
      setUploads(prev => [{ url, w: width, h: height }, ...prev]);
      const id = "l" + Date.now();
      setLayers([...layers, {
        id, type: "image", name: file.name,
        src: url, natural_w: width, natural_h: height,
        x: 0, y: 0, scale: 1, rot: 0,
        visible: true, locked: false,
      }]);
      setSelectedId(id);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setToast(msg.toUpperCase());
      setTimeout(() => setToast(null), 2800);
    } finally {
      setUploading(false);
    }
  }

  async function downloadPng(mode: "print" | "design" | "mockup") {
    setExporting(true);
    try {
      const views = allGarmentViews.filter(v => v.garment_id === product.garment);
      const files: ExportedFile[] = await exportAllViews(
        mode, layersByView, views,
        { garment: product.garment, garmentColor },
        { dpi: mode === "mockup" ? 150 : 300 },
      );
      if (files.length === 0) {
        setToast("ADD A LAYER FIRST");
        setTimeout(() => setToast(null), 2000);
        return;
      }
      const stamp = new Date().toISOString().slice(0, 10);
      const zipName = `${product.id}_${mode}_${stamp}.zip`;
      triggerDownloadZip(files, zipName);
      setToast(
        files.length > 1
          ? `DOWNLOADED ${mode.toUpperCase()} ZIP · ${files.length} PNGS`
          : `DOWNLOADED ${mode.toUpperCase()} PNG`
      );
      setTimeout(() => setToast(null), 2400);
    } catch (e) {
      console.error(e);
      setToast("EXPORT FAILED");
      setTimeout(() => setToast(null), 2400);
    } finally {
      setExporting(false);
    }
  }

  const selected = layers.find(l => l.id === selectedId) || null;

  function updateLayer(id: string, patch: Partial<Layer>) {
    setLayers(prev => prev.map(l => l.id === id ? ({ ...l, ...patch } as Layer) : l));
  }
  function deleteLayer(id: string) {
    setLayers(prev => prev.filter(l => l.id !== id));
    if (selectedId === id) setSelectedId(null);
  }
  function addLayer(type: "text" | "image" | "shape") {
    const id = "l" + Date.now();
    let layer: Layer;
    if (type === "text") {
      layer = { id, type: "text", name: "NEW TEXT", text: "NEW TEXT", font: "anton", size: F(48), color: "#1F1B16", x: 0, y: 0, rot: 0, scale: 1, visible: true, locked: false };
    } else if (type === "shape") {
      layer = { id, type: "shape", name: "Star", shape: "star", color: "#A53B2E", x: 0, y: 0, scale: 1, visible: true, locked: false };
    } else {
      layer = { id, type: "image", name: "Cat logo", src: "/assets/brand-logo.png", x: 0, y: 0, scale: 1, rot: 0, visible: true, locked: false };
    }
    setLayers(prev => [...prev, layer]);
    setSelectedId(id);
  }
  function loadTemplate(tpl: Template) {
    // Prefer the layer data shipped with the template; fall back to the
    // hardcoded scaffold while the DB column is still rolling out.
    const next = (tpl.layers && tpl.layers.length > 0)
      ? normalizeLayers(tpl.layers)
      : (makeTemplateLayers(tpl.art) ?? []);
    if (tpl.target_view && tpl.target_view !== view) setView(tpl.target_view as ViewKey);
    setLayers(next);
    setSelectedId(null);
  }

  function shareDesign() {
    try {
      const state = { p: product.id, c: garmentColor, v: view, l: layersByView };
      const enc = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      const url = window.location.origin + window.location.pathname + "#design=" + enc;
      navigator.clipboard.writeText(url).then(() => {
        setToast("LINK COPIED — paste it anywhere");
        setTimeout(() => setToast(null), 2400);
      });
    } catch {
      setToast("COULDN'T COPY LINK");
      setTimeout(() => setToast(null), 2400);
    }
  }

  useEffect(() => {
    const hash = window.location.hash;
    const m = hash.match(/design=([^&]+)/);
    if (!m) return;
    try {
      const state = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
      const p = PRODUCTS.find(x => x.id === state.p);
      if (p) { setProduct(p); setGarmentColor(state.c || p.colors[0]); }
      if (state.v) setView(state.v);
      if (state.l) setLayersByView(normalizeLayersByView(state.l) as LayersByView);
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Debounced cloud save. Skip the first run (which would echo the cloud
  // value back), then push edits after 800ms of inactivity. ──
  const saveSessionRef = useRef(saveSession);
  saveSessionRef.current = saveSession;
  const firstSaveSkipped = useRef(false);
  useEffect(() => {
    if (editing) return;     // edits to a cart item shouldn't pollute the cloud session
    if (!product) return;
    if (!cloudFetched) return;
    if (!firstSaveSkipped.current) { firstSaveSkipped.current = true; return; }
    const handle = setTimeout(() => {
      saveSessionRef.current.mutate({
        product_id: product.id,
        garment_color: garmentColor,
        view,
        layers_by_view: layersByView,
      });
    }, 800);
    return () => clearTimeout(handle);
  }, [product, garmentColor, view, layersByView, cloudFetched, editing]);

  if (!product) {
    return <div className="container container--wide" style={{ paddingTop: 40 }}>Loading…</div>;
  }

  return (
    <div className="studio">
      <aside className="studio__panel">
        <div className="studio__tabs">
          {([
            ["layers",   "LAYERS",    "layers"],
            ["text",     "TEXT",      "text"],
            ["images",   "IMAGES",    "image"],
            ["shapes",   "SHAPES",    "shape"],
          ] as const).map(([id, label, ic]) => {
            const IcFn = Icon[ic];
            return (
              <button key={id} className="studio__tab" aria-pressed={activePanel === id} onClick={() => setActivePanel(id)}>
                {IcFn && IcFn({})}
                {label}
              </button>
            );
          })}
        </div>

        <div style={{ flex: 1, overflowY: "auto" }}>
          {activePanel === "layers" && (
            <>
              <div className="studio__panel-head">
                <span>LAYERS · {layers.length}</span>
                <button className="iconbtn" style={{ width: 24, height: 24, borderRadius: 4 }} onClick={() => addLayer("text")}>
                  <Icon.plus width="12" height="12"/>
                </button>
              </div>
              {[...layers].reverse().map(l => (
                <div key={l.id} className="layer" aria-pressed={selectedId === l.id} onClick={() => setSelectedId(l.id)}>
                  <div className="layer__icon">
                    {l.type === "text" && <Icon.text width="14" height="14"/>}
                    {l.type === "image" && <Icon.image width="14" height="14"/>}
                    {l.type === "shape" && <Icon.shape width="14" height="14"/>}
                  </div>
                  <div className="layer__name">{l.name}</div>
                  <div className="layer__actions">
                    <button onClick={(e) => { e.stopPropagation(); updateLayer(l.id, { visible: !l.visible }); }}><Icon.eye width="14" height="14"/></button>
                    <button onClick={(e) => { e.stopPropagation(); updateLayer(l.id, { locked: !l.locked }); }}><Icon.lock width="14" height="14"/></button>
                    <button onClick={(e) => { e.stopPropagation(); deleteLayer(l.id); }}><Icon.trash width="14" height="14"/></button>
                  </div>
                </div>
              ))}
              <div style={{ padding: 12, display: "grid", gap: 6 }}>
                <button className="btn btn--sm" style={{ justifyContent: "center" }} onClick={() => addLayer("text")}>+ TEXT</button>
                <button className="btn btn--sm" style={{ justifyContent: "center" }} onClick={() => addLayer("image")}>+ IMAGE</button>
                <button className="btn btn--sm" style={{ justifyContent: "center" }} onClick={() => addLayer("shape")}>+ SHAPE</button>
              </div>
            </>
          )}

          {activePanel === "text" && (
            <>
              <div className="studio__panel-head"><span>FONTS</span><span className="fg-muted">6 PRESETS</span></div>
              <div className="font-grid">
                {FONT_PRESETS.map(f => (
                  <div key={f.id}
                       className="font-cell"
                       style={{ fontFamily: f.family }}
                       aria-pressed={selected?.type === "text" && selected.font === f.id}
                       onClick={() => selected?.type === "text" ? updateLayer(selected.id, { font: f.id }) : addLayer("text")}>
                    {f.sample}
                    <small>{f.name}</small>
                  </div>
                ))}
              </div>
              <div style={{ padding: 12, borderTop: "var(--bw) solid var(--line-soft)" }}>
                <button className="btn btn--primary btn--sm full" style={{ justifyContent: "center" }} onClick={() => addLayer("text")}>
                  + ADD TEXT LAYER
                </button>
              </div>
              <div className="studio__panel-head"><span>QUICK PHRASES</span></div>
              <div style={{ padding: "8px 12px", display: "grid", gap: 6 }}>
                {["EST. 2024","NO. 7","LIMITED EDITION","MADE BY HAND","HOMETOWN HERO","SHIP IT"].map(t => (
                  <button key={t} className="chip" onClick={() => {
                    const id = "l" + Date.now();
                    setLayers([...layers, { id, type: "text", name: t, text: t, font: "mono", size: F(14), color: "#1F1B16", x: 0, y: F(80), rot: 0, scale: 1, visible: true, locked: false }]);
                    setSelectedId(id);
                  }}>{t}</button>
                ))}
              </div>
            </>
          )}

          {activePanel === "images" && (
            <>
              <div className="studio__panel-head"><span>UPLOAD</span><span className="fg-muted">PNG · JPG · WEBP · SVG</span></div>
              <div style={{ padding: 12 }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={onPickUpload}
                  style={{ display: "none" }}
                />
                <button
                  className="btn btn--primary btn--sm full"
                  style={{ justifyContent: "center" }}
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}>
                  {uploading ? "UPLOADING…" : "+ UPLOAD IMAGE"}
                </button>
                <div className="mono fg-muted" style={{ fontSize: 10, marginTop: 6, textAlign: "center" }}>
                  Max {Math.round(MAX_UPLOAD_BYTES / 1024 / 1024)} MB
                </div>
              </div>

              {uploads.length > 0 && (
                <>
                  <div className="studio__panel-head"><span>YOUR UPLOADS</span><span className="fg-muted">{uploads.length}</span></div>
                  <div className="lib-grid">
                    {uploads.map((u, i) => (
                      <div key={i} className="lib-cell" style={{ padding: 4 }} onClick={() => {
                        const id = "l" + Date.now();
                        setLayers([...layers, {
                          id, type: "image", name: "Uploaded image",
                          src: u.url, natural_w: u.w, natural_h: u.h,
                          x: 0, y: 0, scale: 1, rot: 0,
                          visible: true, locked: false,
                        }]);
                        setSelectedId(id);
                      }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={u.url} alt="" style={{ width: "100%", height: "100%", objectFit: "contain" }}/>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="studio__panel-head"><span>BRAND LOGO</span></div>
              <div style={{ padding: 12 }}>
                <div style={{ aspectRatio: "1/1", border: "var(--bw) solid var(--ink)", borderRadius: 4, background: "var(--paper-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/assets/brand-logo.png" style={{ width: "60%", height: "60%", objectFit: "contain" }} alt=""/>
                </div>
                <button className="btn btn--sm full" style={{ justifyContent: "center", marginTop: 8 }}
                        onClick={() => {
                          const id = "l" + Date.now();
                          setLayers([...layers, { id, type: "image", name: "Cat logo", src: "/assets/brand-logo.png", x: 0, y: 0, scale: 0.7, rot: 0, visible: true, locked: false }]);
                          setSelectedId(id);
                        }}>+ DROP ON GARMENT</button>
              </div>
              <div className="studio__panel-head"><span>STAMP LIBRARY</span></div>
              <div className="lib-grid">
                {LIB_STAMPS.map(s => (
                  <div key={s.id} className="lib-cell" onClick={() => {
                    const id = "l" + Date.now();
                    setLayers([...layers, { id, type: "text", name: s.label, text: s.label, font: s.kind === "round" ? "mono" : "anton", size: F(s.kind === "glyph" ? 64 : 14), color: "#A53B2E", x: 0, y: F(50), rot: -4, scale: 1, visible: true, locked: false, stamp: s.kind }]);
                    setSelectedId(id);
                  }}>{s.label}</div>
                ))}
              </div>
            </>
          )}

          {activePanel === "shapes" && (
            <>
              <div className="studio__panel-head"><span>SHAPES & LINES</span></div>
              <div className="lib-grid">
                {[
                  ["star","★"],
                  ["circle","●"],
                  ["square","■"],
                  ["line","━"],
                  ["dot","···"],
                  ["heart","♥"],
                ].map(([s, glyph]) => (
                  <div key={s} className="lib-cell" onClick={() => {
                    const id = "l" + Date.now();
                    setLayers([...layers, { id, type: "shape", name: s, shape: s, color: "#A53B2E", x: 0, y: 0, scale: 1, visible: true, locked: false }]);
                    setSelectedId(id);
                  }}>{glyph}</div>
                ))}
              </div>
              <div className="studio__panel-head"><span>BORDERS</span></div>
              <div className="lib-grid">
                {["▭","◯","╭─╮","◇","╳","═"].map(g => (
                  <div key={g} className="lib-cell">{g}</div>
                ))}
              </div>
            </>
          )}
        </div>
      </aside>

      <main className="studio__canvas">
        <div className="studio__toolbar">
          <button className="iconbtn" style={{ width: 30, height: 30 }} title="Undo"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 13c4-5 12-3 11 4M3 9l6-6M3 9h6V3"/></svg></button>
          <button className="iconbtn" style={{ width: 30, height: 30 }} title="Redo"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 13c-4-5-12-3-11 4M21 9l-6-6M21 9h-6V3"/></svg></button>
          <span style={{ width: 1, background: "var(--ink)", margin: "0 2px" }}/>
          <button className="iconbtn" style={{ width: 30, height: 30, background: showGuides ? "var(--ink)" : "var(--paper)", color: showGuides ? "var(--paper)" : "var(--ink)" }} onClick={() => setShowGuides(!showGuides)} title="Guides">
            <Icon.align width="14" height="14"/>
          </button>
          <button className="iconbtn" style={{ width: 30, height: 30 }} title="Center"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="9"/></svg></button>
          <span style={{ width: 1, background: "var(--ink)", margin: "0 2px" }}/>
          <span className="mono" style={{ padding: "0 10px", alignSelf: "center" }}>100%</span>
        </div>

        <div className="studio__canvas-inner">
          {/* Garment silhouette stays behind the canvas. */}
          <Garment kind={product.garment} color={garmentColor}/>

          {/* Konva canvas overlays the print area + all layers. */}
          <CustomizerCanvas
            garment={product.garment}
            view={view}
            layers={layers}
            selectedId={selectedId}
            onSelect={(id) => setSelectedId(id)}
            onChange={(id, patch) => updateLayer(id, patch)}
            showGuides={showGuides}
          />
        </div>

        <div className="studio__bottom-bar">
          <div className="studio__view-toggle">
            {([["front","FRONT"],["back","BACK"],["sleeve","SLEEVE"]] as const).map(([id, l]) => {
              const count = layersByView[id]?.length || 0;
              return (
                <button key={id} aria-pressed={view === id} onClick={() => { setView(id); setSelectedId(null); }}>
                  {l}{count > 0 && <span style={{ marginLeft: 6, opacity: 0.6 }}>{count}</span>}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn btn--sm" style={{ background: "var(--paper)" }} onClick={() => setShow3D(true)}>3D PREVIEW</button>
            <button className="btn btn--sm" style={{ background: "var(--paper)" }} onClick={shareDesign}>SHARE LINK</button>
            <span style={{ width: 1, background: "var(--ink)", margin: "0 2px" }}/>
            <span className="mono fg-muted" style={{ alignSelf: "center", fontSize: 10 }}>DOWNLOAD:</span>
            <button className="btn btn--sm" style={{ background: "var(--paper)" }} onClick={() => downloadPng("mockup")} disabled={exporting} title="Garment silhouette + design (preview)">
              MOCKUP
            </button>
            <button className="btn btn--sm" style={{ background: "var(--paper)" }} onClick={() => downloadPng("design")} disabled={exporting} title="Just the design, tight bbox, no crop">
              DESIGN
            </button>
            <button className="btn btn--sm" style={{ background: "var(--paper)" }} onClick={() => downloadPng("print")} disabled={exporting} title="Layers within the cm print area">
              PRINT
            </button>
          </div>
        </div>

        {toast && (
          <div style={{
            position: "absolute",
            bottom: 60,
            left: "50%",
            transform: "translateX(-50%)",
            background: "var(--ink)",
            color: "var(--paper)",
            padding: "10px 18px",
            border: "var(--bw-heavy) solid var(--ink)",
            boxShadow: "3px 3px 0 var(--brand)",
            fontFamily: "var(--f-mono)",
            fontSize: 12,
            letterSpacing: "0.12em",
            textTransform: "uppercase",
            zIndex: 50,
            animation: "toastIn 200ms ease",
          }}>{toast}</div>
        )}

        {show3D && (
          <Preview3D
            product={product}
            garmentColor={garmentColor}
            layersByView={layersByView}
            onClose={() => setShow3D(false)}
          />
        )}
      </main>

      <aside className="studio__panel studio__panel--right">
        <button
          className="studio__panel-head"
          onClick={() => setPanelOpen(s => ({ ...s, product: !s.product }))}
          style={{ width: "100%", textAlign: "left", background: "transparent", border: 0, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>{selected ? "EDIT — " + selected.name : "PRODUCT"}</span>
          <span style={{ fontFamily: "var(--f-mono)", fontSize: 12 }}>{panelOpen.product ? "▾" : "▸"}</span>
        </button>

        {panelOpen.product && (<>
        <div style={{ padding: 14, borderBottom: "var(--bw) solid var(--ink)" }}>
          <div className="prop__label" style={{ marginBottom: 6 }}>PRODUCT</div>
          <select className="input" value={product.id} onChange={(e) => {
            const p = PRODUCTS.find(x => x.id === e.target.value);
            if (p) { setProduct(p); setGarmentColor(p.colors[0]); }
          }}>
            {CATEGORIES.map(c => (
              <optgroup key={c.id} label={c.name.toUpperCase()}>
                {PRODUCTS.filter(p => p.categories.includes(c.id)).map(p => (
                  <option key={p.id} value={p.id}>{p.name} — ${p.price}</option>
                ))}
              </optgroup>
            ))}
          </select>
          <div className="prop__label mt-4">COLOR</div>
          <div className="prop__swatches">
            {product.colors.map(c => (
              <button key={c} className="prop__swatch" style={{ background: c }} aria-pressed={garmentColor === c} onClick={() => setGarmentColor(c)}/>
            ))}
          </div>
        </div>

        {selected ? (
          <div style={{ flex: 1, overflowY: "auto" }}>
            {selected.type === "text" && (
              <>
                <div className="prop">
                  <div className="prop__label">TEXT</div>
                  <div className="prop__row">
                    <textarea value={selected.text} onChange={(e) => updateLayer(selected.id, { text: e.target.value, name: e.target.value } as Partial<Layer>)}/>
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">FONT</div>
                  <div className="prop__row">
                    <select className="input" value={selected.font} onChange={(e) => updateLayer(selected.id, { font: e.target.value } as Partial<Layer>)}>
                      {FONT_PRESETS.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">SIZE — {Math.round(selected.size * REF)}px</div>
                  <input type="range" min="8" max="120" value={Math.round(selected.size * REF)} className="slider"
                         onChange={(e) => updateLayer(selected.id, { size: +e.target.value / REF } as Partial<Layer>)}/>
                </div>
                <div className="prop">
                  <div className="prop__label">COLOR</div>
                  <div className="prop__swatches">
                    {["#1F1B16","#F2EBDC","#A53B2E","#FF4A1C","#3B5A3F","#5A6F8B","#FF7A2E","#FFFFFF"].map(c => (
                      <button key={c} className="prop__swatch" style={{ background: c }} aria-pressed={selected.color === c} onClick={() => updateLayer(selected.id, { color: c } as Partial<Layer>)}/>
                    ))}
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">ALIGN</div>
                  <div className="prop__seg">
                    <button aria-pressed>LEFT</button>
                    <button>CENTER</button>
                    <button>RIGHT</button>
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">STYLE</div>
                  <div className="prop__seg">
                    <button aria-pressed>STRAIGHT</button>
                    <button>ARCH</button>
                    <button>CIRCLE</button>
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">ROTATION — {selected.rot}°</div>
                  <input type="range" min="-45" max="45" value={selected.rot} className="slider"
                         onChange={(e) => updateLayer(selected.id, { rot: +e.target.value } as Partial<Layer>)}/>
                </div>
              </>
            )}

            {selected.type === "image" && (
              <>
                <div className="prop">
                  <div className="prop__label">IMAGE</div>
                  <div style={{ aspectRatio: "1/1", border: "var(--bw) solid var(--ink)", borderRadius: 4, background: "var(--paper-2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={selected.src} style={{ width: "55%", height: "55%", objectFit: "contain" }} alt=""/>
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">SCALE — {Math.round(selected.scale * 100)}%</div>
                  <input type="range" min="20" max="200" value={selected.scale * 100} className="slider"
                         onChange={(e) => updateLayer(selected.id, { scale: +e.target.value / 100 } as Partial<Layer>)}/>
                </div>
                <div className="prop">
                  <div className="prop__label">ROTATION — {selected.rot}°</div>
                  <input type="range" min="-180" max="180" value={selected.rot} className="slider"
                         onChange={(e) => updateLayer(selected.id, { rot: +e.target.value } as Partial<Layer>)}/>
                </div>
                <div className="prop">
                  <div className="prop__label">EFFECT</div>
                  <div className="prop__seg">
                    <button aria-pressed>NONE</button>
                    <button>MONO</button>
                    <button>HALFTONE</button>
                  </div>
                </div>
              </>
            )}

            {selected.type === "shape" && (
              <>
                <div className="prop">
                  <div className="prop__label">SHAPE</div>
                  <div className="prop__seg">
                    {["star","circle","square","line"].map(s => (
                      <button key={s} aria-pressed={selected.shape === s} onClick={() => updateLayer(selected.id, { shape: s } as Partial<Layer>)}>{s.toUpperCase()}</button>
                    ))}
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">COLOR</div>
                  <div className="prop__swatches">
                    {["#1F1B16","#F2EBDC","#A53B2E","#FF4A1C","#3B5A3F","#5A6F8B","#FF7A2E"].map(c => (
                      <button key={c} className="prop__swatch" style={{ background: c }} aria-pressed={selected.color === c} onClick={() => updateLayer(selected.id, { color: c } as Partial<Layer>)}/>
                    ))}
                  </div>
                </div>
                <div className="prop">
                  <div className="prop__label">SCALE — {Math.round(selected.scale * 100)}%</div>
                  <input type="range" min="20" max="200" value={selected.scale * 100} className="slider"
                         onChange={(e) => updateLayer(selected.id, { scale: +e.target.value / 100 } as Partial<Layer>)}/>
                </div>
              </>
            )}

            <div className="prop">
              <div className="prop__label">PRINT METHOD (AUTO)</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: 8, background: "var(--paper-2)", borderRadius: 4, border: "var(--bw) solid var(--ink)" }}>
                <span className="mono">SCREEN · 2 INKS</span>
                <span className="mono" style={{ color: "var(--brand)" }}>+$0.00</span>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ padding: 24, color: "var(--muted)", fontSize: 13, textAlign: "center" }}>
            <Icon.layers width="32" height="32"/>
            <p>Select a layer to edit its properties.</p>
          </div>
        )}
        </>)}

        <button
          className="studio__panel-head"
          onClick={() => setPanelOpen(s => ({ ...s, templates: !s.templates }))}
          style={{ width: "100%", textAlign: "left", background: "transparent", border: 0, cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span>QUICK TEMPLATES</span>
          <span style={{ fontFamily: "var(--f-mono)", fontSize: 12 }}>{panelOpen.templates ? "▾" : "▸"}</span>
        </button>
        {panelOpen.templates && (
          <div style={{ padding: 10, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            {TEMPLATES.slice(0, 4).map(t => (
              <button key={t.id} className="tpl" style={{ aspectRatio: "1/1", padding: 6, position: "relative" }} onClick={() => loadTemplate(t)}>
                {t.layers && t.layers.length > 0
                  ? <TemplatePreview layers={t.layers}/>
                  : <TemplateArt kind={t.art} color={t.color} size={0.4}/>}
                <div className="tpl__label" style={{ padding: "3px 6px" }}>
                  <span className="tpl__label-name" style={{ fontSize: 11 }}>{t.name}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {(() => {
          const garmentViews = allGarmentViews.filter(v => v.garment_id === product.garment);
          const priceBreakdown = computeDesignPrice(layersByView, garmentViews, tiers);
          const designDollars = priceBreakdown.total_cents / 100;
          const total = product.price + designDollars;
          return (
            <div style={{ padding: 12, borderTop: "var(--bw) solid var(--ink)", background: "var(--paper-2)" }}>
              <div style={{ display: "grid", gap: 4, fontSize: 12, marginBottom: 10 }}>
                <Row label={`BLANK · ${product.name}`} value={`$${product.price}`}/>
                {priceBreakdown.perView.map(p => (
                  <Row
                    key={p.view_key}
                    label={`${p.label.toUpperCase()} · ${p.bbox_cm.w.toFixed(1)}×${p.bbox_cm.h.toFixed(1)} cm → ${p.tier?.label ?? "OVER A3"}`}
                    value={p.tier ? `$${(p.price_cents / 100).toFixed(2)}` : "—"}
                    muted={!p.tier}
                  />
                ))}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, paddingTop: 6, borderTop: "var(--bw) dashed var(--ink)" }}>
                <span className="mono">TOTAL</span>
                <span className="display" style={{ fontSize: 22 }}>${total.toFixed(2)}</span>
              </div>
              <button className="btn btn--primary full" style={{ justifyContent: "center" }}
                      onClick={() => {
                        const size = editItem?.size
                          ?? (initialSize && product.sizes.includes(initialSize) ? initialSize : product.sizes[0]);
                        const payload = {
                          product, color: garmentColor, size, qty: editItem?.qty ?? 1,
                          custom: true, design: layersByView as Record<string, Layer[]>,
                          design_price_cents: priceBreakdown.total_cents,
                        };
                        if (editItem) updateCartItem(editItem.id, payload);
                        else addToCart(payload);
                        setRoute("cart");
                      }}>
                {editItem ? "UPDATE CART ITEM →" : "ADD TO CART →"}
              </button>
            </div>
          );
        })()}
      </aside>
    </div>
  );
}

function Row({ label, value, muted = false }: { label: string; value: string; muted?: boolean }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", color: muted ? "var(--muted)" : undefined }}>
      <span className="mono" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{label}</span>
      <span className="mono">{value}</span>
    </div>
  );
}

function LayerRender({ layer, selected, onSelect, onChange }: {
  layer: Layer;
  selected: boolean;
  onSelect: () => void;
  onChange?: (patch: Partial<Layer>) => void;
}) {
  const fontFamily = layer.type === "text" ? (FONT_PRESETS.find(f => f.id === layer.font)?.family || "inherit") : "inherit";
  const [editing, setEditing] = useState(false);
  const editRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing && editRef.current) {
      editRef.current.focus();
      const range = document.createRange();
      range.selectNodeContents(editRef.current);
      range.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [editing]);

  const common: React.CSSProperties = {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: `translate(-50%, -50%) translate(${layer.x}px, ${layer.y}px) rotate(${layer.rot || 0}deg) scale(${layer.scale || 1})`,
    pointerEvents: "auto",
    cursor: editing ? "text" : "pointer",
    outline: selected ? "2px solid var(--brand)" : "none",
    outlineOffset: 4,
  };

  if (layer.type === "text") {
    return (
      <div
        ref={editRef}
        contentEditable={editing}
        suppressContentEditableWarning
        spellCheck={false}
        style={{
          ...common,
          fontFamily,
          fontSize: layer.size,
          color: layer.color,
          letterSpacing: "0.02em",
          textTransform: fontFamily.includes("Caveat") ? "none" : "uppercase",
          whiteSpace: "pre-wrap",
          textAlign: "center",
          lineHeight: 1,
          padding: 4,
          outline: editing ? "2px dashed var(--brand)" : (selected ? "2px solid var(--brand)" : "none"),
          minWidth: editing ? 40 : undefined,
        }}
        onClick={(e) => { e.stopPropagation(); if (!editing) onSelect(); }}
        onDoubleClick={(e) => { e.stopPropagation(); onSelect(); setEditing(true); }}
        onBlur={(e) => {
          if (editing) {
            const text = e.currentTarget.textContent || "";
            onChange && onChange({ text, name: text.slice(0, 40) || "TEXT" } as Partial<Layer>);
            setEditing(false);
          }
        }}
        onKeyDown={(e) => {
          if (editing && (e.key === "Escape" || (e.key === "Enter" && !e.shiftKey))) {
            e.preventDefault();
            (e.currentTarget as HTMLDivElement).blur();
          }
        }}>
        {layer.text}
      </div>
    );
  }
  if (layer.type === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={layer.src} alt={layer.name}
           style={{ ...common, width: 90, height: 90, objectFit: "contain" }}
           onClick={(e) => { e.stopPropagation(); onSelect(); }}/>
    );
  }
  if (layer.type === "shape") {
    const shapes: Record<string, React.ReactNode> = {
      star: <svg viewBox="0 0 24 24" width="48" height="48" style={{ display: "block" }}><path d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4-6 4 1.5-7.5L2 9h7z" fill={layer.color}/></svg>,
      circle: <div style={{ width: 48, height: 48, borderRadius: 999, background: layer.color }}/>,
      square: <div style={{ width: 48, height: 48, background: layer.color }}/>,
      line: <div style={{ width: 120, height: 4, background: layer.color }}/>,
      dot: <div style={{ display: "flex", gap: 6 }}><span style={{ width:8,height:8,borderRadius:999,background:layer.color }}/><span style={{ width:8,height:8,borderRadius:999,background:layer.color }}/><span style={{ width:8,height:8,borderRadius:999,background:layer.color }}/></div>,
      heart: <svg viewBox="0 0 24 24" width="48" height="48"><path d="M12 21s-7-4.5-9-9c-1.5-3.5 1-7 4.5-7 2 0 3.5 1 4.5 2.5 1-1.5 2.5-2.5 4.5-2.5 3.5 0 6 3.5 4.5 7-2 4.5-9 9-9 9z" fill={layer.color}/></svg>,
    };
    return (
      <div style={common} onClick={(e) => { e.stopPropagation(); onSelect(); }}>
        {shapes[layer.shape] || shapes.star}
      </div>
    );
  }
  return null;
}

function Preview3D({ product, garmentColor, layersByView, onClose }: {
  product: Product;
  garmentColor: string;
  layersByView: LayersByView;
  onClose: () => void;
}) {
  const [activeView, setActiveView] = useState<ViewKey>("front");
  const [angle, setAngle] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const dragRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!autoSpin) return;
    let raf: number;
    const start = performance.now();
    const tick = (t: number) => {
      setAngle((t - start) * 0.04);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoSpin]);

  function onPointerDown(e: React.PointerEvent) {
    setAutoSpin(false);
    const startX = e.clientX;
    const startAngle = angle;
    const onMove = (ev: PointerEvent) => setAngle(startAngle + (ev.clientX - startX) * 0.6);
    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  const printTop = product.garment === "cap" ? "30%" : product.garment === "mug" ? "44%" : "40%";
  const views: ViewKey[] = ["front", "back", "sleeve"];

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(20,17,13,0.85)",
      zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center",
      padding: 24, backdropFilter: "blur(6px)",
    }} onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} style={{
        background: "var(--paper)", border: "var(--bw-heavy) solid var(--ink)",
        borderRadius: 4, padding: 0, maxWidth: 960, width: "100%", maxHeight: "90vh",
        display: "flex", flexDirection: "column", boxShadow: "6px 6px 0 var(--brand)",
        overflow: "hidden",
      }}>
        <div style={{ padding: "12px 16px", borderBottom: "var(--bw) solid var(--ink)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--paper-2)" }}>
          <div>
            <div className="eyebrow">// 3D PREVIEW</div>
            <div className="display" style={{ fontSize: 22, marginTop: 2 }}>{product.name.toUpperCase()}</div>
          </div>
          <button className="iconbtn" onClick={onClose} title="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>

        <div
          ref={dragRef}
          onPointerDown={onPointerDown}
          style={{
            position: "relative",
            flex: 1,
            background: "radial-gradient(circle at 50% 40%, var(--paper-2), var(--paper) 70%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "grab",
            perspective: 1400,
            minHeight: 420,
            overflow: "hidden",
          }}>
          <div style={{
            position: "relative",
            width: 320, height: 380,
            transformStyle: "preserve-3d",
            transform: `rotateY(${angle}deg)`,
            transition: autoSpin ? "none" : "transform 200ms ease-out",
          }}>
            {views.map((v, i) => (
              <div key={v} style={{
                position: "absolute", inset: 0,
                transform: `rotateY(${i * 120}deg) translateZ(180px)`,
                backfaceVisibility: "hidden",
              }}>
                <div style={{ position: "relative", width: "100%", height: "100%" }}>
                  <Garment kind={product.garment} color={garmentColor}/>
                  <div style={{
                    position: "absolute",
                    top: printTop, left: "50%",
                    transform: "translateX(-50%)",
                    width: "36%", aspectRatio: "1/1",
                    pointerEvents: "none",
                  }}>
                    {(layersByView[v] || []).filter(l => l.visible).map(l => (
                      <LayerRender key={l.id} layer={l} selected={false} onSelect={() => {}}/>
                    ))}
                  </div>
                  <div style={{
                    position: "absolute", bottom: -28, left: "50%", transform: "translateX(-50%)",
                    fontFamily: "var(--f-mono)", fontSize: 10, letterSpacing: "0.2em",
                    color: "var(--muted)", textTransform: "uppercase",
                  }}>{v}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{
            position: "absolute", top: 14, left: 14,
            fontFamily: "var(--f-mono)", fontSize: 10, letterSpacing: "0.16em",
            color: "var(--muted)", textTransform: "uppercase",
            pointerEvents: "none",
          }}>DRAG TO ROTATE</div>
        </div>

        <div style={{ padding: 12, borderTop: "var(--bw) solid var(--ink)", display: "flex", justifyContent: "space-between", alignItems: "center", background: "var(--paper-2)" }}>
          <div className="studio__view-toggle">
            {views.map(v => (
              <button key={v} aria-pressed={activeView === v}
                onClick={() => {
                  setAutoSpin(false);
                  setActiveView(v);
                  const target = views.indexOf(v) * -120;
                  setAngle(target);
                }}>{v.toUpperCase()}</button>
            ))}
          </div>
          <button className="btn btn--sm" onClick={() => setAutoSpin(s => !s)}>
            {autoSpin ? "⏸ PAUSE SPIN" : "▶ AUTO SPIN"}
          </button>
        </div>
      </div>
    </div>
  );
}

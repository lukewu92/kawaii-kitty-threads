"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTemplates } from "@/lib/queries";
import { getSupabase } from "@/lib/supabase";
import { Garment } from "@/components/Garment";
import { CustomizerCanvas } from "@/components/CustomizerCanvas";
import type { Layer, Template, GarmentKind } from "@/lib/data";

const F = (px: number) => px / 400;

const FONTS = [
  { id: "anton",   name: "Anton" },
  { id: "archivo", name: "Archivo" },
  { id: "mono",    name: "JetBrains Mono" },
  { id: "serif",   name: "DM Serif" },
  { id: "script",  name: "Caveat" },
  { id: "bungee",  name: "Bungee" },
];

const VIEW_KEYS = ["front", "back", "sleeve", "face", "side"];

export default function AdminTemplateEditor() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();
  const { data: templates = [] } = useTemplates();
  const template = useMemo(() => templates.find(t => t.id === id), [templates, id]);

  // Local edit state — initialised from the fetched template.
  const [name, setName]       = useState("");
  const [vibe, setVibe]       = useState("");
  const [color, setColor]     = useState("#A53B2E");
  const [targetView, setTV]   = useState("front");
  const [layers, setLayers]   = useState<Layer[]>([]);
  const [previewGarment, setPreviewGarment] = useState<GarmentKind>("tee");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  // Hydrate local state when the template arrives.
  useEffect(() => {
    if (!template) return;
    setName(template.name);
    setVibe(template.vibe);
    setColor(template.color);
    setTV(template.target_view ?? "front");
    setLayers(template.layers ?? []);
    setDirty(false);
  }, [template]);

  const selected = layers.find(l => l.id === selectedId) || null;

  function patchLayer(lid: string, patch: Partial<Layer>) {
    setLayers(prev => prev.map(l => l.id === lid ? ({ ...l, ...patch } as Layer) : l));
    setDirty(true);
  }
  function addLayer(type: "text" | "image" | "shape") {
    const lid = "l" + Date.now();
    let layer: Layer;
    if (type === "text") {
      layer = { id: lid, type: "text", name: "NEW TEXT", text: "NEW TEXT", font: "anton", size: F(48), color: "#1F1B16", x: 0, y: 0, rot: 0, scale: 1, visible: true, locked: false };
    } else if (type === "shape") {
      layer = { id: lid, type: "shape", name: "Star", shape: "star", color: "#A53B2E", x: 0, y: 0, scale: 1, visible: true, locked: false };
    } else {
      layer = { id: lid, type: "image", name: "Cat logo", src: "/assets/brand-logo.png", x: 0, y: 0, scale: 1, rot: 0, visible: true, locked: false };
    }
    setLayers(prev => [...prev, layer]);
    setSelectedId(lid);
    setDirty(true);
  }
  function deleteSelected() {
    if (!selectedId) return;
    setLayers(prev => prev.filter(l => l.id !== selectedId));
    setSelectedId(null);
    setDirty(true);
  }

  async function save() {
    const sb = getSupabase();
    if (!sb || !template) return;
    setSaving(true);
    const { error } = await sb.from("templates").update({
      name, vibe, color, target_view: targetView, layers,
    }).eq("id", template.id);
    setSaving(false);
    if (error) { alert(error.message); return; }
    setDirty(false);
    setSavedAt(new Date().toLocaleTimeString());
    // Update the cache synchronously so the list + storefront see the change
    // even before any refetch lands.
    qc.setQueryData<Template[]>(["templates"], (old) =>
      (old ?? []).map(t =>
        t.id === template.id
          ? { ...t, name, vibe, color, target_view: targetView, layers }
          : t
      )
    );
    qc.invalidateQueries({ queryKey: ["templates"] });
  }

  if (!template) {
    return <div style={{ padding: 40, fontFamily: "var(--f-mono)" }}>Loading template…</div>;
  }

  return (
    <div className="container container--wide" style={{ paddingTop: 24, paddingBottom: 60 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 20 }}>
        <div>
          <div className="eyebrow mb-2">// EDIT TEMPLATE · {template.id}</div>
          <h1 className="display" style={{ fontSize: 40, margin: 0, lineHeight: 1 }}>{name}</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {savedAt && !dirty && <span className="mono fg-muted" style={{ fontSize: 11 }}>Saved {savedAt}</span>}
          {dirty && <span className="mono" style={{ color: "var(--brand)", fontSize: 11 }}>UNSAVED</span>}
          <button className="btn" onClick={() => router.push("/admin/templates")}>← BACK</button>
          <button className="btn btn--primary" onClick={save} disabled={saving || !dirty}>
            {saving ? "SAVING…" : "SAVE CHANGES"}
          </button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr 320px", gap: 16, minHeight: 600 }}>
        {/* LEFT — layers + add buttons */}
        <aside style={{ border: "var(--bw) solid var(--ink)", borderRadius: 4, background: "var(--paper)", display: "flex", flexDirection: "column" }}>
          <div className="studio__panel-head">
            <span>LAYERS · {layers.length}</span>
          </div>
          <div style={{ flex: 1, overflowY: "auto" }}>
            {[...layers].reverse().map(l => (
              <div key={l.id} className="layer" aria-pressed={selectedId === l.id} onClick={() => setSelectedId(l.id)}>
                <div className="layer__name">{l.name || l.type.toUpperCase()}</div>
                <div className="layer__actions">
                  <button onClick={(e) => { e.stopPropagation(); patchLayer(l.id, { visible: !l.visible }); }}>{l.visible ? "👁" : "—"}</button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ padding: 12, display: "grid", gap: 6, borderTop: "var(--bw) solid var(--line-soft)" }}>
            <button className="btn btn--sm" style={{ justifyContent: "center" }} onClick={() => addLayer("text")}>+ TEXT</button>
            <button className="btn btn--sm" style={{ justifyContent: "center" }} onClick={() => addLayer("image")}>+ IMAGE</button>
            <button className="btn btn--sm" style={{ justifyContent: "center" }} onClick={() => addLayer("shape")}>+ SHAPE</button>
            <button className="btn btn--sm" disabled={!selectedId} onClick={deleteSelected} style={{ justifyContent: "center", background: selectedId ? "var(--brand)" : undefined, color: selectedId ? "#fff" : undefined }}>
              DELETE SELECTED
            </button>
          </div>
        </aside>

        {/* CENTRE — preview canvas */}
        <main style={{ position: "relative", border: "var(--bw) solid var(--ink)", borderRadius: 4, background: "var(--paper-2)" }}>
          <Garment kind={previewGarment} color="#E8DEC6"/>
          <CustomizerCanvas
            garment={previewGarment}
            view={targetView}
            layers={layers}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onChange={(lid, patch) => patchLayer(lid, patch)}
            showGuides
          />
        </main>

        {/* RIGHT — metadata + selected layer props */}
        <aside style={{ border: "var(--bw) solid var(--ink)", borderRadius: 4, background: "var(--paper)" }}>
          <div className="studio__panel-head"><span>TEMPLATE</span></div>
          <div style={{ padding: 12, display: "grid", gap: 10 }}>
            <Field label="NAME"><input className="input" value={name} onChange={(e) => { setName(e.target.value); setDirty(true); }}/></Field>
            <Field label="VIBE"><input className="input" value={vibe} onChange={(e) => { setVibe(e.target.value); setDirty(true); }}/></Field>
            <Field label="ACCENT COLOR"><input className="input" type="color" value={color} onChange={(e) => { setColor(e.target.value); setDirty(true); }} style={{ height: 32, padding: 2 }}/></Field>
            <Field label="TARGET VIEW">
              <select className="input" value={targetView} onChange={(e) => { setTV(e.target.value); setDirty(true); }}>
                {VIEW_KEYS.map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </Field>
            <Field label="PREVIEW GARMENT">
              <select className="input" value={previewGarment} onChange={(e) => setPreviewGarment(e.target.value as GarmentKind)}>
                {(["tee","long","hood","cap","tote","mug","sticker","poster","case"] as GarmentKind[]).map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="studio__panel-head"><span>{selected ? `EDIT · ${selected.name}` : "SELECT A LAYER"}</span></div>
          {selected && (
            <div style={{ padding: 12, display: "grid", gap: 10 }}>
              {selected.type === "text" && (
                <>
                  <Field label="TEXT">
                    <textarea value={selected.text} onChange={(e) => patchLayer(selected.id, { text: e.target.value, name: e.target.value })}/>
                  </Field>
                  <Field label="FONT">
                    <select className="input" value={selected.font} onChange={(e) => patchLayer(selected.id, { font: e.target.value })}>
                      {FONTS.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                    </select>
                  </Field>
                  <Field label={`SIZE — ${Math.round(selected.size * 400)}px (ref)`}>
                    <input type="range" min="8" max="200" value={Math.round(selected.size * 400)} className="slider"
                           onChange={(e) => patchLayer(selected.id, { size: +e.target.value / 400 })}/>
                  </Field>
                  <Field label="COLOR">
                    <input className="input" type="color" value={selected.color} onChange={(e) => patchLayer(selected.id, { color: e.target.value })} style={{ height: 32, padding: 2 }}/>
                  </Field>
                  <Field label={`ROTATION — ${selected.rot ?? 0}°`}>
                    <input type="range" min="-180" max="180" value={selected.rot ?? 0} className="slider"
                           onChange={(e) => patchLayer(selected.id, { rot: +e.target.value })}/>
                  </Field>
                </>
              )}
              {selected.type === "shape" && (
                <>
                  <Field label="SHAPE">
                    <select className="input" value={selected.shape} onChange={(e) => patchLayer(selected.id, { shape: e.target.value })}>
                      {["star","circle","square","line","heart","dot"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </Field>
                  <Field label="COLOR">
                    <input className="input" type="color" value={selected.color} onChange={(e) => patchLayer(selected.id, { color: e.target.value })} style={{ height: 32, padding: 2 }}/>
                  </Field>
                  <Field label={`SCALE — ${(selected.scale ?? 1).toFixed(2)}`}>
                    <input type="range" min="0.2" max="4" step="0.05" value={selected.scale ?? 1} className="slider"
                           onChange={(e) => patchLayer(selected.id, { scale: +e.target.value })}/>
                  </Field>
                </>
              )}
              {selected.type === "image" && (
                <>
                  <Field label="IMAGE URL">
                    <input className="input" value={selected.src} onChange={(e) => patchLayer(selected.id, { src: e.target.value })}/>
                  </Field>
                  <Field label={`SCALE — ${(selected.scale ?? 1).toFixed(2)}`}>
                    <input type="range" min="0.2" max="4" step="0.05" value={selected.scale ?? 1} className="slider"
                           onChange={(e) => patchLayer(selected.id, { scale: +e.target.value })}/>
                  </Field>
                  <Field label={`ROTATION — ${selected.rot ?? 0}°`}>
                    <input type="range" min="-180" max="180" value={selected.rot ?? 0} className="slider"
                           onChange={(e) => patchLayer(selected.id, { rot: +e.target.value })}/>
                  </Field>
                </>
              )}
              <div className="mono fg-muted" style={{ fontSize: 10 }}>
                Position: x={selected.x.toFixed(3)} · y={selected.y.toFixed(3)} (drag on canvas)
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mono fg-muted" style={{ fontSize: 10, letterSpacing: "0.1em", marginBottom: 4 }}>{label}</div>
      {children}
    </div>
  );
}

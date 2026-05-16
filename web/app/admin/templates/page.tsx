"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTemplates } from "@/lib/queries";
import { getSupabase } from "@/lib/supabase";
import { Garment } from "@/components/Garment";
import { TemplatePreview } from "@/components/TemplatePreview";

export default function AdminTemplatesPage() {
  const { data: templates = [] } = useTemplates();
  const qc = useQueryClient();
  const router = useRouter();
  const [creating, setCreating] = useState(false);

  async function onDelete(id: string, name: string) {
    if (!confirm(`Delete template "${name}"?`)) return;
    const sb = getSupabase();
    if (!sb) return;
    const { error } = await sb.from("templates").delete().eq("id", id);
    if (error) { alert(error.message); return; }
    qc.invalidateQueries({ queryKey: ["templates"] });
  }

  async function onCreate() {
    const sb = getSupabase();
    if (!sb) return;
    setCreating(true);
    const id = `t_${crypto.randomUUID().slice(0, 8)}`;
    // Compute next sort_order. Stored on each row but not exposed on Template
    // type; safest is `max + 1` from any rows we know about.
    const nextSort = templates.length + 1;
    const { error } = await sb.from("templates").insert({
      id,
      name: "Untitled template",
      vibe: "draft",
      color: "#1F1B16",
      art: "delivery",          // kept for legacy fallback; not used by render
      target_view: "front",
      layers: [],
      sort_order: nextSort,
    });
    setCreating(false);
    if (error) { alert(error.message); return; }
    qc.invalidateQueries({ queryKey: ["templates"] });
    router.push(`/admin/templates/${id}`);
  }

  return (
    <div className="container container--wide" style={{ paddingTop: 32, paddingBottom: 60 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 24 }}>
        <div>
          <div className="eyebrow mb-2">// ADMIN · TEMPLATES</div>
          <h1 className="display" style={{ fontSize: 48, margin: 0, lineHeight: 1 }}>TEMPLATES · {templates.length}</h1>
        </div>
        <button className="btn btn--primary" onClick={onCreate} disabled={creating}>
          {creating ? "CREATING…" : "+ NEW TEMPLATE"}
        </button>
      </div>

      <div className="templates" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {templates.map(t => (
          <div key={t.id} className="tpl" style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ position: "absolute", inset: 0, padding: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Garment kind="tee" color="#E8DEC6"
                       print={t.layers && t.layers.length > 0 ? <TemplatePreview layers={t.layers}/> : null}/>
            </div>
            <div className="tpl__label" style={{ flexDirection: "column", alignItems: "stretch", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="tpl__label-name">{t.name}</span>
                <span className="tpl__label-tag">{t.vibe}</span>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <Link
                  href={`/admin/templates/${t.id}`}
                  className="btn btn--sm"
                  style={{ flex: 1, justifyContent: "center", textDecoration: "none" }}>
                  EDIT
                </Link>
                <button
                  className="btn btn--sm"
                  style={{ background: "var(--brand)", color: "#fff", flexShrink: 0 }}
                  onClick={() => onDelete(t.id, t.name)}>
                  DELETE
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

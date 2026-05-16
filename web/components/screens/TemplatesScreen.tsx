"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { TemplateCard } from "../Chrome";
import { useTemplates } from "@/lib/queries";
import type { Template } from "@/lib/types";

export function TemplatesScreen() {
  const router = useRouter();
  const openTemplate = (t: Template) => router.push(`/customizer?template=${t.id}`);
  const { data: TEMPLATES = [] } = useTemplates();
  const [tag, setTag] = useState("all");
  const tags = ["all", ...Array.from(new Set(TEMPLATES.map(t => t.vibe)))];
  const items = TEMPLATES.filter(t => tag === "all" || t.vibe === tag);

  return (
    <div className="container container--wide" style={{ paddingTop: 32, paddingBottom: 80 }}>
      <div className="eyebrow mb-2">// 38 TEMPLATES — STARTING POINTS</div>
      <h1 className="display" style={{ fontSize: "clamp(60px, 9vw, 130px)", margin: 0, marginBottom: 28 }}>
        DESIGN <em style={{ color: "var(--brand)", fontStyle: "normal" }}>TEMPLATES.</em>
      </h1>
      <p className="fg-muted" style={{ maxWidth: 600 }}>
        Every template is fully editable in the Design Studio — swap colors, replace
        text, drop your own logo on top. Made by our in-house team.
      </p>
      <div style={{ display: "flex", gap: 8, margin: "24px 0", flexWrap: "wrap" }}>
        {tags.map(t => (
          <button key={t} className="chip" aria-pressed={tag === t} onClick={() => setTag(t)}>
            {t.toUpperCase()}
          </button>
        ))}
      </div>
      <div className="templates" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {items.map(t => <TemplateCard key={t.id} template={t} onClick={() => openTemplate(t)}/>)}
      </div>
    </div>
  );
}

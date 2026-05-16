"use client";
import React from "react";
import type { GarmentKind } from "@/lib/data";
import { useGarmentViews } from "@/lib/queries";

type Props = {
  kind?: GarmentKind;
  color?: string;
  view?: string;
  print?: React.ReactNode;
  printScale?: number;
  printOffset?: { x: number; y: number };
};

export function Garment({
  kind = "tee",
  color = "#F2EBDC",
  view = "front",
  print = null,
  printScale = 1,
  printOffset = { x: 0, y: 0 },
}: Props) {
  // Single geometry source — same data the customizer canvas reads.
  const { data: views = [] } = useGarmentViews();
  const v = views.find(x => x.garment_id === kind && x.view_key === view)
        ?? views.find(x => x.garment_id === kind);
  const topPct   = v?.print_top_pct   ?? 26;
  const widthPct = v?.print_width_pct ?? 36;
  const stroke = "#1F1B16";

  const shapes: Record<GarmentKind, React.ReactNode> = {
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
          top: `${topPct}%`,
          left: "50%",
          transform: `translate(calc(-50% + ${printOffset.x}px), ${printOffset.y}px) scale(${printScale})`,
          width: `${widthPct}%`,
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

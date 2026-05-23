// Standalone SVG strings for each garment kind, mirroring the paths in
// components/Garment.tsx. Used by lib/export.ts for the mockup mode, where
// we need the silhouette as a rasterisable image instead of JSX.
import type { GarmentKind } from "./data";

type ViewBox = { width: number; height: number };

export function garmentViewBox(kind: GarmentKind): ViewBox {
  switch (kind) {
    case "cap":     return { width: 200, height: 160 };
    case "mug":     return { width: 200, height: 180 };
    case "sticker": return { width: 200, height: 200 };
    case "poster":  return { width: 200, height: 240 };
    default:        return { width: 200, height: 220 };  // tee, long, hood, tote, case
  }
}

// Returns a standalone SVG string. The stroke colour is the same near-black
// the Garment component uses.
export function garmentSvgString(kind: GarmentKind, color: string, vb: ViewBox = garmentViewBox(kind)): string {
  const stroke = "#1F1B16";
  const body = SHAPES[kind] ?? SHAPES.tee;
  const html = body
    .replaceAll("__FILL__", color)
    .replaceAll("__STROKE__", stroke);
  // Explicit width/height so the rasterised HTMLImageElement has known
  // natural dimensions (some browsers report 0×0 with viewBox-only SVGs).
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${vb.width}" height="${vb.height}" viewBox="0 0 ${vb.width} ${vb.height}" preserveAspectRatio="xMidYMid meet">${html}</svg>`;
}

const SHAPES: Record<string, string> = {
  tee: `
    <path d="M60 30 L80 20 Q100 32 120 20 L140 30 L180 50 L168 92 L150 84 L150 200 L50 200 L50 84 L32 92 L20 50 Z"
      fill="__FILL__" stroke="__STROKE__" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M80 20 Q100 36 120 20" fill="none" stroke="__STROKE__" stroke-width="2.4"/>
  `,
  long: `
    <path d="M60 30 L80 20 Q100 32 120 20 L140 30 L180 50 L196 156 L168 168 L150 122 L150 200 L50 200 L50 122 L32 168 L4 156 L20 50 Z"
      fill="__FILL__" stroke="__STROKE__" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M80 20 Q100 36 120 20" fill="none" stroke="__STROKE__" stroke-width="2.4"/>
  `,
  hood: `
    <path d="M70 14 Q100 4 130 14 L150 36 L184 54 L172 100 L154 92 L154 204 L46 204 L46 92 L28 100 L16 54 L50 36 Z"
      fill="__FILL__" stroke="__STROKE__" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M70 14 Q100 38 130 14" fill="none" stroke="__STROKE__" stroke-width="2.4"/>
    <path d="M82 36 Q100 56 118 36 L114 86 Q100 96 86 86 Z" fill="__FILL__" stroke="__STROKE__" stroke-width="2.2"/>
    <line x1="92" y1="86" x2="92" y2="120" stroke="__STROKE__" stroke-width="2"/>
    <line x1="108" y1="86" x2="108" y2="120" stroke="__STROKE__" stroke-width="2"/>
    <rect x="76" y="160" width="48" height="32" rx="6" fill="none" stroke="__STROKE__" stroke-width="2"/>
  `,
  cap: `
    <path d="M40 90 Q40 40 100 36 Q160 40 160 90 L168 102 L32 102 Z" fill="__FILL__" stroke="__STROKE__" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M32 102 Q100 132 168 102 L188 132 L12 132 Z" fill="__FILL__" stroke="__STROKE__" stroke-width="2.4" stroke-linejoin="round"/>
    <line x1="100" y1="36" x2="100" y2="102" stroke="__STROKE__" stroke-width="1.6" stroke-dasharray="3 3"/>
  `,
  tote: `
    <path d="M70 24 Q70 4 100 4 Q130 4 130 24" fill="none" stroke="__STROKE__" stroke-width="2.4"/>
    <path d="M40 40 L160 40 L172 200 L28 200 Z" fill="__FILL__" stroke="__STROKE__" stroke-width="2.4" stroke-linejoin="round"/>
  `,
  mug: `
    <rect x="36" y="32" width="116" height="120" rx="6" fill="__FILL__" stroke="__STROKE__" stroke-width="2.4"/>
    <path d="M152 60 Q186 64 186 96 Q186 128 152 132" fill="none" stroke="__STROKE__" stroke-width="2.4"/>
  `,
  sticker: `
    <path d="M40 30 L160 30 L170 170 L30 170 Z" fill="__FILL__" stroke="__STROKE__" stroke-width="2.4" stroke-linejoin="round"/>
    <path d="M40 30 L160 30 L170 170 L30 170 Z" fill="none" stroke="__STROKE__" stroke-dasharray="6 4" stroke-width="1.4" transform="translate(-6 -6)"/>
  `,
  poster: `
    <rect x="22" y="14" width="156" height="212" fill="__FILL__" stroke="__STROKE__" stroke-width="2.4"/>
    <line x1="22" y1="42" x2="178" y2="42" stroke="__STROKE__" stroke-width="1.5"/>
    <line x1="22" y1="200" x2="178" y2="200" stroke="__STROKE__" stroke-width="1.5"/>
  `,
  case: `
    <rect x="56" y="14" width="88" height="200" rx="14" fill="__FILL__" stroke="__STROKE__" stroke-width="2.4"/>
    <rect x="62" y="22" width="76" height="184" rx="10" fill="none" stroke="__STROKE__" stroke-width="1.2"/>
    <rect x="68" y="34" width="32" height="20" rx="4" fill="__STROKE__" opacity="0.4"/>
  `,
};

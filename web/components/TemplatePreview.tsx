"use client";
import React, { useEffect, useRef, useState } from "react";
import { Stage, Layer as KLayer, Group, Text, Image as KImage, Star, Circle, Rect, Path } from "react-konva";
import type { Layer } from "@/lib/data";

// Static, non-interactive Konva render of a template's layer data.
// Used by TemplateCard so the preview matches exactly what the customizer
// will render when the template is loaded.

const FONT_FAMILY: Record<string, string> = {
  anton:   "'Anton', Impact, sans-serif",
  archivo: "'Archivo', Helvetica, sans-serif",
  mono:    "'JetBrains Mono', monospace",
  serif:   "'DM Serif Display', Georgia, serif",
  script:  "'Caveat', cursive",
  bungee:  "'Bungee', Impact, sans-serif",
};

const imageCache = new Map<string, HTMLImageElement>();
function useImage(src: string | undefined) {
  const [img, setImg] = useState<HTMLImageElement | undefined>(() => (src ? imageCache.get(src) : undefined));
  useEffect(() => {
    if (!src) return;
    const cached = imageCache.get(src);
    if (cached) { setImg(cached); return; }
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    el.src = src;
    el.onload = () => { imageCache.set(src, el); setImg(el); };
  }, [src]);
  return img;
}

export function TemplatePreview({ layers }: { layers: Layer[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<import("konva/lib/Stage").Stage | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Force a redraw once webfonts settle so Konva measures glyphs correctly.
  useEffect(() => {
    if (size.w === 0 || typeof document === "undefined" || !document.fonts) return;
    let cancelled = false;
    const redraw = () => { if (!cancelled) stageRef.current?.draw(); };
    document.fonts.ready.then(redraw);
    document.fonts.addEventListener?.("loadingdone", redraw);
    return () => {
      cancelled = true;
      document.fonts.removeEventListener?.("loadingdone", redraw);
    };
  }, [size.w]);

  // The container IS the print area. centerX/Y and printPx match its size.
  const printPx = Math.min(size.w, size.h);
  const cx = size.w / 2;
  const cy = size.h / 2;

  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {size.w > 0 && size.h > 0 && (
        <Stage ref={stageRef} width={size.w} height={size.h} listening={false}>
          <KLayer listening={false}>
            {layers.filter(l => l.visible).map(l => (
              <PreviewLayerNode key={l.id} layer={l} centerX={cx} centerY={cy} printPx={printPx} />
            ))}
          </KLayer>
        </Stage>
      )}
    </div>
  );
}

function PreviewLayerNode({
  layer, centerX, centerY, printPx,
}: {
  layer: Layer; centerX: number; centerY: number; printPx: number;
}) {
  const x = centerX + layer.x * printPx;
  const y = centerY + layer.y * printPx;
  const rotation = layer.rot ?? 0;
  const scale = layer.scale ?? 1;

  if (layer.type === "text") {
    const fontFamily = FONT_FAMILY[layer.font] || "sans-serif";
    const text = fontFamily.includes("Caveat") ? layer.text : layer.text.toUpperCase();
    const boxFrac = layer.boxWidth ?? 2.0;
    const BOX_PX = boxFrac * printPx;
    const fontSizePx = layer.size * printPx;
    return (
      <Group x={x} y={y} rotation={rotation} scaleX={scale} scaleY={scale} listening={false}>
        <Text
          text={text}
          fontSize={fontSizePx}
          fontFamily={fontFamily}
          fill={layer.color}
          align="center"
          width={BOX_PX}
          offsetX={BOX_PX / 2}
          offsetY={fontSizePx / 2}
          letterSpacing={0.4}
        />
      </Group>
    );
  }

  if (layer.type === "image") {
    return <PreviewImage src={layer.src} x={x} y={y} rotation={rotation} scale={scale} printPx={printPx} />;
  }

  if (layer.type === "shape") {
    const c = layer.color;
    const u = printPx;
    const inner = (() => {
      switch (layer.shape) {
        case "star":   return <Star numPoints={5} innerRadius={0.025 * u} outerRadius={0.06 * u} fill={c}/>;
        case "circle": return <Circle radius={0.06 * u} fill={c}/>;
        case "square": return <Rect width={0.12 * u} height={0.12 * u} offsetX={0.06 * u} offsetY={0.06 * u} fill={c}/>;
        case "line":   return <Rect width={0.30 * u} height={0.01 * u} offsetX={0.15 * u} offsetY={0.005 * u} fill={c}/>;
        case "heart":  return <Path data="M12 21s-7-4.5-9-9c-1.5-3.5 1-7 4.5-7 2 0 3.5 1 4.5 2.5 1-1.5 2.5-2.5 4.5-2.5 3.5 0 6 3.5 4.5 7-2 4.5-9 9-9 9z" fill={c} offsetX={12} offsetY={12} scaleX={0.005 * u} scaleY={0.005 * u}/>;
        case "dot":    return (
          <>
            <Circle x={-0.025 * u} radius={0.01 * u} fill={c}/>
            <Circle x={0}          radius={0.01 * u} fill={c}/>
            <Circle x={0.025 * u}  radius={0.01 * u} fill={c}/>
          </>
        );
        default:       return <Star numPoints={5} innerRadius={0.025 * u} outerRadius={0.06 * u} fill={c}/>;
      }
    })();
    return (
      <Group x={x} y={y} rotation={rotation} scaleX={scale} scaleY={scale} listening={false}>
        {inner}
      </Group>
    );
  }
  return null;
}

function PreviewImage({ src, x, y, rotation, scale, printPx }: {
  src: string; x: number; y: number; rotation: number; scale: number; printPx: number;
}) {
  const img = useImage(src);
  if (!img) return null;
  const naturalAspect = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
  const longSide = 0.225 * printPx;
  const w = naturalAspect >= 1 ? longSide : longSide * naturalAspect;
  const h = naturalAspect >= 1 ? longSide / naturalAspect : longSide;
  return (
    <Group x={x} y={y} rotation={rotation} scaleX={scale} scaleY={scale} listening={false}>
      <KImage image={img} width={w} height={h} offsetX={w / 2} offsetY={h / 2}/>
    </Group>
  );
}

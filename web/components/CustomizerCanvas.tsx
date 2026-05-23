"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Stage, Layer as KLayer, Group, Text, Image as KImage, Star, Circle, Rect, Path, Transformer } from "react-konva";
import type Konva from "konva";
import type { Layer, GarmentKind } from "@/lib/data";
import { useGarmentViews } from "@/lib/queries";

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
    if (!src) { setImg(undefined); return; }
    const cached = imageCache.get(src);
    if (cached) { setImg(cached); return; }
    const el = new window.Image();
    el.crossOrigin = "anonymous";
    el.src = src;
    el.onload = () => { imageCache.set(src, el); setImg(el); };
  }, [src]);
  return img;
}

type Props = {
  garment: GarmentKind;
  view?: string;
  layers: Layer[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange?: (id: string, patch: Partial<Layer>) => void;
  showGuides?: boolean;
};

export function CustomizerCanvas({
  garment, view = "front", layers, selectedId, onSelect, onChange,
  showGuides = true,
}: Props) {
  // Geometry comes from the same source Garment + TemplatePreview use.
  const { data: views = [] } = useGarmentViews();
  const v = views.find(x => x.garment_id === garment && x.view_key === view)
        ?? views.find(x => x.garment_id === garment);
  const printTopPct   = v?.print_top_pct   ?? 26;
  const printWidthPct = v?.print_width_pct ?? 36;
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage | null>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const transformerRef = useRef<Konva.Transformer | null>(null);
  const nodeMap = useRef<Map<string, Konva.Node>>(new Map());

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Bind the transformer to the selected node. Anchor config is driven by
  // props below (not imperatively here) so React doesn't clobber it.
  useEffect(() => {
    const tr = transformerRef.current;
    if (!tr) return;
    const node = selectedId ? nodeMap.current.get(selectedId) : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selectedId, layers]);

  // Konva measures text against its own canvas. Custom Google Fonts must
  // already be loaded by then or we render in fallback metrics. We
  //   (a) explicitly preload the family list we know the customizer uses,
  //   (b) redraw once each `loadingdone` fires,
  // gated on the Stage actually being mounted (size > 0).
  useEffect(() => {
    if (size.w === 0 || size.h === 0) return;
    if (typeof document === "undefined" || !document.fonts) return;
    let cancelled = false;
    const redraw = () => {
      if (cancelled) return;
      stageRef.current?.draw();
    };
    // Preload each family Konva might render so the FontFaceSet actually
    // fetches them (canvas measureText alone does not trigger the fetch).
    const families = [
      "Anton","Archivo","JetBrains Mono","DM Serif Display","Caveat",
      "Bungee","Bebas Neue","Oswald","Manrope","Space Grotesk",
      "IBM Plex Mono","Archivo Black",
    ];
    Promise.all(
      families.map(f => document.fonts.load(`16px "${f}"`).catch(() => {})),
    ).then(redraw);
    document.fonts.ready.then(redraw);
    document.fonts.addEventListener?.("loadingdone", redraw);
    return () => {
      cancelled = true;
      document.fonts.removeEventListener?.("loadingdone", redraw);
    };
  }, [size.w, size.h]);

  const registerRef = useCallback((id: string, node: Konva.Node | null) => {
    if (node) nodeMap.current.set(id, node);
    else nodeMap.current.delete(id);
  }, []);

  const printPx = (size.w * printWidthPct) / 100;
  const printTopPx = (size.h * printTopPct) / 100;
  const cx = size.w / 2;
  const cy = printTopPx + printPx / 2;

  // Anchor config per selected-layer type.
  const selLayer = selectedId ? layers.find(l => l.id === selectedId) : null;
  const isTextSelected = selLayer?.type === "text";
  const trAnchors = isTextSelected
    ? ["middle-left", "middle-right"]
    : ["top-left", "top-right", "bottom-left", "bottom-right"];

  return (
    <div ref={containerRef} style={{ position: "absolute", inset: 0 }}>
      {size.w > 0 && size.h > 0 && (
        <Stage
          ref={stageRef}
          width={size.w}
          height={size.h}
          onMouseDown={(e) => { if (e.target === e.target.getStage()) onSelect(null); }}
        >
          <KLayer>
            {showGuides && (
              <Group x={cx - printPx / 2} y={cy - printPx / 2} listening={false}>
                <Rect width={printPx} height={printPx} stroke="#FF4A1C" dash={[6, 4]} strokeWidth={1.4}/>
                <Text
                  text='PRINT AREA · 12×16"'
                  x={0} y={-18}
                  fontSize={10}
                  fontFamily="'JetBrains Mono', monospace"
                  fill="#FF4A1C"
                  letterSpacing={1.2}
                />
              </Group>
            )}

            {layers.filter(l => l.visible).map(l => (
              <LayerNode
                key={l.id}
                layer={l}
                centerX={cx}
                centerY={cy}
                printPx={printPx}
                onSelect={() => onSelect(l.id)}
                onChange={onChange}
                registerRef={registerRef}
              />
            ))}

            <Transformer
              ref={transformerRef}
              rotateEnabled
              keepRatio={!isTextSelected}
              enabledAnchors={trAnchors}
              boundBoxFunc={(oldBox, newBox) => (newBox.width < 8 || newBox.height < 8 ? oldBox : newBox)}
              anchorStroke="#FF4A1C"
              borderStroke="#FF4A1C"
              anchorFill="#FFF"
              anchorSize={9}
              rotateAnchorOffset={22}
            />
          </KLayer>
        </Stage>
      )}
    </div>
  );
}

// ── single layer node (always wrapped in a Group for uniform refs) ─────
// Layer coords/sizes are fractions of the print area; we multiply by printPx
// at render time so layers stay correctly sized as the canvas resizes.
function LayerNode({
  layer, centerX, centerY, printPx, onSelect, onChange, registerRef,
}: {
  layer: Layer;
  centerX: number;
  centerY: number;
  printPx: number;
  onSelect: () => void;
  onChange?: (id: string, patch: Partial<Layer>) => void;
  registerRef: (id: string, node: Konva.Node | null) => void;
}) {
  const x = centerX + layer.x * printPx;
  const y = centerY + layer.y * printPx;
  const rotation = layer.rot ?? 0;
  const scale = layer.scale ?? 1;
  const draggable = !layer.locked;

  const commitDrag = (node: Konva.Node) => {
    if (!onChange) return;
    onChange(layer.id, {
      x: (node.x() - centerX) / printPx,
      y: (node.y() - centerY) / printPx,
    });
  };
  const commitTransform = (node: Konva.Node) => {
    if (!onChange) return;
    const newScale = node.scaleX();
    node.scaleY(newScale); // keep uniform
    onChange(layer.id, {
      x: (node.x() - centerX) / printPx,
      y: (node.y() - centerY) / printPx,
      rot: node.rotation(),
      scale: newScale,
    });
  };
  const handlers = {
    draggable,
    onMouseDown: (e: Konva.KonvaEventObject<MouseEvent>) => { e.cancelBubble = true; onSelect(); },
    onDragEnd:   (e: Konva.KonvaEventObject<DragEvent>) => commitDrag(e.target),
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => commitTransform(e.target),
  };

  if (layer.type === "text") {
    const fontFamily = FONT_FAMILY[layer.font] || "sans-serif";
    const text = fontFamily.includes("Caveat") ? layer.text : layer.text.toUpperCase();
    const boxFrac = layer.boxWidth ?? 2.0;
    const BOX_PX = boxFrac * printPx;
    const fontSizePx = layer.size * printPx;

    // Live wrap: convert Group scaleX into a new Text width imperatively.
    const onLiveTransform = (e: Konva.KonvaEventObject<Event>) => {
      const group = e.target as Konva.Group;
      const txt = group.findOne<Konva.Text>("Text");
      if (!txt) return;
      const sx = group.scaleX();
      const newW = Math.max(40, txt.width() * sx);
      txt.width(newW);
      txt.offsetX(newW / 2);
      group.scaleX(1);
      group.scaleY(1);
    };
    const commitTextTransform = (e: Konva.KonvaEventObject<Event>) => {
      if (!onChange) return;
      const group = e.target as Konva.Group;
      const txt = group.findOne<Konva.Text>("Text");
      onChange(layer.id, {
        x: (group.x() - centerX) / printPx,
        y: (group.y() - centerY) / printPx,
        rot: group.rotation(),
        boxWidth: txt ? txt.width() / printPx : boxFrac,
      });
    };
    return (
      <Group
        ref={(n) => registerRef(layer.id, n)}
        x={x} y={y} rotation={rotation} scaleX={scale} scaleY={scale}
        draggable={draggable}
        onMouseDown={(e) => { e.cancelBubble = true; onSelect(); }}
        onDragEnd={(e) => commitDrag(e.target)}
        onTransform={onLiveTransform}
        onTransformEnd={commitTextTransform}
      >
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
    return (
      <KonvaImageLayer
        src={layer.src}
        x={x} y={y} rotation={rotation} scale={scale}
        printPx={printPx}
        registerRef={(n) => registerRef(layer.id, n)}
        handlers={handlers}
      />
    );
  }

  if (layer.type === "shape") {
    const c = layer.color;
    // Reference shape sizes as fractions of the print area (so they scale
    // with the canvas just like text). Star outer radius 6 %, line 30 % long.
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
      <Group
        ref={(n) => registerRef(layer.id, n)}
        x={x} y={y} rotation={rotation} scaleX={scale} scaleY={scale}
        {...handlers}
      >
        {inner}
      </Group>
    );
  }
  return null;
}

function KonvaImageLayer({
  src, x, y, rotation, scale, printPx, registerRef, handlers,
}: {
  src: string;
  x: number; y: number; rotation: number; scale: number;
  printPx: number;
  registerRef: (n: Konva.Node | null) => void;
  handlers: {
    draggable: boolean;
    onMouseDown: (e: Konva.KonvaEventObject<MouseEvent>) => void;
    onDragEnd:   (e: Konva.KonvaEventObject<DragEvent>) => void;
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => void;
  };
}) {
  const img = useImage(src);
  if (!img) return null;
  // Default image footprint ~22.5 % of the print area on its longer edge,
  // then preserve aspect ratio on the other axis.
  const naturalAspect = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
  const longSide = 0.225 * printPx;
  const w = naturalAspect >= 1 ? longSide : longSide * naturalAspect;
  const h = naturalAspect >= 1 ? longSide / naturalAspect : longSide;
  return (
    <Group
      ref={registerRef}
      x={x} y={y} rotation={rotation} scaleX={scale} scaleY={scale}
      {...handlers}
    >
      <KImage image={img} width={w} height={h} offsetX={w / 2} offsetY={h / 2}/>
    </Group>
  );
}

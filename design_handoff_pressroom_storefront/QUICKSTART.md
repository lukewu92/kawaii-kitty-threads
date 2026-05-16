# Quick-start: implementing this design

This is a 5-minute summary for an engineer about to start. Read README.md for full specs.

## 1. Set up the project

```bash
# Recommended stack — adjust to your codebase
npx create-next-app@latest pressroom --typescript --tailwind --app
cd pressroom
npm install zustand @tanstack/react-query react-hook-form zod fabric
```

For commerce backend, pick one:
- **Shopify:** `npm install @shopify/hydrogen-react @shopify/storefront-api-client`
- **Medusa:** `npm install @medusajs/medusa-js`

For print-on-demand fulfillment:
- **Printful:** REST API (no SDK needed, use fetch). Get an API key from Printful Dashboard.

## 2. Port the design tokens first

Open `design_files/styles.css` and copy the `:root` block into your token system.

### Tailwind config example

```js
// tailwind.config.js
export default {
  theme: {
    extend: {
      colors: {
        brand: 'var(--brand)',
        ink: 'var(--ink)',
        paper: 'var(--paper)',
        'paper-2': 'var(--paper-2)',
        muted: 'var(--muted)',
      },
      fontFamily: {
        display: ['var(--f-display)'],
        sans:    ['var(--f-body)'],
        mono:    ['var(--f-mono)'],
      },
      borderWidth: {
        hairline: '1.5px',
        heavy:    '2.5px',
      },
      boxShadow: {
        // "Streetwear hard shadow" — solid offset, no blur
        offset:    '2px 2px 0 var(--ink)',
        'offset-hover': '3px 3px 0 var(--ink)',
        'offset-card':  '4px 4px 0 var(--ink)',
      },
    },
  },
};
```

Then in `app/globals.css`, define the CSS variables (copy from `styles.css` `:root` block).

## 3. Load fonts

```tsx
// app/layout.tsx
import { Anton, Archivo, JetBrains_Mono } from 'next/font/google';

const anton = Anton({ subsets: ['latin'], weight: '400', variable: '--f-display' });
const archivo = Archivo({ subsets: ['latin'], variable: '--f-body' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--f-mono' });

export default function RootLayout({ children }) {
  return (
    <html className={`${anton.variable} ${archivo.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

## 4. Build screens in this order

1. **Layout / Header / Footer** — get the chrome right first, all other screens compose into it
2. **Home** — establishes typography rhythm; the marquee + grain texture are signature elements
3. **Catalog** — implements filtering patterns you'll reuse
4. **PDP** — straightforward; mostly layout + state for color/size/qty
5. **Cart** — easy if backend is connected
6. **Customizer** — save for last, ~40% of the project effort lives here

## 5. Customizer implementation notes

Use **Fabric.js** for the canvas. Skeleton:

```tsx
// app/studio/page.tsx (client component)
'use client';
import { fabric } from 'fabric';
import { useEffect, useRef } from 'react';

export default function StudioPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<fabric.Canvas | null>(null);

  useEffect(() => {
    const canvas = new fabric.Canvas(canvasRef.current, {
      width: 540, height: 675,           // 4:5 aspect, matches design
      backgroundColor: 'transparent',
      preserveObjectStacking: true,
    });
    fabricRef.current = canvas;

    // Add print-area boundary (non-interactive, just visual)
    canvas.add(new fabric.Rect({
      left: 80, top: 200, width: 380, height: 380,
      fill: 'transparent',
      stroke: '#FF4A1C',
      strokeDashArray: [6, 4],
      selectable: false, evented: false,
    }));

    return () => canvas.dispose();
  }, []);

  function addText(text: string) {
    const obj = new fabric.Text(text, {
      left: 270, top: 390,
      fontFamily: 'Anton',
      fontSize: 64,
      fill: '#A53B2E',
      originX: 'center', originY: 'center',
    });
    fabricRef.current!.add(obj).setActiveObject(obj);
  }

  return (
    <div className="grid grid-cols-[248px_1fr_320px] h-[calc(100vh-104px)]">
      <LeftToolPanel onAddText={addText} />
      <div className="relative bg-paper-2 grid place-items-center">
        <canvas ref={canvasRef} />
        {/* toolbar, view-toggle, etc */}
      </div>
      <RightPropertiesPanel canvas={fabricRef.current} />
    </div>
  );
}
```

**Per-view designs:** Keep three Fabric canvases (front/back/sleeve) and swap them in/out of the visible canvas element. Serialize via `canvas.toJSON()`.

**Export for printing:**
```ts
const dataUrl = canvas.toDataURL({
  format: 'png',
  multiplier: 4500 / 540,  // upscale 540px design canvas to 4500px production
  quality: 1,
});
// POST to your backend; backend forwards to Printful with the variant SKU.
```

**Inline text editing:** Fabric's `IText` class is already double-click-to-edit. Use it instead of `Text`.

**Share link:** Serialize `canvas.toJSON()` for all three views + product/color state, base64-encode, append to URL.

## 6. Don't forget

- Skip the runtime "Tweaks" panel in production — convert those choices into build-time configuration (env vars or a `brand.config.ts` file). Tweaks was a *design-tool* feature, not a *user* feature.
- Replace the SVG `<Garment>` placeholders with real product photography. The print area positions in the design (`top: 40%` for tees, `30%` for caps, `44%` for mugs) should match where the print actually lands on the photo.
- Optimize the grain overlay — at 1920×1080+ it can be expensive. Consider serving it as a static image, not inline SVG, and lazy-load it.
- Test the customizer on tablet — the stacked layout (canvas → left → right) is critical for mobile commerce.

## 7. Acceptance criteria

A user should be able to:
- Land on home, click "Start Designing," and reach the customizer in ≤2 clicks
- From a template, type their own text into the design and reach checkout in ≤4 clicks
- Share a design URL that perfectly reproduces the design on someone else's browser
- See their custom design rendered on the garment photo in the cart and order confirmation
- Receive a high-resolution print-ready PNG export of just the print area (not the garment) at the print-on-demand fulfillment partner

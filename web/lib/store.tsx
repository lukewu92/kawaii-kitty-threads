"use client";
import { useEffect } from "react";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";
import type { CartItem } from "./data";

// ── Cart store (persisted) ──────────────────────────────────────────────
type NewCartItem = Omit<CartItem, "id"> & { id?: string };
type CartStore = {
  cart: CartItem[];
  addToCart: (item: NewCartItem) => string;          // returns the new item id
  updateCartItem: (id: string, item: Omit<CartItem, "id">) => void;
  setCart: (cart: CartItem[]) => void;
  clearCart: () => void;
};

const newCartId = () =>
  (typeof crypto !== "undefined" && "randomUUID" in crypto)
    ? crypto.randomUUID()
    : `ci_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      cart: [],
      addToCart: (item) => {
        const id = item.id ?? newCartId();
        set((s) => ({ cart: [...s.cart, { ...item, id }] }));
        return id;
      },
      updateCartItem: (id, item) =>
        set((s) => ({ cart: s.cart.map(ci => ci.id === id ? { ...item, id } : ci) })),
      setCart: (cart) => set({ cart }),
      clearCart: () => set({ cart: [] }),
    }),
    {
      name: "pressroom.cart",
      storage: createJSONStorage(() => localStorage),
      // Skip auto-rehydration; we trigger it from <StoreHydrate/> after mount
      // so initial server HTML and first client render agree.
      skipHydration: true,
      // Backfill ids on legacy persisted carts and normalize the design shape.
      onRehydrateStorage: () => (state) => {
        if (!state?.cart) return;
        state.cart = state.cart.map((ci) => ({
          ...ci,
          id: ci.id ?? newCartId(),
        }));
      },
    },
  ),
);

// ── Tweaks store (persisted) ────────────────────────────────────────────
export const TWEAK_DEFAULTS = {
  brand: "#FF4A1C",
  paperTone: "warm",
  dark: false,
  fontPairing: "anton-archivo",
  layout: "Default",
  brandName: "PRESSROOM",
  brandSuffix: "CO.",
  showGrain: true,
};
export type Tweaks = typeof TWEAK_DEFAULTS;

type TweaksStore = {
  tweaks: Tweaks;
  setTweak: (keyOrEdits: keyof Tweaks | Partial<Tweaks>, val?: unknown) => void;
};

export const useTweaksStore = create<TweaksStore>()(
  persist(
    (set) => ({
      tweaks: TWEAK_DEFAULTS,
      setTweak: (keyOrEdits, val) => {
        const edits = typeof keyOrEdits === "object" && keyOrEdits !== null
          ? (keyOrEdits as Partial<Tweaks>)
          : ({ [keyOrEdits as string]: val } as Partial<Tweaks>);
        set((s) => ({ tweaks: { ...s.tweaks, ...edits } }));
        if (typeof window !== "undefined") {
          try { window.parent.postMessage({ type: "__edit_mode_set_keys", edits }, "*"); } catch {}
          window.dispatchEvent(new CustomEvent("tweakchange", { detail: edits }));
        }
      },
    }),
    {
      name: "pressroom.tweaks",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    },
  ),
);

// ── Backward-compat hooks (same shape as the old context API) ───────────
export function useCart() {
  return useCartStore(useShallow((s) => ({
    cart: s.cart,
    addToCart: s.addToCart,
    updateCartItem: s.updateCartItem,
    setCart: s.setCart,
    clearCart: s.clearCart,
  })));
}

export function useTweaks() {
  return useTweaksStore(useShallow((s) => ({
    tweaks: s.tweaks,
    setTweak: s.setTweak,
  })));
}

// ── Side effects + rehydration host ─────────────────────────────────────
// Mounted once at the app root. Rehydrates persisted stores after mount
// (avoiding SSR/CSR mismatch) and reapplies tweak side effects whenever
// the tweaks state changes.
const PAPER_TONES: Record<string, { paper: string; paper2: string; ink: string }> = {
  warm:    { paper: "#F2EBDC", paper2: "#E8DEC6", ink: "#14110D" },
  cool:    { paper: "#ECEEEF", paper2: "#DEE2E4", ink: "#0E1218" },
  neutral: { paper: "#EFEDE8", paper2: "#E2DFDA", ink: "#15140F" },
  bone:    { paper: "#F5F1E8", paper2: "#E9E3D2", ink: "#1A1814" },
};
const FONT_PAIRINGS: Record<string, { display: string; body: string; mono: string }> = {
  "anton-archivo":  { display: "'Anton', Impact, sans-serif",           body: "'Archivo', Helvetica, sans-serif",   mono: "'JetBrains Mono', monospace" },
  "bebas-space":    { display: "'Bebas Neue', Impact, sans-serif",       body: "'Space Grotesk', sans-serif",        mono: "'IBM Plex Mono', monospace" },
  "oswald-inter":   { display: "'Oswald', Impact, sans-serif",           body: "'Manrope', sans-serif",              mono: "'JetBrains Mono', monospace" },
  "archivo-black":  { display: "'Archivo Black', Impact, sans-serif",    body: "'Archivo', sans-serif",              mono: "'IBM Plex Mono', monospace" },
};

export function StoreHydrate() {
  const tweaks = useTweaksStore((s) => s.tweaks);

  useEffect(() => {
    useCartStore.persist.rehydrate();
    useTweaksStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty("--brand", tweaks.brand);
    const tone = PAPER_TONES[tweaks.paperTone] || PAPER_TONES.warm;
    if (!tweaks.dark) {
      r.style.setProperty("--paper", tone.paper);
      r.style.setProperty("--paper-2", tone.paper2);
      r.style.setProperty("--ink", tone.ink);
    }
    r.dataset.dark = tweaks.dark ? "true" : "false";
    const pair = FONT_PAIRINGS[tweaks.fontPairing] || FONT_PAIRINGS["anton-archivo"];
    r.style.setProperty("--f-display", pair.display);
    r.style.setProperty("--f-body", pair.body);
    r.style.setProperty("--f-mono", pair.mono);
  }, [tweaks]);

  useEffect(() => {
    const styleId = "grain-toggle";
    if (!tweaks.showGrain) {
      document.documentElement.style.setProperty("--grain-opacity", "0");
      let style = document.getElementById(styleId) as HTMLStyleElement | null;
      if (!style) {
        style = document.createElement("style");
        style.id = styleId;
        document.head.appendChild(style);
      }
      style.textContent = "body::before { display: none; }";
    } else {
      const style = document.getElementById(styleId);
      if (style) style.textContent = "";
    }
  }, [tweaks.showGrain]);

  return null;
}

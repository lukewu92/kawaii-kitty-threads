"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabase } from "./supabase";
import {
  CATEGORIES as STATIC_CATEGORIES,
  PRODUCTS as STATIC_PRODUCTS,
  TEMPLATES as STATIC_TEMPLATES,
  REVIEWS as STATIC_REVIEWS,
  GARMENT_VIEWS as STATIC_GARMENT_VIEWS,
  PRINT_SIZE_TIERS as STATIC_TIERS,
} from "./data";
import type { Category, Product, Template, Review, Layer, ViewKey, GarmentView, PrintSizeTier } from "./data";

const ORDER = "sort_order";

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: ["categories"],
    initialData: STATIC_CATEGORIES,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_CATEGORIES;
      // Pull category rows plus the count of joined products.
      const { data, error } = await sb
        .from("categories")
        .select("id, name, blurb, sort_order, product_categories(count)")
        .order(ORDER);
      if (error) throw error;
      type Row = {
        id: string; name: string; blurb: string; sort_order: number;
        product_categories: { count: number }[];
      };
      return (data as Row[]).map((row, i) => ({
        id: row.id,
        name: row.name,
        blurb: row.blurb,
        sort_order: row.sort_order,
        count: row.product_categories?.[0]?.count ?? 0,
        num: pad2(i + 1),
      }));
    },
  });
}

export function useProducts() {
  return useQuery<Product[]>({
    queryKey: ["products"],
    initialData: STATIC_PRODUCTS,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_PRODUCTS;
      const { data, error } = await sb
        .from("products")
        .select("*, product_categories(category_id, is_primary, sort_order)")
        .order(ORDER);
      if (error) throw error;
      type Row = Omit<Product, "categories" | "primary_category"> & {
        product_categories: { category_id: string; is_primary: boolean; sort_order: number }[];
      };
      return (data as Row[]).map(({ product_categories: pcs, ...rest }) => {
        const sorted = [...(pcs || [])].sort((a, b) => {
          if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1;
          return a.sort_order - b.sort_order;
        });
        return {
          ...rest,
          categories: sorted.map(pc => pc.category_id),
          primary_category: sorted[0]?.category_id ?? "",
        } as Product;
      });
    },
  });
}

export function useTemplates() {
  return useQuery<Template[]>({
    queryKey: ["templates"],
    initialData: STATIC_TEMPLATES,
    // Treat the bundled fallback as stale so the first mount always fetches
    // and admin edits propagate to the storefront on next page load.
    initialDataUpdatedAt: 0,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_TEMPLATES;
      const { data, error } = await sb
        .from("templates")
        .select("id, name, vibe, color, art, target_view, layers, sort_order")
        .order(ORDER);
      if (error) throw error;
      return data as Template[];
    },
  });
}

// Geometry source of truth: positions and cm dimensions for every (garment,
// view) pair. Read by Garment, CustomizerCanvas, TemplatePreview so they all
// agree on where the print area lives. Rarely changes; cached for 5 min.
export function useGarmentViews() {
  return useQuery<GarmentView[]>({
    queryKey: ["garment_views"],
    initialData: STATIC_GARMENT_VIEWS,
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_GARMENT_VIEWS;
      const { data, error } = await sb
        .from("garment_views")
        .select("garment_id, view_key, label, sort_order, print_top_pct, print_width_pct, print_width_cm, print_height_cm")
        .order("garment_id")
        .order("sort_order");
      if (error) throw error;
      return data as GarmentView[];
    },
  });
}

export function usePrintSizeTiers(method: string = "dtf") {
  return useQuery<PrintSizeTier[]>({
    queryKey: ["print_size_tiers", method],
    initialData: STATIC_TIERS.filter(t => t.method === method),
    initialDataUpdatedAt: 0,
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_TIERS.filter(t => t.method === method);
      const { data, error } = await sb
        .from("print_size_tiers")
        .select("id, method, label, max_w_cm, max_h_cm, price_cents, sort_order")
        .eq("method", method)
        .order("sort_order");
      if (error) throw error;
      return data as PrintSizeTier[];
    },
  });
}

export function useReviews() {
  return useQuery<Review[]>({
    queryKey: ["reviews"],
    initialData: STATIC_REVIEWS,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_REVIEWS;
      const { data, error } = await sb.from("reviews").select("*").order(ORDER);
      if (error) throw error;
      return data as Review[];
    },
  });
}

// ── Anonymous session id (per-browser, persisted in localStorage) ──
const SESSION_KEY = "pressroom.session_id";

export function getSessionId(): string | null {
  if (typeof window === "undefined") return null;
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = (window.crypto && "randomUUID" in window.crypto
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`);
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export type CustomizerState = {
  product_id: string | null;
  garment_color: string | null;
  view: ViewKey;
  layers_by_view: Record<ViewKey, Layer[]>;
};

export function useCustomizerSession() {
  return useQuery<CustomizerState | null>({
    queryKey: ["customizer_session"],
    queryFn: async () => {
      const sb = getSupabase();
      const id = getSessionId();
      if (!sb || !id) return null;
      const { data, error } = await sb
        .from("customizer_sessions")
        .select("product_id, garment_color, view, layers_by_view")
        .eq("session_id", id)
        .maybeSingle();
      if (error) throw error;
      return (data as CustomizerState) ?? null;
    },
    staleTime: Infinity,
  });
}

export function useSaveCustomizerSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (state: CustomizerState) => {
      const sb = getSupabase();
      const id = getSessionId();
      if (!sb || !id) return;
      const { error } = await sb.from("customizer_sessions").upsert({
        session_id: id,
        ...state,
        updated_at: new Date().toISOString(),
      });
      if (error) throw error;
    },
    onSuccess: (_d, state) => {
      qc.setQueryData(["customizer_session"], state);
    },
  });
}

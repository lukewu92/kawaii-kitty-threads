"use client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getSupabase } from "./supabase";
import {
  CATEGORIES as STATIC_CATEGORIES,
  PRODUCTS as STATIC_PRODUCTS,
  TEMPLATES as STATIC_TEMPLATES,
  REVIEWS as STATIC_REVIEWS,
} from "./data";
import type { Category, Product, Template, Review, Layer, ViewKey } from "./data";

const ORDER = "sort_order";

export function useCategories() {
  return useQuery<Category[]>({
    queryKey: ["categories"],
    initialData: STATIC_CATEGORIES,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_CATEGORIES;
      const { data, error } = await sb.from("categories").select("*").order(ORDER);
      if (error) throw error;
      return data as Category[];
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
      const { data, error } = await sb.from("products").select("*").order(ORDER);
      if (error) throw error;
      return data as Product[];
    },
  });
}

export function useTemplates() {
  return useQuery<Template[]>({
    queryKey: ["templates"],
    initialData: STATIC_TEMPLATES,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return STATIC_TEMPLATES;
      const { data, error } = await sb.from("templates").select("*").order(ORDER);
      if (error) throw error;
      return data as Template[];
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

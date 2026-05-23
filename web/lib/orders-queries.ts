"use client";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { getSupabase } from "./supabase";

export type Order = {
  id: string;
  session_id: string | null;
  stripe_session_id: string | null;
  status: string;
  email: string | null;
  name: string | null;
  shipping: { name?: string | null; address?: { line1?: string; line2?: string; city?: string; state?: string; postal_code?: string; country?: string } } | null;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  currency: string;
  tracking_number: string | null;
  tracking_carrier: string | null;
  prepared_at: string | null;
  dispatched_at: string | null;
  completed_at: string | null;
  paid_at: string | null;
  created_at: string;
};

export type OrderItem = {
  id: number;
  order_id: string;
  product_id: string;
  product_name: string;
  garment: string;
  color: string;
  size: string;
  qty: number;
  custom: boolean;
  design: Record<string, unknown> | null;
  blank_price_cents: number;
  design_price_cents: number;
  line_total_cents: number;
  sort_order: number;
};

export function useOrders(status?: string) {
  return useQuery<Order[]>({
    queryKey: ["orders", status ?? "all"],
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb) return [];
      let q = sb.from("orders").select("*").order("created_at", { ascending: false });
      if (status) q = q.eq("status", status);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Order[];
    },
    staleTime: 30_000,
  });
}

export function useOrder(id: string | undefined) {
  return useQuery<{ order: Order; items: OrderItem[] } | null>({
    queryKey: ["order", id],
    enabled: !!id,
    queryFn: async () => {
      const sb = getSupabase();
      if (!sb || !id) return null;
      const { data: order, error: oErr } = await sb.from("orders").select("*").eq("id", id).maybeSingle();
      if (oErr) throw oErr;
      if (!order) return null;
      const { data: items, error: iErr } = await sb.from("order_items").select("*").eq("order_id", id).order("sort_order");
      if (iErr) throw iErr;
      return { order: order as Order, items: (items ?? []) as OrderItem[] };
    },
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const sb = getSupabase();
      if (!sb) throw new Error("No supabase");
      const { error } = await sb.from("orders").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["order"] });
    },
  });
}

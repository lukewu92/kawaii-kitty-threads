import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseAdmin } from "./supabase-server";

// Verifies the request bearer token belongs to an admin user.
// Used by all admin API routes that mutate orders.
export async function requireAdmin(req: NextRequest): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return { ok: false, status: 500, error: "Supabase env missing" };

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) return { ok: false, status: 401, error: "Missing auth token" };

  // Validate the token by asking Supabase who it belongs to.
  const sb = createClient(url, anon, { global: { headers: { Authorization: `Bearer ${token}` } } });
  const { data: { user }, error } = await sb.auth.getUser();
  if (error || !user) return { ok: false, status: 401, error: "Invalid token" };

  // Check admin allowlist with service-role so we don't rely on RLS gymnastics.
  const admin = getSupabaseAdmin();
  const { data: row } = await admin.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!row) return { ok: false, status: 403, error: "Not an admin" };
  return { ok: true };
}

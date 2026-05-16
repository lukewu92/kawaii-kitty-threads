"use client";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "./supabase";

const SESSION_KEY = ["auth", "session"];
const ADMIN_KEY = (uid?: string) => ["auth", "is_admin", uid ?? null];

export function useAuthSession() {
  const sb = getSupabase();
  const qc = useQueryClient();

  // Sync to Supabase's auth state changes so login/logout updates the cache
  // without a manual refetch.
  useEffect(() => {
    if (!sb) return;
    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      qc.setQueryData(SESSION_KEY, session);
      qc.invalidateQueries({ queryKey: ["auth", "is_admin"] });
    });
    return () => sub.subscription.unsubscribe();
  }, [sb, qc]);

  return useQuery<Session | null>({
    queryKey: SESSION_KEY,
    queryFn: async () => {
      if (!sb) return null;
      const { data: { session } } = await sb.auth.getSession();
      return session;
    },
    staleTime: 30_000,
  });
}

export function useIsAdmin() {
  const sb = getSupabase();
  const { data: session } = useAuthSession();
  return useQuery<boolean>({
    queryKey: ADMIN_KEY(session?.user?.id),
    enabled: !!session?.user,
    queryFn: async () => {
      if (!sb) return false;
      const { data, error } = await sb.rpc("is_admin");
      if (error) return false;
      return data === true;
    },
    staleTime: 60_000,
  });
}

export async function signOut() {
  const sb = getSupabase();
  if (sb) await sb.auth.signOut();
}

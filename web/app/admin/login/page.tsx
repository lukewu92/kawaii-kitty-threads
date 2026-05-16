"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const sb = getSupabase();
    if (!sb) { setError("Supabase client not configured."); setSubmitting(false); return; }
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { setError(error.message); setSubmitting(false); return; }
    router.replace("/admin");
  }

  return (
    <div className="container" style={{ maxWidth: 380, paddingTop: 80, paddingBottom: 80 }}>
      <div className="eyebrow mb-2">// ADMIN · SIGN IN</div>
      <h1 className="display" style={{ fontSize: 48, margin: "0 0 24px", lineHeight: 1 }}>STUDIO ACCESS</h1>
      <form onSubmit={onSubmit} style={{ display: "grid", gap: 12 }}>
        <input
          className="input"
          type="email"
          placeholder="you@studio"
          value={email}
          autoComplete="email"
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          className="input"
          type="password"
          placeholder="password"
          value={password}
          autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && (
          <div className="mono" style={{ color: "var(--brand)", fontSize: 12 }}>{error}</div>
        )}
        <button className="btn btn--primary btn--lg full" style={{ justifyContent: "center" }} disabled={submitting}>
          {submitting ? "SIGNING IN…" : "SIGN IN →"}
        </button>
      </form>
    </div>
  );
}

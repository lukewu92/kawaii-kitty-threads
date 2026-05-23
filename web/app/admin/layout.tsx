"use client";
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuthSession, useIsAdmin, signOut } from "@/lib/auth";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";

  const { data: session, isLoading: sLoading } = useAuthSession();
  const { data: isAdmin, isLoading: aLoading } = useIsAdmin();

  useEffect(() => {
    if (isLoginPage) return;
    if (sLoading) return;
    if (!session) router.replace("/admin/login");
  }, [isLoginPage, sLoading, session, router]);

  // Login route renders standalone (no admin chrome, no gate).
  if (isLoginPage) return <>{children}</>;

  if (sLoading || (session && aLoading)) {
    return <div style={{ padding: 40, fontFamily: "var(--f-mono)" }}>Loading…</div>;
  }
  if (!session) return null; // mid-redirect
  if (!isAdmin) {
    return (
      <div style={{ padding: 40, fontFamily: "var(--f-mono)" }}>
        <p>You're signed in but not authorized.</p>
        <button className="btn btn--sm" style={{ marginTop: 12 }} onClick={() => signOut()}>SIGN OUT</button>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header" style={{ background: "var(--ink)", color: "var(--paper)" }}>
        <div className="container">
          <div className="header__inner">
            <nav className="header__nav">
              <Link href="/admin" style={{ color: "var(--paper)" }}>DASHBOARD</Link>
              <Link href="/admin/orders" style={{ color: "var(--paper)" }}>ORDERS</Link>
              <Link href="/admin/templates" style={{ color: "var(--paper)" }}>TEMPLATES</Link>
            </nav>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span className="mono" style={{ opacity: 0.7 }}>{session.user.email}</span>
              <button className="btn btn--sm" onClick={() => signOut()}>SIGN OUT</button>
            </div>
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}

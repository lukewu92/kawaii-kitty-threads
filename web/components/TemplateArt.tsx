import React from "react";
import type { TemplateArtKind } from "@/lib/data";

type Props = { kind: TemplateArtKind; color?: string; size?: number };

export function TemplateArt({ kind, color = "#A53B2E", size = 1 }: Props) {
  const wrap = (children: React.ReactNode, rotate = -3) => (
    <div style={{
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "var(--f-display)",
      color,
      transform: `rotate(${rotate}deg) scale(${size})`,
      textAlign: "center",
      lineHeight: 0.85,
    }}>{children}</div>
  );

  switch (kind) {
    case "delivery":
      return wrap(
        <div>
          <div style={{ fontSize: "36px", letterSpacing: "0.02em" }}>LOCAL</div>
          <div style={{ fontSize: "60px", letterSpacing: "0.01em" }}>DELIVERY</div>
          <div style={{ fontSize: "12px", fontFamily: "var(--f-mono)", letterSpacing: "0.2em", marginTop: 6 }}>EST. 2024 / NO. 7</div>
        </div>
      );
    case "garage":
      return wrap(
        <div style={{ border: `3px solid ${color}`, padding: "8px 16px", transform: "rotate(2deg)" }}>
          <div style={{ fontSize: "28px" }}>GARAGE</div>
          <div style={{ fontSize: "48px" }}>SALE</div>
        </div>,
        -4
      );
    case "sunset":
      return (
        <div style={{ width: "70%", aspectRatio: "1/1", position: "relative", transform: "rotate(-2deg)" }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: "999px", background: color, opacity: 0.9 }}/>
          <div style={{ position: "absolute", inset: "20% 0 0 0", background: "var(--paper-2)", height: "30%" }}/>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: "20%", textAlign: "center", fontFamily: "var(--f-display)", fontSize: 30, color: "var(--ink)" }}>SUNSET</div>
        </div>
      );
    case "cat":
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", transform: "rotate(-3deg)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/brand-logo.png" style={{ width: 90, height: 90, filter: color === "#F2EBDC" ? "invert(1)" : "none" }} alt=""/>
          <div style={{ fontFamily: "var(--f-display)", fontSize: 22, color, marginTop: 4 }}>CAT CLUB</div>
        </div>
      );
    case "numeric":
      return wrap(
        <div>
          <div style={{ fontSize: 14, fontFamily: "var(--f-mono)", letterSpacing: "0.3em", color: "var(--ink)" }}>WORKSHOP</div>
          <div style={{ fontSize: 100, color }}>07</div>
          <div style={{ fontSize: 14, fontFamily: "var(--f-mono)", letterSpacing: "0.3em", color: "var(--ink)" }}>/ EST 2024</div>
        </div>,
        -2
      );
    case "gift":
      return wrap(
        <div>
          <div style={{ fontSize: 16, fontFamily: "var(--f-mono)" }}>WORLD&apos;S</div>
          <div style={{ fontSize: 30 }}>BEST MOM</div>
          <div style={{ fontSize: 60, color }}>★</div>
        </div>,
        -3
      );
    case "diner":
      return wrap(
        <div>
          <div style={{ fontSize: 18, fontFamily: "var(--f-mono)", color: "var(--ink)" }}>— OPEN —</div>
          <div style={{ fontSize: 56, color }}>LATE</div>
          <div style={{ fontSize: 16, fontFamily: "var(--f-mono)", color: "var(--ink)" }}>24 HRS / DINER</div>
        </div>
      );
    case "stamp":
      return (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 16, transform: "rotate(-2deg)" }}>
          {["A+","No.7","★","NEW"].map((t,i)=>(
            <div key={i} style={{
              border: `2px dashed ${color}`,
              padding: 6,
              fontFamily: "var(--f-display)",
              fontSize: 20,
              color,
              textAlign: "center",
              borderRadius: 999,
            }}>{t}</div>
          ))}
        </div>
      );
    default:
      return null;
  }
}

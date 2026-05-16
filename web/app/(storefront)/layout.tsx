"use client";
import { usePathname } from "next/navigation";
import { TopBanner, Header, Footer } from "@/components/Chrome";
import { useTweaks } from "@/lib/store";
import {
  TweaksPanel, TweakSection, TweakColor, TweakRadio,
  TweakSelect, TweakText, TweakToggle,
} from "@/components/tweaks/TweaksPanel";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { tweaks, setTweak } = useTweaks();
  const hideFooter = pathname === "/customizer";

  return (
    <div className="app">
      <TopBanner/>
      <Header brandName={tweaks.brandName} brandSuffix={tweaks.brandSuffix}/>

      {children}

      {!hideFooter && <Footer brandName={tweaks.brandName} brandSuffix={tweaks.brandSuffix}/>}

      <TweaksPanel title="TWEAKS / BRAND">
        <TweakSection title="Brand">
          <TweakColor
            label="Brand color"
            value={tweaks.brand}
            onChange={(v) => setTweak("brand", v)}
            options={["#FF4A1C","#A53B2E","#1F1B16","#3B5A3F","#5A6F8B","#D9A441","#E84A5F","#2E7DBE"]}/>
          <TweakText label="Brand name"   value={tweaks.brandName}   onChange={(v) => setTweak("brandName", v.toUpperCase())}/>
          <TweakText label="Brand suffix" value={tweaks.brandSuffix} onChange={(v) => setTweak("brandSuffix", v.toUpperCase())}/>
        </TweakSection>
        <TweakSection title="Theme">
          <TweakSelect label="Paper tone" value={tweaks.paperTone} onChange={(v) => setTweak("paperTone", v)}
            options={[
              { value: "warm", label: "Warm Sand" },
              { value: "cool", label: "Cool Newsprint" },
              { value: "neutral", label: "Neutral" },
              { value: "bone", label: "Bone" },
            ]}/>
          <TweakToggle label="Dark mode"            value={tweaks.dark}      onChange={(v) => setTweak("dark", v)}/>
          <TweakToggle label="Paper grain texture"  value={tweaks.showGrain} onChange={(v) => setTweak("showGrain", v)}/>
        </TweakSection>
        <TweakSection title="Type">
          <TweakSelect label="Font pairing" value={tweaks.fontPairing} onChange={(v) => setTweak("fontPairing", v)}
            options={[
              { value: "anton-archivo",  label: "Anton + Archivo (default)" },
              { value: "bebas-space",    label: "Bebas + Space Grotesk" },
              { value: "oswald-inter",   label: "Oswald + Manrope" },
              { value: "archivo-black",  label: "Archivo Black + Archivo" },
            ]}/>
        </TweakSection>
        <TweakSection title="Catalog layout">
          <TweakRadio label="Grid density" value={tweaks.layout} onChange={(v) => setTweak("layout", v)}
            options={["Default", "Editorial", "Dense"]}/>
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useProducts, useTemplates } from "@/lib/queries";
import { useCart } from "@/lib/store";
import { CustomizerScreen } from "@/components/screens/CustomizerScreen";

function CustomizerInner() {
  const sp = useSearchParams();
  const productId  = sp.get("product");
  const templateId = sp.get("template");
  const editId     = sp.get("edit");
  const initialColor = sp.get("color") ?? undefined;
  const initialSize  = sp.get("size")  ?? undefined;
  const { data: products = [] }   = useProducts();
  const { data: templates = [] }  = useTemplates();
  const { cart } = useCart();
  const product  = productId  ? products.find(p => p.id === productId)   ?? null : null;
  const template = templateId ? templates.find(t => t.id === templateId) ?? null : null;
  const editItem = editId     ? cart.find(c => c.id === editId)          ?? null : null;

  // Key on editId so navigating from one cart item to another remounts the
  // customizer and re-hydrates from the new editItem cleanly.
  return (
    <CustomizerScreen
      key={editId ?? `${productId ?? ""}|${templateId ?? ""}`}
      initialProduct={product}
      initialTemplate={template}
      initialColor={initialColor}
      initialSize={initialSize}
      editItem={editItem}
    />
  );
}

export default function CustomizerPage() {
  return (
    <Suspense fallback={<div className="container" style={{ paddingTop: 40 }}>Loading…</div>}>
      <CustomizerInner />
    </Suspense>
  );
}

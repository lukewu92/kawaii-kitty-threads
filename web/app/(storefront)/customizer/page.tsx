"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useProducts, useTemplates } from "@/lib/queries";
import { CustomizerScreen } from "@/components/screens/CustomizerScreen";

function CustomizerInner() {
  const sp = useSearchParams();
  const productId = sp.get("product");
  const templateId = sp.get("template");
  const { data: products = [] } = useProducts();
  const { data: templates = [] } = useTemplates();
  const product  = productId  ? products.find(p => p.id === productId)  ?? null : null;
  const template = templateId ? templates.find(t => t.id === templateId) ?? null : null;

  return <CustomizerScreen initialProduct={product} initialTemplate={template} />;
}

export default function CustomizerPage() {
  return (
    <Suspense fallback={<div className="container" style={{ paddingTop: 40 }}>Loading…</div>}>
      <CustomizerInner />
    </Suspense>
  );
}

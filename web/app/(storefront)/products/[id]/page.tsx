"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useProducts } from "@/lib/queries";
import { ProductScreen } from "@/components/screens/ProductScreen";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: products = [], isLoading } = useProducts();
  const product = products.find(p => p.id === id);

  // If the id isn't a real product (e.g. stale URL), bounce back to the
  // catalog rather than render an empty page.
  useEffect(() => {
    if (!isLoading && !product) router.replace("/catalog");
  }, [isLoading, product, router]);

  if (!product) {
    return <div className="container container--wide" style={{ paddingTop: 60 }}>Loading…</div>;
  }
  return <ProductScreen product={product} />;
}

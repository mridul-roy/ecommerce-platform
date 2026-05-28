// frontend/src/app/products/[slug]/page.tsx
"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import { ImageGallery } from "@/components/products/ImageGallery";
import { ProductInfo } from "@/components/products/ProductInfo";
import { ProductTabs } from "@/components/products/ProductTabs";
import { RelatedProducts } from "@/components/products/RelatedProducts";
import { Breadcrumb } from "@/components/ui/Breadcrumb";

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();

  const { data, isLoading, error } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => {
      const res = await api.get(`/products/${slug}/`);
      return res.data.data;
    },
    enabled: !!slug,
  });

  const product = data?.product;
  const relatedProducts = data?.related_products || [];

  if (isLoading) return <ProductDetailSkeleton />;

  if (error || !product) {
    return (
      <div style={{
        minHeight: "60vh",
        display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        gap: "1rem", textAlign: "center",
      }}>
        <div style={{ fontSize: "3rem" }}>😞</div>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#FFFFFF" }}>
          Product Not Found
        </h2>
        <p style={{ color: "#71717A" }}>
          This product doesn't exist or has been removed.
        </p>
        <a href="/products" style={{
          padding: "0.75rem 1.5rem",
          background: "#FFD700", color: "#0A0A0A",
          borderRadius: "8px", fontWeight: 700,
          textDecoration: "none",
        }}>
          Browse Products
        </a>
      </div>
    );
  }

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    ...(product.category
      ? [{ label: product.category.name, href: `/products?category=${product.category.slug}` }]
      : []),
    { label: product.name },
  ];

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "1.5rem 1rem" }}>

        {/* Breadcrumb */}
        <Breadcrumb items={breadcrumbs} />

        {/* Main product section */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "2.5rem",
          marginTop: "1.5rem",
          marginBottom: "3rem",
        }}
          className="pd-grid"
        >
          {/* Left — Image gallery */}
          <ImageGallery
            images={product.images || []}
            productName={product.name}
          />

          {/* Right — Product info */}
          <ProductInfo product={product} />
        </div>

        {/* Tabs — Description, Specs, Reviews */}
        <ProductTabs product={product} />

        {/* Related products */}
        {relatedProducts.length > 0 && (
          <RelatedProducts products={relatedProducts} />
        )}
      </div>

      <style>{`
        .pd-grid { grid-template-columns: 1fr 1fr; }
        @media (max-width: 768px) {
          .pd-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}

// ── Skeleton ─────────────────────────────────────────────────
function ProductDetailSkeleton() {
  const sk = (w: string, h: string, r = "8px") => (
    <div style={{
      width: w, height: h, borderRadius: r,
      background: "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.04) 50%,#1a1a1a 100%)",
      backgroundSize: "200% 100%",
      animation: "pdshimmer 1.5s infinite",
    }} />
  );

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "1.5rem 1rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2.5rem", marginTop: "1.5rem" }} className="pd-grid">
          {/* Image skeleton */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            <div style={{ aspectRatio: "1/1", borderRadius: "16px", background: "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.04) 50%,#1a1a1a 100%)", backgroundSize: "200% 100%", animation: "pdshimmer 1.5s infinite" }} />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              {[1,2,3,4].map(i => <div key={i} style={{ width: "70px", height: "70px", borderRadius: "8px", background: "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.04) 50%,#1a1a1a 100%)", backgroundSize: "200% 100%", animation: "pdshimmer 1.5s infinite" }} />)}
            </div>
          </div>
          {/* Info skeleton */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {sk("30%", "16px")}
            {sk("85%", "32px")}
            {sk("60%", "28px")}
            {sk("40%", "20px")}
            {sk("100%", "80px")}
            {sk("100%", "52px")}
          </div>
        </div>
      </div>
      <style>{`
        .pd-grid { grid-template-columns: 1fr 1fr; }
        @media (max-width: 768px) { .pd-grid { grid-template-columns: 1fr !important; } }
        @keyframes pdshimmer { from{background-position:-200% 0} to{background-position:200% 0} }
      `}</style>
    </div>
  );
}


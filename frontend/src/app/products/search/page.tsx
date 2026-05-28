// frontend/src/app/products/search/page.tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import api from "@/services/api";
import { ProductCard } from "@/components/products/ProductCard";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";
import Link from "next/link";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  const { data, isLoading } = useQuery({
    queryKey: ["search", query],
    queryFn: async () => {
      if (!query.trim()) return { data: [], count: 0 };
      const res = await api.get(`/products/search/?q=${encodeURIComponent(query)}`);
      return res.data;
    },
    enabled: !!query,
  });

  const products = data?.data || data?.results || [];
  const count = data?.count || products.length;

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "2rem 1rem" }}>

        {/* Header */}
        <div style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <Search size={20} color="#FFD700" />
            <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#FFFFFF" }}>
              {query ? `Results for "${query}"` : "Search Products"}
            </h1>
          </div>
          {!isLoading && query && (
            <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
              {count > 0
                ? `Found ${count} product${count !== 1 ? "s" : ""}`
                : "No products found"}
            </p>
          )}
        </div>

        {/* Results */}
        {!query ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <Search size={48} color="#27272A" style={{ margin: "0 auto 1rem", display: "block" }} />
            <p style={{ color: "#71717A" }}>Enter a search term to find products</p>
          </div>
        ) : isLoading ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "1rem",
          }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: "center", padding: "4rem 0" }}>
            <p style={{ fontSize: "1.125rem", fontWeight: 600, color: "#FFFFFF", marginBottom: "0.5rem" }}>
              No results for "{query}"
            </p>
            <p style={{ color: "#71717A", marginBottom: "2rem" }}>
              Try different keywords or browse our categories
            </p>
            <Link href="/products" style={{
              padding: "0.75rem 1.5rem",
              background: "#FFD700", color: "#0A0A0A",
              borderRadius: "8px", fontWeight: 700,
              textDecoration: "none",
            }}>
              Browse All Products
            </Link>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
            gap: "1rem",
          }}>
            {products.map((product: any) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
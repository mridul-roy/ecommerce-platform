// frontend/src/app/products/page.tsx
"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import { ProductCard } from "@/components/products/ProductCard";
import ProductCardSkeleton from "@/components/products/ProductCardSkeleton";
import { FiltersSidebar } from "@/components/products/FiltersSidebar";
import { SortBar } from "@/components/products/SortBar";
import { ActiveFilters } from "@/components/products/ActiveFilters";
import { Pagination } from "@/components/products/Pagination";
import { EmptyState } from "@/components/products/EmptyState";

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Read all filters from URL
  const filters = {
    search:         searchParams.get("search") || "",
    category:       searchParams.get("category") || "",
    brand:          searchParams.get("brand") || "",
    min_price:      searchParams.get("min_price") || "",
    max_price:      searchParams.get("max_price") || "",
    is_featured:    searchParams.get("is_featured") || "",
    is_on_sale:     searchParams.get("is_on_sale") || "",
    is_new_arrival: searchParams.get("is_new_arrival") || "",
    is_hot_deal:    searchParams.get("is_hot_deal") || "",
    in_stock:       searchParams.get("in_stock") || "",
    ordering:       searchParams.get("ordering") || "-created_at",
    page:           searchParams.get("page") || "1",
  };

  // Build query string
  const buildQuery = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val) params.set(key, val);
    });
    return params.toString();
  };

  // Fetch products
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ["products", filters],
    queryFn: async () => {
      const res = await api.get(`/products/?${buildQuery()}`);
      return res.data;
    },
    placeholderData: (prev: any) => prev,  // React Query v5 replacement for keepPreviousData
  });

  // Fetch categories
  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/products/categories/");
      return res.data.data || [];
    },
  });

  // Fetch brands
  const { data: brandsData } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await api.get("/products/brands/");
      return res.data.data || [];
    },
  });

  const products = (data as any)?.results || [];
  const totalCount = (data as any)?.count || 0;
  const totalPages = Math.ceil(totalCount / 20);

  // Update a single URL param
  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key !== "page") params.set("page", "1");
    router.push(`/products?${params.toString()}`);
  };

  const clearAllFilters = () => router.push("/products");

  // Count active filters (exclude ordering and page)
  const activeFilterCount = [
    filters.category, filters.brand, filters.min_price,
    filters.max_price, filters.is_on_sale, filters.is_new_arrival,
    filters.is_hot_deal, filters.is_featured, filters.in_stock,
  ].filter(Boolean).length;

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "2rem 1rem" }}>

        {/* Page header */}
        <div style={{ marginBottom: "1.25rem" }}>
          <h1 style={{
            fontSize: "1.75rem", fontWeight: 800,
            color: "#FFFFFF", marginBottom: "0.25rem",
          }}>
            {filters.search
              ? `Search: "${filters.search}"`
              : filters.category
              ? filters.category.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
              : "All Products"}
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
            {isLoading ? "Loading..." : `${totalCount.toLocaleString()} products found`}
          </p>
        </div>

        {/* Active filter chips */}
        <ActiveFilters
          filters={filters}
          onRemove={updateFilter}
          onClearAll={clearAllFilters}
        />

        {/* Layout: sidebar + products */}
        <div style={{ display: "flex", gap: "1.5rem", alignItems: "flex-start" }}>

          {/* ── Sidebar ── */}
          <div style={{ width: "260px", flexShrink: 0 }} className="pl-sidebar">
            <FiltersSidebar
              filters={filters}
              categories={categoriesData || []}
              brands={brandsData || []}
              onFilterChange={updateFilter}
              onClearAll={clearAllFilters}
            />
          </div>

          {/* ── Products ── */}
          <div style={{ flex: 1, minWidth: 0 }}>

            <SortBar
              totalCount={totalCount}
              ordering={filters.ordering}
              viewMode={viewMode}
              onOrderingChange={(v) => updateFilter("ordering", v)}
              onViewModeChange={setViewMode}
              onMobileFilterOpen={() => setFiltersOpen(true)}
              activeFilterCount={activeFilterCount}
              isFetching={isFetching}
            />

            <div style={{ marginTop: "1rem" }}>
              {isLoading ? (
                <div style={{
                  display: "grid",
                  gridTemplateColumns: viewMode === "list"
                    ? "1fr"
                    : "repeat(auto-fill, minmax(190px, 1fr))",
                  gap: "1rem",
                }}>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <ProductCardSkeleton key={i} />
                  ))}
                </div>
              ) : products.length === 0 ? (
                <EmptyState
                  hasFilters={activeFilterCount > 0}
                  onClearFilters={clearAllFilters}
                />
              ) : (
                <div style={{
                  display: "grid",
                  gridTemplateColumns: viewMode === "list"
                    ? "1fr"
                    : "repeat(auto-fill, minmax(190px, 1fr))",
                  gap: "1rem",
                }}>
                  {products.map((product: any) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>

            {totalPages > 1 && (
              <Pagination
                currentPage={parseInt(filters.page)}
                totalPages={totalPages}
                onPageChange={(p) => updateFilter("page", String(p))}
              />
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <>
          <div
            onClick={() => setFiltersOpen(false)}
            style={{
              position: "fixed", inset: 0,
              background: "rgba(0,0,0,0.75)",
              zIndex: 55,
            }}
          />
          <div style={{
            position: "fixed", top: 0, left: 0, bottom: 0,
            width: "300px",
            background: "#111111",
            borderRight: "1px solid #27272A",
            zIndex: 60,
            overflowY: "auto",
            padding: "1.5rem",
            animation: "slide-in-left 0.3s ease",
          }}>
            <div style={{
              display: "flex", alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "1.5rem",
            }}>
              <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#FFFFFF" }}>
                Filters
              </h2>
              <button
                onClick={() => setFiltersOpen(false)}
                style={{
                  padding: "6px 10px",
                  background: "transparent",
                  border: "1px solid #27272A",
                  borderRadius: "6px",
                  cursor: "pointer",
                  color: "#A1A1AA",
                }}
              >
                ✕
              </button>
            </div>
            <FiltersSidebar
              filters={filters}
              categories={categoriesData || []}
              brands={brandsData || []}
              onFilterChange={(k, v) => { updateFilter(k, v); setFiltersOpen(false); }}
              onClearAll={() => { clearAllFilters(); setFiltersOpen(false); }}
            />
          </div>
        </>
      )}

      <style>{`
        .pl-sidebar { display: block; }
        @media (max-width: 768px) { .pl-sidebar { display: none !important; } }
        @keyframes slide-in-left { from{transform:translateX(-100%)} to{transform:translateX(0)} }
      `}</style>
    </div>
  );
}
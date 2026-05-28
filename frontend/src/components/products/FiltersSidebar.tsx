// frontend/src/components/products/FiltersSidebar.tsx
"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";

interface Filters {
  category: string;
  brand: string;
  min_price: string;
  max_price: string;
  is_on_sale: string;
  is_new_arrival: string;
  is_hot_deal: string;
  is_featured: string;
  in_stock: string;
  [key: string]: string;
}

interface Props {
  filters: Filters;
  categories: any[];
  brands: any[];
  onFilterChange: (key: string, value: string) => void;
  onClearAll: () => void;
}

function Section({
  title, children, defaultOpen = true,
}: {
  title: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: "1px solid #1F1F1F", paddingBottom: "1.25rem", marginBottom: "1.25rem" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          width: "100%", background: "transparent", border: "none",
          cursor: "pointer", marginBottom: open ? "0.875rem" : 0,
        }}
      >
        <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF" }}>
          {title}
        </span>
        {open
          ? <ChevronUp size={15} color="#71717A" />
          : <ChevronDown size={15} color="#71717A" />}
      </button>
      {open && children}
    </div>
  );
}

export function FiltersSidebar({
  filters, categories, brands, onFilterChange, onClearAll,
}: Props) {
  const [minPrice, setMinPrice] = useState(filters.min_price);
  const [maxPrice, setMaxPrice] = useState(filters.max_price);

  const hasActiveFilters = [
    filters.category, filters.brand, filters.min_price, filters.max_price,
    filters.is_on_sale, filters.is_new_arrival, filters.is_hot_deal,
    filters.is_featured, filters.in_stock,
  ].some(Boolean);

  const handlePriceApply = () => {
    onFilterChange("min_price", minPrice);
    onFilterChange("max_price", maxPrice);
  };

  const categoryList = categories.length > 0
    ? categories
    : [
        { name: "Gaming Mouse",  slug: "gaming-mouse" },
        { name: "Keyboards",     slug: "keyboards" },
        { name: "Headsets",      slug: "headsets" },
        { name: "Monitors",      slug: "monitors" },
        { name: "Mousepads",     slug: "mousepads" },
        { name: "Controllers",   slug: "controllers" },
      ];

  return (
    <div style={{
      background: "#111111",
      border: "1px solid #1F1F1F",
      borderRadius: "12px",
      padding: "1.25rem",
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "center",
        justifyContent: "space-between", marginBottom: "1.25rem",
      }}>
        <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF" }}>
          Filters
        </span>
        {hasActiveFilters && (
          <button
            onClick={onClearAll}
            style={{
              fontSize: "0.75rem", color: "#EF4444",
              background: "transparent", border: "none",
              cursor: "pointer", fontWeight: 600,
            }}
          >
            Clear all
          </button>
        )}
      </div>

      {/* ── Category ────────────────────────────────── */}
      <Section title="Category">
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          <button
            onClick={() => onFilterChange("category", "")}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "0.5rem 0.625rem",
              background: !filters.category ? "rgba(255,215,0,0.08)" : "transparent",
              border: `1px solid ${!filters.category ? "rgba(255,215,0,0.2)" : "transparent"}`,
              borderRadius: "6px",
              cursor: "pointer", textAlign: "left",
            }}
          >
            <span style={{ fontSize: "0.875rem", color: !filters.category ? "#FFD700" : "#A1A1AA", fontWeight: !filters.category ? 600 : 400 }}>
              All Categories
            </span>
          </button>
          {categoryList.map((cat: any) => (
            <button
              key={cat.slug}
              onClick={() => onFilterChange("category", cat.slug)}
              style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "0.5rem 0.625rem",
                background: filters.category === cat.slug ? "rgba(255,215,0,0.08)" : "transparent",
                border: `1px solid ${filters.category === cat.slug ? "rgba(255,215,0,0.2)" : "transparent"}`,
                borderRadius: "6px",
                cursor: "pointer", textAlign: "left",
              }}
            >
              <span style={{ fontSize: "0.875rem", color: filters.category === cat.slug ? "#FFD700" : "#A1A1AA", fontWeight: filters.category === cat.slug ? 600 : 400 }}>
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </Section>

      {/* ── Price Range ──────────────────────────────── */}
      <Section title="Price Range">
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "0.7rem", color: "#71717A", display: "block", marginBottom: "0.25rem" }}>
                Min (৳)
              </label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className="input"
                style={{ padding: "0.5rem 0.625rem", fontSize: "0.875rem" }}
              />
            </div>
            <span style={{ color: "#52525B", marginTop: "1.25rem" }}>—</span>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "0.7rem", color: "#71717A", display: "block", marginBottom: "0.25rem" }}>
                Max (৳)
              </label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="99999"
                className="input"
                style={{ padding: "0.5rem 0.625rem", fontSize: "0.875rem" }}
              />
            </div>
          </div>

          {/* Quick price presets */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.375rem" }}>
            {[
              { label: "Under ৳1k",  min: "",     max: "1000" },
              { label: "৳1k–3k",     min: "1000", max: "3000" },
              { label: "৳3k–8k",     min: "3000", max: "8000" },
              { label: "Above ৳8k",  min: "8000", max: "" },
            ].map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  setMinPrice(preset.min);
                  setMaxPrice(preset.max);
                  onFilterChange("min_price", preset.min);
                  onFilterChange("max_price", preset.max);
                }}
                style={{
                  padding: "0.25rem 0.625rem",
                  background: "#1A1A1A",
                  border: "1px solid #27272A",
                  borderRadius: "9999px",
                  fontSize: "0.75rem",
                  color: "#A1A1AA",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#FFD700";
                  e.currentTarget.style.color = "#FFD700";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#27272A";
                  e.currentTarget.style.color = "#A1A1AA";
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <button
            onClick={handlePriceApply}
            style={{
              padding: "0.5rem",
              background: "rgba(255,215,0,0.1)",
              border: "1px solid rgba(255,215,0,0.2)",
              borderRadius: "6px",
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: "#FFD700",
              cursor: "pointer",
            }}
          >
            Apply Price
          </button>
        </div>
      </Section>

      {/* ── Brand ───────────────────────────────────── */}
      <Section title="Brand">
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem", maxHeight: "200px", overflowY: "auto" }} className="no-scrollbar">
          {brands.map((brand: any) => (
            <button
              key={brand.slug}
              onClick={() => onFilterChange("brand", filters.brand === brand.slug ? "" : brand.slug)}
              style={{
                display: "flex", alignItems: "center", gap: "0.5rem",
                padding: "0.5rem 0.625rem",
                background: filters.brand === brand.slug ? "rgba(255,215,0,0.08)" : "transparent",
                border: `1px solid ${filters.brand === brand.slug ? "rgba(255,215,0,0.2)" : "transparent"}`,
                borderRadius: "6px",
                cursor: "pointer", textAlign: "left",
              }}
            >
              <div style={{
                width: "16px", height: "16px",
                borderRadius: "3px",
                border: `2px solid ${filters.brand === brand.slug ? "#FFD700" : "#3F3F46"}`,
                background: filters.brand === brand.slug ? "#FFD700" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                {filters.brand === brand.slug && (
                  <span style={{ fontSize: "10px", color: "#0A0A0A", fontWeight: 900 }}>✓</span>
                )}
              </div>
              <span style={{ fontSize: "0.875rem", color: filters.brand === brand.slug ? "#FFD700" : "#A1A1AA" }}>
                {brand.name}
              </span>
            </button>
          ))}
        </div>
      </Section>

      {/* ── Product Type ─────────────────────────────── */}
      <Section title="Product Type">
        <div style={{ display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          {[
            { key: "is_on_sale",     label: "🏷️ On Sale" },
            { key: "is_new_arrival", label: "✨ New Arrivals" },
            { key: "is_hot_deal",    label: "🔥 Hot Deals" },
            { key: "is_featured",    label: "⭐ Featured" },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => onFilterChange(item.key, filters[item.key] === "true" ? "" : "true")}
              style={{
                display: "flex", alignItems: "center", gap: "0.5rem",
                padding: "0.5rem 0.625rem",
                background: filters[item.key] === "true" ? "rgba(255,215,0,0.08)" : "transparent",
                border: `1px solid ${filters[item.key] === "true" ? "rgba(255,215,0,0.2)" : "transparent"}`,
                borderRadius: "6px",
                cursor: "pointer", textAlign: "left",
              }}
            >
              <div style={{
                width: "16px", height: "16px",
                borderRadius: "3px",
                border: `2px solid ${filters[item.key] === "true" ? "#FFD700" : "#3F3F46"}`,
                background: filters[item.key] === "true" ? "#FFD700" : "transparent",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
              }}>
                {filters[item.key] === "true" && (
                  <span style={{ fontSize: "10px", color: "#0A0A0A", fontWeight: 900 }}>✓</span>
                )}
              </div>
              <span style={{ fontSize: "0.875rem", color: filters[item.key] === "true" ? "#FFD700" : "#A1A1AA" }}>
                {item.label}
              </span>
            </button>
          ))}
        </div>
      </Section>

      {/* ── Availability ─────────────────────────────── */}
      <Section title="Availability" defaultOpen={false}>
        <button
          onClick={() => onFilterChange("in_stock", filters.in_stock === "true" ? "" : "true")}
          style={{
            display: "flex", alignItems: "center", gap: "0.5rem",
            padding: "0.5rem 0.625rem",
            background: filters.in_stock === "true" ? "rgba(34,197,94,0.08)" : "transparent",
            border: `1px solid ${filters.in_stock === "true" ? "rgba(34,197,94,0.2)" : "transparent"}`,
            borderRadius: "6px",
            cursor: "pointer", textAlign: "left", width: "100%",
          }}
        >
          <div style={{
            width: "16px", height: "16px", borderRadius: "3px",
            border: `2px solid ${filters.in_stock === "true" ? "#22C55E" : "#3F3F46"}`,
            background: filters.in_stock === "true" ? "#22C55E" : "transparent",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            {filters.in_stock === "true" && (
              <span style={{ fontSize: "10px", color: "#0A0A0A", fontWeight: 900 }}>✓</span>
            )}
          </div>
          <span style={{ fontSize: "0.875rem", color: filters.in_stock === "true" ? "#22C55E" : "#A1A1AA" }}>
            In Stock Only
          </span>
        </button>
      </Section>
    </div>
  );
}

// ============================================================
// frontend/src/components/products/ActiveFilters.tsx
// ============================================================
"use client";
 
import { X } from "lucide-react";
 
interface Props {
  filters: Record<string, string>;
  onRemove: (key: string, value: string) => void;
  onClearAll: () => void;
}
 
const FILTER_LABELS: Record<string, string> = {
  category:      "Category",
  brand:         "Brand",
  min_price:     "Min Price",
  max_price:     "Max Price",
  is_on_sale:    "On Sale",
  is_new_arrival:"New Arrival",
  is_hot_deal:   "Hot Deal",
  is_featured:   "Featured",
  in_stock:      "In Stock",
  search:        "Search",
};
 
export function ActiveFilters({ filters, onRemove, onClearAll }: Props) {
  const activeFilters = Object.entries(filters).filter(([key, val]) =>
    val &&
    !["ordering", "page"].includes(key) &&
    FILTER_LABELS[key]
  );
 
  if (activeFilters.length === 0) return null;
 
  return (
    <div style={{
      display: "flex", alignItems: "center",
      gap: "0.5rem", flexWrap: "wrap",
      marginBottom: "1rem",
    }}>
      <span style={{ fontSize: "0.8125rem", color: "#71717A", flexShrink: 0 }}>
        Active:
      </span>
 
      {activeFilters.map(([key, val]) => (
        <div
          key={key}
          style={{
            display: "inline-flex", alignItems: "center", gap: "0.375rem",
            padding: "0.25rem 0.625rem",
            background: "rgba(255,215,0,0.08)",
            border: "1px solid rgba(255,215,0,0.2)",
            borderRadius: "9999px",
            fontSize: "0.8125rem",
            color: "#FFD700",
          }}
        >
          <span style={{ color: "#A1A1AA", fontSize: "0.75rem" }}>
            {FILTER_LABELS[key]}:
          </span>
          <span>
            {key === "min_price" ? `৳${val}` :
             key === "max_price" ? `৳${val}` :
             val === "true" ? "Yes" :
             val.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
          </span>
          <button
            onClick={() => onRemove(key, "")}
            style={{
              background: "transparent", border: "none",
              cursor: "pointer", color: "#FFD700",
              display: "flex", alignItems: "center",
              padding: 0,
            }}
          >
            <X size={12} />
          </button>
        </div>
      ))}
 
      {activeFilters.length > 1 && (
        <button
          onClick={onClearAll}
          style={{
            fontSize: "0.8125rem", color: "#EF4444",
            background: "transparent", border: "none",
            cursor: "pointer", fontWeight: 600,
          }}
        >
          Clear all
        </button>
      )}
    </div>
  );
}
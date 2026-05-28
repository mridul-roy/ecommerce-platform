// frontend/src/components/products/SortBar.tsx
"use client";
 
import { SlidersHorizontal, LayoutGrid, List, Loader2 } from "lucide-react";
 
interface Props {
  totalCount: number;
  ordering: string;
  viewMode: "grid" | "list";
  onOrderingChange: (val: string) => void;
  onViewModeChange: (val: "grid" | "list") => void;
  onMobileFilterOpen: () => void;
  activeFilterCount: number;
  isFetching: boolean;
}
 
const SORT_OPTIONS = [
  { value: "-created_at", label: "Newest First" },
  { value: "created_at",  label: "Oldest First" },
  { value: "price",       label: "Price: Low to High" },
  { value: "-price",      label: "Price: High to Low" },
  { value: "name",        label: "Name: A to Z" },
  { value: "-name",       label: "Name: Z to A" },
  { value: "-view_count", label: "Most Popular" },
];
 
export function SortBar({
  totalCount, ordering, viewMode,
  onOrderingChange, onViewModeChange,
  onMobileFilterOpen, activeFilterCount, isFetching,
}: Props) {
  return (
    <div style={{
      display: "flex", alignItems: "center",
      justifyContent: "space-between", gap: "1rem",
      padding: "0.75rem 1rem",
      background: "#111111",
      border: "1px solid #1F1F1F",
      borderRadius: "10px",
      flexWrap: "wrap",
    }}>
      {/* Left — count + mobile filter btn */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        {/* Mobile filter button */}
        <button
          onClick={onMobileFilterOpen}
          style={{
            display: "none",
            alignItems: "center", gap: "0.375rem",
            padding: "0.5rem 0.875rem",
            background: activeFilterCount > 0 ? "rgba(255,215,0,0.1)" : "#1A1A1A",
            border: `1px solid ${activeFilterCount > 0 ? "rgba(255,215,0,0.3)" : "#27272A"}`,
            borderRadius: "6px",
            fontSize: "0.8125rem",
            color: activeFilterCount > 0 ? "#FFD700" : "#A1A1AA",
            cursor: "pointer",
          }}
          className="mobile-filter-btn"
        >
          <SlidersHorizontal size={14} />
          Filters
          {activeFilterCount > 0 && (
            <span style={{
              background: "#FFD700", color: "#0A0A0A",
              fontSize: "0.65rem", fontWeight: 700,
              width: "16px", height: "16px",
              borderRadius: "50%",
              display: "inline-flex", alignItems: "center", justifyContent: "center",
            }}>
              {activeFilterCount}
            </span>
          )}
        </button>
 
        {/* Product count */}
        <span style={{ fontSize: "0.875rem", color: "#71717A" }}>
          {isFetching ? (
            <span style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
              <Loader2 size={13} color="#71717A" style={{ animation: "spin 1s linear infinite" }} />
              Loading...
            </span>
          ) : (
            `${totalCount.toLocaleString()} product${totalCount !== 1 ? "s" : ""}`
          )}
        </span>
      </div>
 
      {/* Right — sort + view mode */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
        {/* Sort dropdown */}
        <select
          value={ordering}
          onChange={(e) => onOrderingChange(e.target.value)}
          style={{
            background: "#1A1A1A",
            border: "1px solid #27272A",
            borderRadius: "6px",
            padding: "0.5rem 0.75rem",
            fontSize: "0.8125rem",
            color: "#FFFFFF",
            cursor: "pointer",
            outline: "none",
          }}
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value} style={{ background: "#1A1A1A" }}>
              {opt.label}
            </option>
          ))}
        </select>
 
        {/* View mode toggle */}
        <div style={{ display: "flex", gap: "0" }}>
          <button
            onClick={() => onViewModeChange("grid")}
            style={{
              padding: "0.5rem",
              background: viewMode === "grid" ? "rgba(255,215,0,0.1)" : "#1A1A1A",
              border: `1px solid ${viewMode === "grid" ? "rgba(255,215,0,0.3)" : "#27272A"}`,
              borderRadius: "6px 0 0 6px",
              cursor: "pointer",
              display: "flex", alignItems: "center",
            }}
          >
            <LayoutGrid size={15} color={viewMode === "grid" ? "#FFD700" : "#71717A"} />
          </button>
          <button
            onClick={() => onViewModeChange("list")}
            style={{
              padding: "0.5rem",
              background: viewMode === "list" ? "rgba(255,215,0,0.1)" : "#1A1A1A",
              border: `1px solid ${viewMode === "list" ? "rgba(255,215,0,0.3)" : "#27272A"}`,
              borderLeft: "none",
              borderRadius: "0 6px 6px 0",
              cursor: "pointer",
              display: "flex", alignItems: "center",
            }}
          >
            <List size={15} color={viewMode === "list" ? "#FFD700" : "#71717A"} />
          </button>
        </div>
      </div>
 
      <style>{`
        @media (max-width: 768px) {
          .mobile-filter-btn { display: flex !important; }
        }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
      `}</style>
    </div>
  );
}
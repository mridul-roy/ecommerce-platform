 
// ============================================================
// frontend/src/components/products/EmptyState.tsx
// ============================================================
"use client";
 
import Link from "next/link";
import { SearchX } from "lucide-react";
 
interface Props {
  hasFilters: boolean;
  onClearFilters: () => void;
}
 
export function EmptyState({ hasFilters, onClearFilters }: Props) {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: "5rem 2rem", textAlign: "center",
    }}>
      <div style={{
        width: "72px", height: "72px",
        background: "#1A1A1A",
        borderRadius: "50%",
        display: "flex", alignItems: "center", justifyContent: "center",
        marginBottom: "1.5rem",
      }}>
        <SearchX size={32} color="#3F3F46" />
      </div>
 
      <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.5rem" }}>
        No products found
      </h3>
      <p style={{ fontSize: "0.9375rem", color: "#71717A", marginBottom: "2rem", maxWidth: "360px", lineHeight: 1.6 }}>
        {hasFilters
          ? "No products match your current filters. Try adjusting or clearing them."
          : "No products are available right now. Check back soon!"}
      </p>
 
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
        {hasFilters && (
          <button
            onClick={onClearFilters}
            style={{
              padding: "0.75rem 1.5rem",
              background: "#FFD700", color: "#0A0A0A",
              border: "none", borderRadius: "8px",
              fontWeight: 700, cursor: "pointer",
            }}
          >
            Clear Filters
          </button>
        )}
        <Link
          href="/"
          style={{
            padding: "0.75rem 1.5rem",
            background: "#1A1A1A",
            border: "1px solid #27272A",
            borderRadius: "8px",
            color: "#FFFFFF",
            fontWeight: 600,
            textDecoration: "none",
          }}
        >
          Back to Home
        </Link>
      </div>
    </div>
  );
}
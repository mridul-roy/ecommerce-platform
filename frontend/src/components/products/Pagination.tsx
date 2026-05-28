 
// ============================================================
// frontend/src/components/products/Pagination.tsx
// ============================================================
"use client";
 
import { ChevronLeft, ChevronRight } from "lucide-react";
 
interface Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}
 
export function Pagination({ currentPage, totalPages, onPageChange }: Props) {
  const pages: (number | "...")[] = [];
 
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }
 
  const btnStyle = (active: boolean, disabled = false) => ({
    width: "36px", height: "36px",
    display: "flex", alignItems: "center", justifyContent: "center",
    background: active ? "#FFD700" : "#1A1A1A",
    border: `1px solid ${active ? "#FFD700" : "#27272A"}`,
    borderRadius: "6px",
    fontSize: "0.875rem",
    fontWeight: active ? 700 : 400,
    color: active ? "#0A0A0A" : disabled ? "#52525B" : "#A1A1AA",
    cursor: disabled ? "not-allowed" : "pointer",
    transition: "all 0.15s ease",
    opacity: disabled ? 0.5 : 1,
  });
 
  return (
    <div style={{
      display: "flex", justifyContent: "center",
      alignItems: "center", gap: "0.375rem",
      marginTop: "2rem", padding: "1rem 0",
    }}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        style={btnStyle(false, currentPage === 1)}
      >
        <ChevronLeft size={15} />
      </button>
 
      {pages.map((page, i) =>
        page === "..." ? (
          <span key={`ellipsis-${i}`} style={{ color: "#52525B", padding: "0 4px" }}>
            ...
          </span>
        ) : (
          <button
            key={page}
            onClick={() => onPageChange(page as number)}
            style={btnStyle(page === currentPage)}
            onMouseEnter={(e) => {
              if (page !== currentPage) {
                e.currentTarget.style.borderColor = "#FFD700";
                e.currentTarget.style.color = "#FFD700";
              }
            }}
            onMouseLeave={(e) => {
              if (page !== currentPage) {
                e.currentTarget.style.borderColor = "#27272A";
                e.currentTarget.style.color = "#A1A1AA";
              }
            }}
          >
            {page}
          </button>
        )
      )}
 
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        style={btnStyle(false, currentPage === totalPages)}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  );
}
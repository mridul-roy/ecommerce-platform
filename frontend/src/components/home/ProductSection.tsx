// frontend/src/components/home/ProductSection.tsx
"use client";

import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { ProductCard } from "@/components/products/ProductCard";
 ;

interface Props {
  title: string;
  subtitle?: string;
  products: any[];
  badge?: "featured" | "new" | "sale" | "hot";
  viewAllHref: string;
  dark?: boolean;
  loading?: boolean;
}

export function ProductSection({
  title,
  subtitle,
  products,
  badge,
  viewAllHref,
  dark = false,
  loading = false,
}: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = 300;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  return (
    <section style={{
      padding: "3rem 0",
      background: dark ? "#080808" : "#0A0A0A",
      borderBottom: "1px solid #1A1A1A",
    }}>
      <div className="container">

        {/* Header */}
        <div style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          marginBottom: "1.75rem",
          gap: "1rem",
          flexWrap: "wrap",
        }}>
          <div>
            <h2 style={{
              fontSize: "clamp(1.375rem, 2.5vw, 1.75rem)",
              fontWeight: 800,
              color: "#FFFFFF",
              marginBottom: "0.25rem",
            }}>
              {title}
            </h2>
            {subtitle && (
              <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
                {subtitle}
              </p>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {/* Scroll arrows */}
            <button
              onClick={() => scroll("left")}
              style={{
                width: "34px", height: "34px",
                background: "#1A1A1A",
                border: "1px solid #27272A",
                borderRadius: "8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#FFD700")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#27272A")}
            >
              <ChevronLeft size={16} color="#A1A1AA" />
            </button>
            <button
              onClick={() => scroll("right")}
              style={{
                width: "34px", height: "34px",
                background: "#1A1A1A",
                border: "1px solid #27272A",
                borderRadius: "8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#FFD700")}
              onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#27272A")}
            >
              <ChevronRight size={16} color="#A1A1AA" />
            </button>

            {/* View all */}
            <Link
              href={viewAllHref}
              style={{
                display: "flex", alignItems: "center", gap: "0.375rem",
                padding: "0.5rem 1rem",
                background: "rgba(255,215,0,0.08)",
                border: "1px solid rgba(255,215,0,0.15)",
                borderRadius: "8px",
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#FFD700",
                textDecoration: "none",
                transition: "all 0.15s ease",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(255,215,0,0.15)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "rgba(255,215,0,0.08)")}
            >
              View All <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* Scrollable product row */}
        <div
          ref={scrollRef}
          style={{
            display: "flex",
            gap: "1rem",
            overflowX: "auto",
            paddingBottom: "0.5rem",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
          className="no-scrollbar"
        >
          {loading ? (
            // Skeleton cards
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ flexShrink: 0, width: "200px" }}>
                <ProductCardSkeleton />
              </div>
            ))
          ) : products.length === 0 ? (
            // Empty state
            <div style={{
              width: "100%",
              padding: "3rem",
              textAlign: "center",
              color: "#52525B",
            }}>
              <p>No products available yet.</p>
              <p style={{ fontSize: "0.8125rem", marginTop: "0.5rem" }}>
                Add products from the admin panel to see them here.
              </p>
            </div>
          ) : (
            // Product cards
            products.map((product) => (
              <div key={product.id} style={{ flexShrink: 0, width: "200px" }}>
                <ProductCard product={product} badge={badge} />
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
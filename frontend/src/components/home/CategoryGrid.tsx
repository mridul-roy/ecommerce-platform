// ============================================================
// frontend/src/components/home/CategoryGrid.tsx
// ============================================================
"use client";

import Link from "next/link";
import { getImageUrl } from "@/utils/getImageUrl";

const FALLBACK_CATEGORIES = [
  { name: "Gaming Mouse",   slug: "gaming-mouse",   icon: "🖱️",  color: "#1A1A2E" },
  { name: "Keyboards",      slug: "keyboards",       icon: "⌨️",  color: "#1A2A1A" },
  { name: "Headsets",       slug: "headsets",        icon: "🎧",  color: "#2A1A1A" },
  { name: "Monitors",       slug: "monitors",        icon: "🖥️",  color: "#1A1A2A" },
  { name: "Mousepads",      slug: "mousepads",       icon: "🟫",  color: "#2A2A1A" },
  { name: "Controllers",    slug: "controllers",     icon: "🎮",  color: "#1A2A2A" },
  { name: "Microphones",    slug: "microphones",     icon: "🎙️",  color: "#2A1A2A" },
  { name: "Accessories",    slug: "accessories",     icon: "⚙️",  color: "#1F1F1F" },
];

interface Props { categories: any[] }

export function CategoryGrid({ categories }: Props) {
  const list = categories.length > 0 ? categories : FALLBACK_CATEGORIES;

  return (
    <section style={{ padding: "3rem 0", borderBottom: "1px solid #1A1A1A" }}>
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.375rem" }}>
            Shop by Category
          </h2>
          <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
            Find the perfect gear for your setup
          </p>
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
          gap: "1rem",
        }}>
          {list.slice(0, 8).map((cat: any) => (
            <Link
              key={cat.slug}
              href={`/products?category=${cat.slug}`}
              style={{ textDecoration: "none" }}
            >
              <div
                style={{
                  display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  padding: "1.25rem 0.75rem",
                  background: "#111111",
                  border: "1px solid #1F1F1F",
                  borderRadius: "12px",
                  gap: "0.625rem",
                  transition: "all 0.2s ease",
                  cursor: "pointer",
                  textAlign: "center",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.borderColor = "rgba(255,215,0,0.3)";
                  el.style.background = "#141414";
                  el.style.transform = "translateY(-2px)";
                  el.style.boxShadow = "0 8px 24px rgba(0,0,0,0.5)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.borderColor = "#1F1F1F";
                  el.style.background = "#111111";
                  el.style.transform = "translateY(0)";
                  el.style.boxShadow = "none";
                }}
              >
                {/* Icon or image */}
                {cat.image ? (
                  <img
                    src={getImageUrl(cat.image)}
                    alt={cat.name}
                    style={{ width: "48px", height: "48px", objectFit: "contain" }}
                  />
                ) : (
                  <span style={{ fontSize: "2rem" }}>
                    {cat.icon || "📦"}
                  </span>
                )}
                <span style={{
                  fontSize: "0.8125rem", fontWeight: 600,
                  color: "#FFFFFF", lineHeight: 1.3,
                }}>
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

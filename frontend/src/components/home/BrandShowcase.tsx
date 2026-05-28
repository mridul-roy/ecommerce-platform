// ============================================================
// frontend/src/components/home/BrandShowcase.tsx
// ============================================================
"use client";

import Link from "next/link";
import { getImageUrl } from "@/utils/getImageUrl";

const FALLBACK_BRANDS = [
  { name: "Logitech",     slug: "logitech" },
  { name: "Razer",        slug: "razer" },
  { name: "SteelSeries",  slug: "steelseries" },
  { name: "HyperX",       slug: "hyperx" },
  { name: "Corsair",      slug: "corsair" },
  { name: "ASUS ROG",     slug: "asus-rog" },
];

interface Props { brands: any[] }

export function BrandShowcase({ brands }: Props) {
  const list = brands.length > 0 ? brands : FALLBACK_BRANDS;

  return (
    <section style={{
      padding: "3rem 0",
      background: "#080808",
      borderTop: "1px solid #1A1A1A",
      borderBottom: "1px solid #1A1A1A",
    }}>
      <div className="container">
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.375rem" }}>
            Top Brands
          </h2>
          <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
            Official distributor of premium gaming brands
          </p>
        </div>

        <div style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "1rem",
          justifyContent: "center",
        }}>
          {list.slice(0, 8).map((brand: any) => (
            <Link
              key={brand.slug}
              href={`/products?brand=${brand.slug}`}
              style={{ textDecoration: "none" }}
            >
              <div
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  padding: "0.875rem 1.75rem",
                  background: "#111111",
                  border: "1px solid #1F1F1F",
                  borderRadius: "10px",
                  minWidth: "120px",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(255,215,0,0.3)";
                  e.currentTarget.style.background = "#141414";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#1F1F1F";
                  e.currentTarget.style.background = "#111111";
                }}
              >
                {brand.logo ? (
                  <img
                    src={getImageUrl(brand.image)}
                    alt={brand.name}
                    style={{ height: "28px", objectFit: "contain", filter: "brightness(0) invert(1)", opacity: 0.7 }}
                  />
                ) : (
                  <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#A1A1AA" }}>
                    {brand.name}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

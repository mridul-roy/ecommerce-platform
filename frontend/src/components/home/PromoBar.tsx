// frontend/src/components/home/PromoBar.tsx
"use client";

import { Truck, Shield, RefreshCw, Headphones } from "lucide-react";

const PROMOS = [
  { icon: <Truck size={18} color="#FFD700" />,      text: "Free delivery over ৳2,000" },
  { icon: <Shield size={18} color="#FFD700" />,     text: "Official warranty on all products" },
  { icon: <RefreshCw size={18} color="#FFD700" />,  text: "7-day easy returns" },
  { icon: <Headphones size={18} color="#FFD700" />, text: "Expert support 10am–8pm" },
];

export function PromoBar() {
  return (
    <div style={{
      background: "#111111",
      borderBottom: "1px solid #1A1A1A",
      padding: "0.875rem 0",
    }}>
      <div className="container">
        <div style={{
          display: "flex",
          justifyContent: "center",
          gap: "2.5rem",
          flexWrap: "wrap",
        }}>
          {PROMOS.map((p) => (
            <div key={p.text} style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
            }}>
              {p.icon}
              <span style={{ fontSize: "0.8125rem", color: "#A1A1AA", fontWeight: 500 }}>
                {p.text}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

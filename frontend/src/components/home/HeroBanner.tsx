// frontend/src/components/home/HeroBanner.tsx
"use client";

import Link from "next/link";
import { ArrowRight, Zap, Shield, Truck, Headphones } from "lucide-react";

export function HeroBanner() {
  return (
    <section
      style={{
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(135deg, #0A0A0A 0%, #111111 50%, #0F0F0F 100%)",
        borderBottom: "1px solid #1A1A1A",
        minHeight: "520px",
        display: "flex",
        alignItems: "center",
      }}
    >
      {/* Background decoration */}
      <div style={{
        position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none",
      }}>
        {/* Gold glow top-right */}
        <div style={{
          position: "absolute", top: "-100px", right: "-100px",
          width: "500px", height: "500px",
          background: "radial-gradient(circle, rgba(255,215,0,0.06) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        {/* Grid overlay */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "linear-gradient(rgba(255,255,255,.02) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.02) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }} />
        {/* Floating circles */}
        <div style={{ position: "absolute", top: "20%", right: "15%", width: "180px", height: "180px", background: "rgba(255,215,0,0.04)", borderRadius: "50%", border: "1px solid rgba(255,215,0,0.08)" }} />
        <div style={{ position: "absolute", top: "50%", right: "8%", width: "80px", height: "80px", background: "rgba(255,215,0,0.03)", borderRadius: "50%", border: "1px solid rgba(255,215,0,0.06)" }} />
      </div>

      <div className="container" style={{ position: "relative", zIndex: 1, padding: "4rem 1rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3rem", alignItems: "center" }}>

          {/* Left — Text content */}
          <div>
            {/* Badge */}
            <div style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              padding: "0.375rem 0.875rem",
              background: "rgba(255,215,0,0.1)",
              border: "1px solid rgba(255,215,0,0.2)",
              borderRadius: "9999px",
              marginBottom: "1.5rem",
            }}>
              <Zap size={13} color="#FFD700" />
              <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "#FFD700", letterSpacing: "0.05em" }}>
                BANGLADESH'S GAMING STORE
              </span>
            </div>

            {/* Headline */}
            <h1 style={{
              fontSize: "clamp(2rem, 4vw, 3.25rem)",
              fontWeight: 900,
              lineHeight: 1.1,
              color: "#FFFFFF",
              marginBottom: "1.25rem",
              letterSpacing: "-1px",
            }}>
              Level Up Your{" "}
              <span style={{
                background: "linear-gradient(135deg, #FFD700 0%, #FFA500 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}>
                Gaming Setup
              </span>
            </h1>

            {/* Subtitle */}
            <p style={{
              fontSize: "1.0625rem",
              color: "#A1A1AA",
              lineHeight: 1.7,
              marginBottom: "2rem",
              maxWidth: "480px",
            }}>
              Premium gaming peripherals, accessories, and components from top brands. 
              Competitive prices, fast delivery across Bangladesh.
            </p>

            {/* CTA Buttons */}
            <div style={{ display: "flex", gap: "0.875rem", flexWrap: "wrap" }}>
              <Link
                href="/products"
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.875rem 2rem",
                  background: "#FFD700",
                  color: "#0A0A0A",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "0.9375rem",
                  textDecoration: "none",
                  transition: "all 0.2s ease",
                  boxShadow: "0 4px 20px rgba(255,215,0,0.25)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "#FFC200";
                  e.currentTarget.style.transform = "translateY(-1px)";
                  e.currentTarget.style.boxShadow = "0 6px 24px rgba(255,215,0,0.35)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "#FFD700";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 4px 20px rgba(255,215,0,0.25)";
                }}
              >
                Shop Now <ArrowRight size={16} />
              </Link>

              <Link
                href="/products?is_on_sale=true"
                style={{
                  display: "inline-flex", alignItems: "center", gap: "0.5rem",
                  padding: "0.875rem 2rem",
                  background: "transparent",
                  color: "#FFFFFF",
                  border: "1px solid #3F3F46",
                  borderRadius: "8px",
                  fontWeight: 600,
                  fontSize: "0.9375rem",
                  textDecoration: "none",
                  transition: "all 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#FFD700";
                  e.currentTarget.style.color = "#FFD700";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#3F3F46";
                  e.currentTarget.style.color = "#FFFFFF";
                }}
              >
                View Deals
              </Link>
            </div>

            {/* Stats */}
            <div style={{ display: "flex", gap: "2rem", marginTop: "2.5rem" }}>
              {[
                { value: "500+", label: "Products" },
                { value: "50+", label: "Brands" },
                { value: "10k+", label: "Happy Gamers" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div style={{ fontSize: "1.5rem", fontWeight: 800, color: "#FFD700" }}>
                    {stat.value}
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "#71717A" }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right — Feature cards */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            {[
              {
                icon: <Truck size={22} color="#FFD700" />,
                title: "Fast Delivery",
                desc: "Nationwide shipping with same-day delivery in Dhaka",
              },
              {
                icon: <Shield size={22} color="#FFD700" />,
                title: "Genuine Products",
                desc: "100% authentic products with official warranty",
              },
              {
                icon: <Headphones size={22} color="#FFD700" />,
                title: "Expert Support",
                desc: "Dedicated gaming experts available 10am–8pm",
              },
              {
                icon: <Zap size={22} color="#FFD700" />,
                title: "Best Prices",
                desc: "Competitive prices with regular deals and offers",
              },
            ].map((card) => (
              <div
                key={card.title}
                style={{
                  padding: "1.25rem",
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid #1F1F1F",
                  borderRadius: "12px",
                  transition: "border-color 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = "rgba(255,215,0,0.2)")}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#1F1F1F")}
              >
                <div style={{ marginBottom: "0.75rem" }}>{card.icon}</div>
                <div style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.375rem" }}>
                  {card.title}
                </div>
                <div style={{ fontSize: "0.75rem", color: "#71717A", lineHeight: 1.5 }}>
                  {card.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Responsive fix */}
      <style>{`
        @media (max-width: 768px) {
          .hero-grid { grid-template-columns: 1fr !important; }
          .hero-cards { display: none !important; }
        }
      `}</style>
    </section>
  );
}

// ============================================================
// frontend/src/components/home/NewsletterSection.tsx
// ============================================================
"use client";

import { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <section style={{
      padding: "4rem 0",
      background: "linear-gradient(135deg, #111111 0%, #0F0F0F 100%)",
      borderTop: "1px solid #1A1A1A",
    }}>
      <div className="container">
        <div style={{
          maxWidth: "560px",
          margin: "0 auto",
          textAlign: "center",
        }}>
          <div style={{
            width: "52px", height: "52px",
            background: "rgba(255,215,0,0.1)",
            border: "1px solid rgba(255,215,0,0.2)",
            borderRadius: "12px",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 1.5rem",
          }}>
            <Mail size={24} color="#FFD700" />
          </div>

          <h2 style={{ fontSize: "1.875rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.75rem" }}>
            Get Exclusive Deals
          </h2>
          <p style={{ fontSize: "0.9375rem", color: "#71717A", lineHeight: 1.7, marginBottom: "2rem" }}>
            Subscribe to get notified about new arrivals, sales, and exclusive 
            member-only discounts.
          </p>

          {submitted ? (
            <div style={{
              padding: "1rem",
              background: "rgba(34,197,94,0.1)",
              border: "1px solid rgba(34,197,94,0.2)",
              borderRadius: "10px",
              color: "#22C55E",
              fontWeight: 600,
            }}>
              🎉 You're subscribed! Watch your inbox for deals.
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", gap: "0.5rem" }}>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="input"
                style={{ flex: 1 }}
              />
              <button
                type="submit"
                style={{
                  display: "flex", alignItems: "center", gap: "0.375rem",
                  padding: "0.625rem 1.25rem",
                  background: "#FFD700",
                  color: "#0A0A0A",
                  border: "none",
                  borderRadius: "8px",
                  fontWeight: 700,
                  fontSize: "0.875rem",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#FFC200")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "#FFD700")}
              >
                Subscribe <ArrowRight size={14} />
              </button>
            </form>
          )}

          <p style={{ fontSize: "0.75rem", color: "#52525B", marginTop: "1rem" }}>
            No spam. Unsubscribe anytime. We respect your privacy.
          </p>
        </div>
      </div>
    </section>
  );
}
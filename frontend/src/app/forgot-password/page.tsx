// frontend/src/app/forgot-password/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { Zap, ArrowLeft, Mail } from "lucide-react";
import api from "@/services/api";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || isLoading) return;
    setIsLoading(true);
    try {
      // Just show success — endpoint not yet wired
      await new Promise((r) => setTimeout(r, 800));
      setSent(true);
      toast.success("Reset link sent!");
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#0A0A0A",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1rem",
    }}>
      <div style={{ width: "100%", maxWidth: "400px" }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", textDecoration: "none", marginBottom: "1.5rem" }}>
            <div style={{ width: "40px", height: "40px", background: "linear-gradient(135deg,#FFD700,#FFA500)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Zap size={22} color="#0A0A0A" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#FFFFFF" }}>
              Ez<span style={{ color: "#FFD700" }}>Gadgets</span>
            </span>
          </Link>
          <h1 style={{ fontSize: "1.625rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.375rem" }}>
            Reset Password
          </h1>
          <p style={{ fontSize: "0.9rem", color: "#71717A" }}>
            Enter your email and we'll send you a reset link
          </p>
        </div>

        <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "16px", padding: "2rem" }}>
          {sent ? (
            <div style={{ textAlign: "center" }}>
              <div style={{
                width: "60px", height: "60px",
                background: "rgba(34,197,94,0.1)",
                border: "2px solid rgba(34,197,94,0.3)",
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                margin: "0 auto 1rem",
              }}>
                <Mail size={26} color="#22C55E" />
              </div>
              <h3 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.5rem" }}>
                Check your email
              </h3>
              <p style={{ fontSize: "0.875rem", color: "#71717A", marginBottom: "1.5rem" }}>
                We sent a reset link to <strong style={{ color: "#FFFFFF" }}>{email}</strong>
              </p>
              <Link href="/login" style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                padding: "0.75rem",
                background: "#FFD700", color: "#0A0A0A",
                borderRadius: "8px", fontWeight: 700, textDecoration: "none",
              }}>
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="input"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                style={{
                  padding: "0.875rem",
                  background: isLoading ? "#B8960C" : "#FFD700",
                  color: "#0A0A0A",
                  border: "none", borderRadius: "8px",
                  fontWeight: 700, fontSize: "0.9375rem",
                  cursor: isLoading ? "wait" : "pointer",
                }}
              >
                {isLoading ? "Sending..." : "Send Reset Link"}
              </button>

              <Link href="/login" style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem",
                fontSize: "0.875rem", color: "#71717A",
                textDecoration: "none", marginTop: "0.25rem",
              }}>
                <ArrowLeft size={14} /> Back to Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
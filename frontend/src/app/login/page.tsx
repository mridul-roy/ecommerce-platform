// frontend/src/app/login/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Zap, ArrowRight } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";
  const { login } = useAuthStore();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    // Validate
    const newErrors: Record<string, string> = {};
    if (!form.email)    newErrors.email    = "Email is required";
    if (!form.password) newErrors.password = "Password is required";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      // Use plain fetch — same as debug page that worked
      const res = await fetch("http://localhost:8000/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email.toLowerCase().trim(),
          password: form.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Handle error responses
        const errData = data?.errors || {};
        const mapped: Record<string, string> = {};
        Object.entries(errData).forEach(([key, val]) => {
          mapped[key] = Array.isArray(val) ? (val as string[])[0] : String(val);
        });

        if (Object.keys(mapped).length > 0) {
          setErrors(mapped);
        } else {
          toast.error(data?.message || "Invalid email or password.");
        }
        return;
      }

      // Extract tokens and user from response
      const access  = data?.data?.access;
      const refresh = data?.data?.refresh;
      const user    = data?.data?.user;

      if (!access || !user) {
        toast.error("Something went wrong. Please try again.");
        return;
      }

      // Save tokens in cookies
      document.cookie = `access_token=${access}; path=/; max-age=86400`;
      document.cookie = `refresh_token=${refresh}; path=/; max-age=604800`;

      // Save user in Zustand store
      login(user, access, refresh);

      toast.success(`Welcome back, ${user.first_name || "there"}! 👋`);

      // Redirect
      router.push(redirect);

    } catch (err) {
      toast.error("Could not connect to server. Make sure Django is running.");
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
      <div style={{ width: "100%", maxWidth: "420px" }}>

        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Link href="/" style={{
            display: "inline-flex", alignItems: "center",
            gap: "0.5rem", textDecoration: "none", marginBottom: "1.5rem",
          }}>
            <div style={{
              width: "40px", height: "40px",
              background: "linear-gradient(135deg,#FFD700,#FFA500)",
              borderRadius: "10px",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <Zap size={22} color="#0A0A0A" strokeWidth={2.5} />
            </div>
            <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#FFFFFF" }}>
              Ez<span style={{ color: "#FFD700" }}>Gadgets</span>
            </span>
          </Link>
          <h1 style={{ fontSize: "1.625rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.375rem" }}>
            Welcome back
          </h1>
          <p style={{ fontSize: "0.9rem", color: "#71717A" }}>
            Sign in to your account to continue
          </p>
        </div>

        {/* Form card */}
        <div style={{
          background: "#111111",
          border: "1px solid #1F1F1F",
          borderRadius: "16px",
          padding: "2rem",
        }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.125rem" }}>

            {/* Email */}
            <div>
              <label style={{
                fontSize: "0.875rem", fontWeight: 600,
                color: "#A1A1AA", display: "block", marginBottom: "0.5rem",
              }}>
                Email Address
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                className="input"
                style={{ borderColor: errors.email ? "#EF4444" : undefined }}
              />
              {errors.email && (
                <p style={{ fontSize: "0.8rem", color: "#EF4444", marginTop: "0.375rem" }}>
                  {errors.email}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA" }}>
                  Password
                </label>
                <Link href="/forgot-password" style={{ fontSize: "0.8125rem", color: "#FFD700", textDecoration: "none" }}>
                  Forgot password?
                </Link>
              </div>
              <div style={{ position: "relative" }}>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Your password"
                  autoComplete="current-password"
                  className="input"
                  style={{
                    paddingRight: "2.75rem",
                    borderColor: errors.password ? "#EF4444" : undefined,
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute", right: "0.875rem", top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent", border: "none",
                    cursor: "pointer", color: "#71717A", display: "flex",
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && (
                <p style={{ fontSize: "0.8rem", color: "#EF4444", marginTop: "0.375rem" }}>
                  {errors.password}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                padding: "0.875rem",
                background: isLoading ? "#B8960C" : "#FFD700",
                color: "#0A0A0A",
                border: "none", borderRadius: "8px",
                fontWeight: 700, fontSize: "0.9375rem",
                cursor: isLoading ? "wait" : "pointer",
                marginTop: "0.375rem",
                transition: "background 0.2s ease",
              }}
            >
              {isLoading ? "Signing in..." : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1.25rem 0" }}>
            <div style={{ flex: 1, height: "1px", background: "#27272A" }} />
            <span style={{ fontSize: "0.8125rem", color: "#52525B" }}>or</span>
            <div style={{ flex: 1, height: "1px", background: "#27272A" }} />
          </div>

          <p style={{ textAlign: "center", fontSize: "0.9rem", color: "#71717A" }}>
            Don't have an account?{" "}
            <Link href="/register" style={{ color: "#FFD700", fontWeight: 600, textDecoration: "none" }}>
              Create one
            </Link>
          </p>
        </div>

        <p style={{ textAlign: "center", marginTop: "1.5rem" }}>
          <Link href="/products" style={{ fontSize: "0.875rem", color: "#52525B", textDecoration: "none" }}>
            ← Continue without signing in
          </Link>
        </p>
      </div>
    </div>
  );
}
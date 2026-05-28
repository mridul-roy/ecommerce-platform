// frontend/src/app/register/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Zap, ArrowRight, Check } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import api from "@/services/api";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuthStore();

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    password: "",
    password_confirm: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  // Password strength
  const passwordChecks = [
    { label: "At least 8 characters", pass: form.password.length >= 8 },
    { label: "Contains a number",     pass: /\d/.test(form.password) },
    { label: "Contains uppercase",    pass: /[A-Z]/.test(form.password) },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    // Client-side validation
    const newErrors: Record<string, string> = {};
    if (!form.first_name)           newErrors.first_name       = "First name is required";
    if (!form.last_name)            newErrors.last_name        = "Last name is required";
    if (!form.email)                newErrors.email            = "Email is required";
    if (!form.password)             newErrors.password         = "Password is required";
    if (form.password.length < 8)   newErrors.password         = "Password must be at least 8 characters";
    if (form.password !== form.password_confirm)
                                    newErrors.password_confirm = "Passwords do not match";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post("/auth/register/", form);
      const { user, access, refresh } = res.data.data;
      login(user, access, refresh);
      toast.success("Account created! Welcome to EzGadgets 🎉");
      router.push("/");
    } catch (err: any) {
      const errs = err?.response?.data?.errors || {};
      const mapped: Record<string, string> = {};
      Object.entries(errs).forEach(([key, val]) => {
        mapped[key] = Array.isArray(val) ? (val as string[])[0] : String(val);
      });
      setErrors(mapped);
      if (!Object.keys(mapped).length) {
        toast.error(err?.response?.data?.message || "Registration failed.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle = (hasError: boolean) => ({
    borderColor: hasError ? "#EF4444" : undefined,
  });

  return (
    <div style={{
      minHeight: "100vh",
      backgroundColor: "#0A0A0A",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1rem",
    }}>
      <div style={{ width: "100%", maxWidth: "460px" }}>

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
            Create your account
          </h1>
          <p style={{ fontSize: "0.9rem", color: "#71717A" }}>
            Join EzGadgets and level up your gaming setup
          </p>
        </div>

        {/* Form card */}
        <div style={{
          background: "#111111",
          border: "1px solid #1F1F1F",
          borderRadius: "16px",
          padding: "2rem",
        }}>
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>

            {/* Name row */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                  First Name *
                </label>
                <input
                  name="first_name"
                  value={form.first_name}
                  onChange={handleChange}
                  placeholder="John"
                  autoComplete="given-name"
                  className="input"
                  style={inputStyle(!!errors.first_name)}
                />
                {errors.first_name && (
                  <p style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "0.25rem" }}>
                    {errors.first_name}
                  </p>
                )}
              </div>
              <div>
                <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                  Last Name *
                </label>
                <input
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                  placeholder="Doe"
                  autoComplete="family-name"
                  className="input"
                  style={inputStyle(!!errors.last_name)}
                />
                {errors.last_name && (
                  <p style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "0.25rem" }}>
                    {errors.last_name}
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                Email Address *
              </label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                autoComplete="email"
                className="input"
                style={inputStyle(!!errors.email)}
              />
              {errors.email && (
                <p style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "0.25rem" }}>{errors.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                Phone Number
              </label>
              <input
                name="phone_number"
                type="tel"
                value={form.phone_number}
                onChange={handleChange}
                placeholder="+8801712345678"
                autoComplete="tel"
                className="input"
              />
            </div>

            {/* Password */}
            <div>
              <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                Password *
              </label>
              <div style={{ position: "relative" }}>
                <input
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  className="input"
                  style={{ ...inputStyle(!!errors.password), paddingRight: "2.75rem" }}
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
                <p style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "0.25rem" }}>{errors.password}</p>
              )}

              {/* Password strength */}
              {form.password.length > 0 && (
                <div style={{ marginTop: "0.625rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                  {passwordChecks.map((check) => (
                    <div key={check.label} style={{ display: "flex", alignItems: "center", gap: "0.375rem" }}>
                      <div style={{
                        width: "14px", height: "14px",
                        borderRadius: "50%",
                        background: check.pass ? "#22C55E" : "#27272A",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        flexShrink: 0,
                      }}>
                        {check.pass && <Check size={9} color="#0A0A0A" strokeWidth={3} />}
                      </div>
                      <span style={{ fontSize: "0.75rem", color: check.pass ? "#22C55E" : "#52525B" }}>
                        {check.label}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label style={{ fontSize: "0.875rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.5rem" }}>
                Confirm Password *
              </label>
              <div style={{ position: "relative" }}>
                <input
                  name="password_confirm"
                  type={showConfirm ? "text" : "password"}
                  value={form.password_confirm}
                  onChange={handleChange}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                  className="input"
                  style={{ ...inputStyle(!!errors.password_confirm), paddingRight: "2.75rem" }}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  style={{
                    position: "absolute", right: "0.875rem", top: "50%",
                    transform: "translateY(-50%)",
                    background: "transparent", border: "none",
                    cursor: "pointer", color: "#71717A", display: "flex",
                  }}
                >
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password_confirm && (
                <p style={{ fontSize: "0.75rem", color: "#EF4444", marginTop: "0.25rem" }}>
                  {errors.password_confirm}
                </p>
              )}
              {form.password_confirm.length > 0 && form.password === form.password_confirm && (
                <p style={{ fontSize: "0.75rem", color: "#22C55E", marginTop: "0.25rem" }}>
                  ✓ Passwords match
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
              }}
            >
              {isLoading ? "Creating Account..." : <>Create Account <ArrowRight size={16} /></>}
            </button>

            <p style={{ fontSize: "0.75rem", color: "#52525B", textAlign: "center" }}>
              By creating an account you agree to our{" "}
              <Link href="/terms" style={{ color: "#71717A" }}>Terms</Link> and{" "}
              <Link href="/privacy" style={{ color: "#71717A" }}>Privacy Policy</Link>
            </p>
          </form>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", margin: "1.25rem 0" }}>
            <div style={{ flex: 1, height: "1px", background: "#27272A" }} />
            <span style={{ fontSize: "0.8125rem", color: "#52525B" }}>already have an account?</span>
            <div style={{ flex: 1, height: "1px", background: "#27272A" }} />
          </div>

          <Link href="/login" style={{
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "0.75rem",
            background: "transparent",
            border: "1px solid #27272A",
            borderRadius: "8px",
            fontSize: "0.9rem", fontWeight: 600, color: "#FFFFFF",
            textDecoration: "none",
            transition: "border-color 0.15s ease",
          }}
            onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#FFD700")}
            onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#27272A")}
          >
            Sign In Instead
          </Link>
        </div>
      </div>
    </div>
  );
}
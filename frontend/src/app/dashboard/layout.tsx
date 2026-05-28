// frontend/src/app/dashboard/layout.tsx
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Package, MapPin,
  Heart, Star, Settings, LogOut, ChevronRight,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

const NAV = [
  { href: "/dashboard",           label: "Overview",    icon: <LayoutDashboard size={17} /> },
  { href: "/dashboard/orders",    label: "My Orders",   icon: <Package size={17} /> },
  { href: "/dashboard/addresses", label: "Addresses",   icon: <MapPin size={17} /> },
  { href: "/dashboard/wishlist",  label: "Wishlist",    icon: <Heart size={17} /> },
  { href: "/dashboard/reviews",   label: "My Reviews",  icon: <Star size={17} /> },
  { href: "/dashboard/profile",   label: "Settings",    icon: <Settings size={17} /> },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/dashboard");
    }
  }, [isAuthenticated, router]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    router.push("/");
  };

  if (!isAuthenticated) return null;

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "2rem 1rem" }}>
        <div style={{ display: "grid", gridTemplateColumns: "240px 1fr", gap: "1.5rem", alignItems: "flex-start" }}
          className="db-grid">

          {/* Sidebar */}
          <div style={{
            background: "#111111",
            border: "1px solid #1F1F1F",
            borderRadius: "12px",
            overflow: "hidden",
            position: "sticky",
            top: "80px",
          }}>
            {/* User info */}
            <div style={{
              padding: "1.25rem",
              borderBottom: "1px solid #1F1F1F",
              background: "linear-gradient(135deg, #141414 0%, #111111 100%)",
            }}>
              <div style={{
                width: "48px", height: "48px",
                background: "linear-gradient(135deg, #FFD700, #FFA500)",
                borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "1.125rem", fontWeight: 800, color: "#0A0A0A",
                marginBottom: "0.75rem",
              }}>
                {user?.first_name?.[0]?.toUpperCase() || "U"}
              </div>
              <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.125rem" }}>
                {user?.first_name} {user?.last_name}
              </p>
              <p style={{ fontSize: "0.8125rem", color: "#71717A" }}>
                {user?.email}
              </p>
            </div>

            {/* Nav links */}
            <nav style={{ padding: "0.5rem" }}>
              {NAV.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: "flex", alignItems: "center", justifyContent: "space-between",
                      padding: "0.625rem 0.875rem",
                      borderRadius: "8px",
                      marginBottom: "0.125rem",
                      background: isActive ? "rgba(255,215,0,0.08)" : "transparent",
                      textDecoration: "none",
                      transition: "all 0.15s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) e.currentTarget.style.background = "#1A1A1A";
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                      <span style={{ color: isActive ? "#FFD700" : "#71717A" }}>{item.icon}</span>
                      <span style={{ fontSize: "0.875rem", fontWeight: isActive ? 600 : 400, color: isActive ? "#FFD700" : "#A1A1AA" }}>
                        {item.label}
                      </span>
                    </div>
                    {isActive && <ChevronRight size={14} color="#FFD700" />}
                  </Link>
                );
              })}

              {/* Logout */}
              <div style={{ borderTop: "1px solid #1F1F1F", marginTop: "0.5rem", paddingTop: "0.5rem" }}>
                <button
                  onClick={handleLogout}
                  style={{
                    display: "flex", alignItems: "center", gap: "0.625rem",
                    width: "100%",
                    padding: "0.625rem 0.875rem",
                    borderRadius: "8px",
                    background: "transparent", border: "none",
                    cursor: "pointer",
                    color: "#EF4444",
                    fontSize: "0.875rem",
                    transition: "background 0.15s ease",
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <LogOut size={17} /> Logout
                </button>
              </div>
            </nav>
          </div>

          {/* Main content */}
          <div>{children}</div>
        </div>
      </div>

      <style>{`
        .db-grid { grid-template-columns: 240px 1fr; }
        @media (max-width: 768px) { .db-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
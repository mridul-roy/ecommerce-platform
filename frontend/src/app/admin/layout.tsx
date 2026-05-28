// frontend/src/app/admin/layout.tsx
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Package, ShoppingBag,
  Users, Star, BarChart2, Tag,
  Layers, Settings, LogOut, ChevronRight,
  Zap, AlertTriangle,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";

const NAV_SECTIONS = [
  {
    label: "Overview",
    items: [
      { href: "/admin",           label: "Dashboard",    icon: <LayoutDashboard size={16} /> },
      { href: "/admin/analytics", label: "Analytics",    icon: <BarChart2 size={16} /> },
    ],
  },
  {
    label: "Catalog",
    items: [
      { href: "/admin/products",   label: "Products",    icon: <Package size={16} /> },
      { href: "/admin/categories", label: "Categories",  icon: <Layers size={16} /> },
      { href: "/admin/brands",     label: "Brands",      icon: <Tag size={16} /> },
    ],
  },
  {
    label: "Sales",
    items: [
      { href: "/admin/orders",   label: "Orders",    icon: <ShoppingBag size={16} /> },
      { href: "/admin/payments", label: "Payments",  icon: <BarChart2 size={16} /> },
    ],
  },
  {
    label: "People",
    items: [
      { href: "/admin/customers", label: "Customers", icon: <Users size={16} /> },
      { href: "/admin/reviews",   label: "Reviews",   icon: <Star size={16} /> },
    ],
  },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/admin");
      return;
    }
    if (!user?.is_staff) {
      toast.error("Admin access required");
      router.push("/");
    }
  }, [isAuthenticated, user, router]);

  const handleLogout = () => {
    logout();
    toast.success("Logged out");
    router.push("/");
  };

  if (!isAuthenticated || !user?.is_staff) {
    return (
      <div style={{
        minHeight: "100vh", background: "#0A0A0A",
        display: "flex", alignItems: "center", justifyContent: "center",
        flexDirection: "column", gap: "1rem", textAlign: "center",
      }}>
        <AlertTriangle size={40} color="#F59E0B" />
        <h2 style={{ color: "#FFFFFF", fontWeight: 700 }}>Admin Access Required</h2>
        <p style={{ color: "#71717A" }}>You need staff permissions to access this area.</p>
        <Link href="/" style={{ color: "#FFD700", textDecoration: "none" }}>← Back to Store</Link>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", backgroundColor: "#0A0A0A", minHeight: "100vh" }}>

      {/* ── Sidebar ─────────────────────────────────────── */}
      <aside style={{
        width: "220px", flexShrink: 0,
        background: "#0D0D0D",
        borderRight: "1px solid #1F1F1F",
        display: "flex", flexDirection: "column",
        position: "fixed", top: 0, left: 0, bottom: 0,
        zIndex: 40, overflowY: "auto",
      }}>
        {/* Logo */}
        <div style={{
          padding: "1.25rem 1rem",
          borderBottom: "1px solid #1F1F1F",
          display: "flex", alignItems: "center", gap: "0.625rem",
        }}>
          <div style={{
            width: "30px", height: "30px",
            background: "linear-gradient(135deg,#FFD700,#FFA500)",
            borderRadius: "7px",
            display: "flex", alignItems: "center", justifyContent: "center",
            flexShrink: 0,
          }}>
            <Zap size={16} color="#0A0A0A" strokeWidth={2.5} />
          </div>
          <div style={{ lineHeight: 1 }}>
            <span style={{ fontSize: "0.875rem", fontWeight: 800, color: "#FFFFFF" }}>
              Ez<span style={{ color: "#FFD700" }}>Gadgets</span>
            </span>
            <div style={{ fontSize: "0.6rem", color: "#52525B", letterSpacing: "1px", textTransform: "uppercase" }}>
              Admin
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0.75rem 0.5rem" }}>
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} style={{ marginBottom: "1.25rem" }}>
              <p style={{
                fontSize: "0.65rem", fontWeight: 700,
                color: "#52525B", letterSpacing: "0.08em",
                textTransform: "uppercase",
                padding: "0 0.5rem", marginBottom: "0.25rem",
              }}>
                {section.label}
              </p>
              {section.items.map((item) => {
                const isActive = pathname === item.href ||
                  (item.href !== "/admin" && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    style={{
                      display: "flex", alignItems: "center",
                      justifyContent: "space-between",
                      padding: "0.5rem 0.625rem",
                      borderRadius: "7px",
                      marginBottom: "1px",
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
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <span style={{ color: isActive ? "#FFD700" : "#71717A" }}>
                        {item.icon}
                      </span>
                      <span style={{
                        fontSize: "0.8125rem",
                        fontWeight: isActive ? 600 : 400,
                        color: isActive ? "#FFD700" : "#A1A1AA",
                      }}>
                        {item.label}
                      </span>
                    </div>
                    {isActive && <ChevronRight size={12} color="#FFD700" />}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom: user + logout */}
        <div style={{ padding: "0.75rem 0.5rem", borderTop: "1px solid #1F1F1F" }}>
          <div style={{
            padding: "0.625rem",
            marginBottom: "0.25rem",
            background: "#141414",
            borderRadius: "8px",
          }}>
            <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF", marginBottom: "0.125rem" }}>
              {user?.first_name} {user?.last_name}
            </p>
            <p style={{ fontSize: "0.75rem", color: "#52525B" }}>
              {user?.email}
            </p>
          </div>
          <Link
            href="/"
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              padding: "0.5rem 0.625rem", borderRadius: "7px",
              fontSize: "0.8125rem", color: "#71717A",
              textDecoration: "none", marginBottom: "1px",
            }}
          >
            <Settings size={14} /> Store Settings
          </Link>
          <button
            onClick={handleLogout}
            style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              width: "100%", padding: "0.5rem 0.625rem", borderRadius: "7px",
              background: "transparent", border: "none",
              fontSize: "0.8125rem", color: "#EF4444",
              cursor: "pointer",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <LogOut size={14} /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main Content ─────────────────────────────────── */}
      <div style={{ marginLeft: "220px", flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top bar */}
        <header style={{
          height: "52px", flexShrink: 0,
          background: "#0D0D0D",
          borderBottom: "1px solid #1F1F1F",
          display: "flex", alignItems: "center",
          padding: "0 1.5rem",
          position: "sticky", top: 0, zIndex: 30,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flex: 1 }}>
            {/* Breadcrumb */}
            <Link href="/" style={{
              fontSize: "0.8125rem", color: "#52525B",
              textDecoration: "none",
            }}>
              Store
            </Link>
            <span style={{ color: "#27272A" }}>/</span>
            <span style={{ fontSize: "0.8125rem", color: "#A1A1AA" }}>
              {pathname.split("/").filter(Boolean).map(s =>
                s.charAt(0).toUpperCase() + s.slice(1)
              ).join(" / ")}
            </span>
          </div>

          {/* Quick link to store */}
          <Link
            href="/products"
            target="_blank"
            style={{
              display: "flex", alignItems: "center", gap: "0.375rem",
              padding: "0.375rem 0.875rem",
              background: "#1A1A1A",
              border: "1px solid #27272A",
              borderRadius: "6px",
              fontSize: "0.8125rem", color: "#A1A1AA",
              textDecoration: "none",
            }}
          >
            View Store ↗
          </Link>
        </header>

        {/* Page content */}
        <main style={{ flex: 1, padding: "1.5rem" }}>
          {children}
        </main>
      </div>
    </div>
  );
}
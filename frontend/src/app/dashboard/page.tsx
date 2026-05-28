// frontend/src/app/dashboard/page.tsx
"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Package, Heart, Star, MapPin,
  ShoppingBag, Clock, CheckCircle, XCircle,
  ArrowRight, TrendingUp,
} from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import api from "@/services/api";

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: ordersData } = useQuery({
    queryKey: ["dashboard-orders"],
    queryFn: async () => {
      const res = await api.get("/orders/");
      return res.data;
    },
  });

  const { data: wishlistData } = useQuery({
    queryKey: ["dashboard-wishlist"],
    queryFn: async () => {
      const res = await api.get("/cart/wishlist/");
      return res.data;
    },
  });

  const orders = ordersData?.data || ordersData?.results || [];
  const wishlistCount = wishlistData?.count || wishlistData?.data?.length || 0;

  const orderStats = {
    total:     orders.length,
    pending:   orders.filter((o: any) => o.status === "pending").length,
    delivered: orders.filter((o: any) => o.status === "delivered").length,
    cancelled: orders.filter((o: any) => o.status === "cancelled").length,
  };

  const recentOrders = orders.slice(0, 5);

  const STATUS_COLOR: Record<string, string> = {
    pending:    "#F59E0B",
    confirmed:  "#3B82F6",
    processing: "#06B6D4",
    shipped:    "#8B5CF6",
    delivered:  "#22C55E",
    cancelled:  "#EF4444",
    refunded:   "#EC4899",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* Welcome banner */}
      <div style={{
        background: "linear-gradient(135deg, #141414 0%, #111111 100%)",
        border: "1px solid #1F1F1F",
        borderRadius: "12px",
        padding: "1.5rem",
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: "-40px", right: "-40px",
          width: "200px", height: "200px",
          background: "radial-gradient(circle, rgba(255,215,0,0.05) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <p style={{ fontSize: "0.875rem", color: "#71717A", marginBottom: "0.25rem" }}>
          Good day,
        </p>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.375rem" }}>
          {user?.first_name} {user?.last_name} 👋
        </h1>
        <p style={{ fontSize: "0.875rem", color: "#A1A1AA" }}>
          Here's what's happening with your account
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "1rem" }}>
        {[
          { icon: <ShoppingBag size={20} color="#FFD700" />, label: "Total Orders",   value: orderStats.total,     bg: "rgba(255,215,0,0.08)",  border: "rgba(255,215,0,0.15)" },
          { icon: <Clock size={20} color="#F59E0B" />,       label: "Pending",        value: orderStats.pending,   bg: "rgba(245,158,11,0.08)", border: "rgba(245,158,11,0.15)" },
          { icon: <CheckCircle size={20} color="#22C55E" />, label: "Delivered",      value: orderStats.delivered, bg: "rgba(34,197,94,0.08)",  border: "rgba(34,197,94,0.15)" },
          { icon: <Heart size={20} color="#EF4444" />,       label: "Wishlist Items", value: wishlistCount,        bg: "rgba(239,68,68,0.08)",  border: "rgba(239,68,68,0.15)" },
        ].map((stat) => (
          <div key={stat.label} style={{
            background: stat.bg,
            border: `1px solid ${stat.border}`,
            borderRadius: "12px",
            padding: "1.25rem",
          }}>
            <div style={{ marginBottom: "0.75rem" }}>{stat.icon}</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 900, color: "#FFFFFF", lineHeight: 1, marginBottom: "0.25rem" }}>
              {stat.value}
            </div>
            <div style={{ fontSize: "0.8125rem", color: "#71717A" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Quick links */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "0.75rem" }}>
        {[
          { href: "/dashboard/orders",    icon: <Package size={18} />,  label: "View All Orders",    color: "#3B82F6" },
          { href: "/dashboard/addresses", icon: <MapPin size={18} />,   label: "Manage Addresses",   color: "#22C55E" },
          { href: "/dashboard/wishlist",  icon: <Heart size={18} />,    label: "My Wishlist",        color: "#EF4444" },
          { href: "/dashboard/profile",   icon: <Star size={18} />,     label: "Edit Profile",       color: "#F59E0B" },
        ].map((item) => (
          <Link key={item.href} href={item.href} style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "0.875rem 1rem",
            background: "#111111",
            border: "1px solid #1F1F1F",
            borderRadius: "10px",
            textDecoration: "none",
            transition: "all 0.15s ease",
          }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "#27272A";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "#1F1F1F";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
              <span style={{ color: item.color }}>{item.icon}</span>
              <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF" }}>{item.label}</span>
            </div>
            <ArrowRight size={14} color="#52525B" />
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      <div style={{
        background: "#111111",
        border: "1px solid #1F1F1F",
        borderRadius: "12px",
        overflow: "hidden",
      }}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1.125rem 1.25rem",
          borderBottom: "1px solid #1F1F1F",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <TrendingUp size={16} color="#FFD700" />
            <h2 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF" }}>
              Recent Orders
            </h2>
          </div>
          <Link href="/dashboard/orders" style={{
            fontSize: "0.8125rem", color: "#FFD700",
            textDecoration: "none",
            display: "flex", alignItems: "center", gap: "0.25rem",
          }}>
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center" }}>
            <ShoppingBag size={36} color="#27272A" style={{ margin: "0 auto 0.75rem", display: "block" }} />
            <p style={{ color: "#52525B", marginBottom: "1rem" }}>No orders yet</p>
            <Link href="/products" style={{
              display: "inline-flex", alignItems: "center", gap: "0.375rem",
              padding: "0.625rem 1.25rem",
              background: "#FFD700", color: "#0A0A0A",
              borderRadius: "8px", fontWeight: 700,
              fontSize: "0.875rem", textDecoration: "none",
            }}>
              Start Shopping <ArrowRight size={14} />
            </Link>
          </div>
        ) : (
          <div>
            {recentOrders.map((order: any, i: number) => (
              <Link
                key={order.id}
                href={`/dashboard/orders/${order.order_number}`}
                style={{
                  display: "flex", alignItems: "center",
                  justifyContent: "space-between",
                  padding: "1rem 1.25rem",
                  borderBottom: i < recentOrders.length - 1 ? "1px solid #1A1A1A" : "none",
                  textDecoration: "none",
                  transition: "background 0.15s ease",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "#141414")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
                  <div style={{
                    width: "36px", height: "36px",
                    background: "#1A1A1A",
                    borderRadius: "8px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0,
                  }}>
                    <Package size={16} color="#71717A" />
                  </div>
                  <div>
                    <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF", marginBottom: "0.125rem" }}>
                      #{order.order_number}
                    </p>
                    <p style={{ fontSize: "0.75rem", color: "#71717A" }}>
                      {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      {" · "}{order.total_items} item{order.total_items !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <span style={{
                    padding: "3px 8px",
                    background: `${STATUS_COLOR[order.status] || "#71717A"}18`,
                    color: STATUS_COLOR[order.status] || "#71717A",
                    fontSize: "0.75rem", fontWeight: 600,
                    borderRadius: "9999px",
                  }}>
                    {order.status_display || order.status}
                  </span>
                  <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFD700" }}>
                    ৳{Number(order.total).toLocaleString()}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
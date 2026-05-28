// frontend/src/app/admin/page.tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
  ShoppingBag, Users, Package, DollarSign,
  TrendingUp, Clock, CheckCircle, XCircle,
  ArrowRight, ArrowUpRight,
} from "lucide-react";
import api from "@/services/api";

export default function AdminDashboardPage() {
  const { data: ordersData } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const res = await api.get("/orders/admin/list/");
      return res.data;
    },
  });

  const { data: productsData } = useQuery({
    queryKey: ["admin-products-count"],
    queryFn: async () => {
      const res = await api.get("/products/?ordering=-created_at");
      return res.data;
    },
  });

  const orders = ordersData?.data || ordersData?.results || [];
  const products = productsData?.results || [];
  const totalProducts = productsData?.count || 0;

  const stats = {
    totalOrders:   orders.length,
    totalRevenue:  orders.filter((o: any) => o.payment_status === "paid")
                        .reduce((s: number, o: any) => s + Number(o.total), 0),
    pendingOrders: orders.filter((o: any) => o.status === "pending").length,
    delivered:     orders.filter((o: any) => o.status === "delivered").length,
  };

  const recentOrders = orders.slice(0, 8);

  const STATUS_COLOR: Record<string, string> = {
    pending:    "#F59E0B",
    confirmed:  "#3B82F6",
    processing: "#06B6D4",
    shipped:    "#8B5CF6",
    delivered:  "#22C55E",
    cancelled:  "#EF4444",
  };

  const STAT_CARDS = [
    {
      label: "Total Revenue",
      value: `৳${stats.totalRevenue.toLocaleString()}`,
      icon: <DollarSign size={20} />,
      color: "#22C55E",
      bg: "rgba(34,197,94,0.08)",
      border: "rgba(34,197,94,0.15)",
      sub: "From paid orders",
    },
    {
      label: "Total Orders",
      value: stats.totalOrders,
      icon: <ShoppingBag size={20} />,
      color: "#3B82F6",
      bg: "rgba(59,130,246,0.08)",
      border: "rgba(59,130,246,0.15)",
      sub: `${stats.pendingOrders} pending`,
    },
    {
      label: "Products",
      value: totalProducts,
      icon: <Package size={20} />,
      color: "#FFD700",
      bg: "rgba(255,215,0,0.08)",
      border: "rgba(255,215,0,0.15)",
      sub: "In catalog",
    },
    {
      label: "Delivered",
      value: stats.delivered,
      icon: <CheckCircle size={20} />,
      color: "#8B5CF6",
      bg: "rgba(139,92,246,0.08)",
      border: "rgba(139,92,246,0.15)",
      sub: "Successfully",
    },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

      {/* Header */}
      <div>
        <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.25rem" }}>
          Dashboard Overview
        </h1>
        <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
          Welcome back! Here's what's happening in your store.
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem" }}>
        {STAT_CARDS.map((card) => (
          <div key={card.label} style={{
            background: card.bg,
            border: `1px solid ${card.border}`,
            borderRadius: "12px",
            padding: "1.25rem",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.875rem" }}>
              <div style={{
                width: "38px", height: "38px",
                background: `${card.color}18`,
                borderRadius: "8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                color: card.color,
              }}>
                {card.icon}
              </div>
              <ArrowUpRight size={14} color="#52525B" />
            </div>
            <div style={{ fontSize: "1.625rem", fontWeight: 900, color: "#FFFFFF", lineHeight: 1, marginBottom: "0.25rem" }}>
              {card.value}
            </div>
            <div style={{ fontSize: "0.8125rem", color: "#71717A", marginBottom: "0.125rem" }}>
              {card.label}
            </div>
            <div style={{ fontSize: "0.75rem", color: "#52525B" }}>{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.75rem" }}>
        {[
          { href: "/admin/products/new", label: "Add Product",    color: "#FFD700", bg: "rgba(255,215,0,0.08)" },
          { href: "/admin/orders",       label: "View Orders",    color: "#3B82F6", bg: "rgba(59,130,246,0.08)" },
          { href: "/admin/reviews",      label: "Moderate Reviews", color: "#F59E0B", bg: "rgba(245,158,11,0.08)" },
          { href: "/admin/customers",    label: "View Customers", color: "#22C55E", bg: "rgba(34,197,94,0.08)" },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "0.875rem 1rem",
              background: action.bg,
              border: `1px solid ${action.color}22`,
              borderRadius: "10px",
              textDecoration: "none",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          >
            <span style={{ fontSize: "0.875rem", fontWeight: 600, color: action.color }}>
              {action.label}
            </span>
            <ArrowRight size={14} color={action.color} />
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
          padding: "1rem 1.25rem",
          borderBottom: "1px solid #1F1F1F",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <TrendingUp size={16} color="#FFD700" />
            <h2 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF" }}>
              Recent Orders
            </h2>
          </div>
          <Link href="/admin/orders" style={{
            fontSize: "0.8125rem", color: "#FFD700",
            textDecoration: "none",
            display: "flex", alignItems: "center", gap: "0.25rem",
          }}>
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ padding: "2.5rem", textAlign: "center" }}>
            <ShoppingBag size={32} color="#27272A" style={{ margin: "0 auto 0.75rem", display: "block" }} />
            <p style={{ color: "#52525B" }}>No orders yet</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #1A1A1A" }}>
                  {["Order #", "Customer", "Items", "Total", "Payment", "Status", "Date", "Action"].map((h) => (
                    <th key={h} style={{
                      padding: "0.625rem 1rem",
                      textAlign: "left",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                      color: "#52525B",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      whiteSpace: "nowrap",
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order: any) => (
                  <tr
                    key={order.id}
                    style={{ borderBottom: "1px solid #141414", transition: "background 0.1s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#141414")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", fontWeight: 700, color: "#FFD700", whiteSpace: "nowrap" }}>
                      #{order.order_number}
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "#FFFFFF", whiteSpace: "nowrap" }}>
                      {order.customer_name || "Guest"}
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "#A1A1AA" }}>
                      {order.total_items}
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", fontWeight: 700, color: "#FFFFFF", whiteSpace: "nowrap" }}>
                      ৳{Number(order.total).toLocaleString()}
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <span style={{
                        padding: "2px 8px",
                        background: order.payment_status === "paid" ? "rgba(34,197,94,0.1)" : "rgba(245,158,11,0.1)",
                        color: order.payment_status === "paid" ? "#22C55E" : "#F59E0B",
                        fontSize: "0.7rem", fontWeight: 700, borderRadius: "4px",
                      }}>
                        {order.payment_status}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <span style={{
                        padding: "2px 8px",
                        background: `${STATUS_COLOR[order.status] || "#71717A"}18`,
                        color: STATUS_COLOR[order.status] || "#71717A",
                        fontSize: "0.7rem", fontWeight: 700, borderRadius: "4px",
                        whiteSpace: "nowrap",
                      }}>
                        {order.status_display || order.status}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.75rem", color: "#52525B", whiteSpace: "nowrap" }}>
                      {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <Link
                        href={`/admin/orders/${order.order_number}`}
                        style={{
                          fontSize: "0.75rem", color: "#FFD700",
                          textDecoration: "none",
                        }}
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Recent products */}
      <div style={{
        background: "#111111",
        border: "1px solid #1F1F1F",
        borderRadius: "12px",
        overflow: "hidden",
      }}>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1rem 1.25rem",
          borderBottom: "1px solid #1F1F1F",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Package size={16} color="#FFD700" />
            <h2 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF" }}>
              Recent Products
            </h2>
          </div>
          <Link href="/admin/products" style={{
            fontSize: "0.8125rem", color: "#FFD700",
            textDecoration: "none",
            display: "flex", alignItems: "center", gap: "0.25rem",
          }}>
            View all <ArrowRight size={13} />
          </Link>
        </div>

        {products.length === 0 ? (
          <div style={{ padding: "2.5rem", textAlign: "center" }}>
            <Package size={32} color="#27272A" style={{ margin: "0 auto 0.75rem", display: "block" }} />
            <p style={{ color: "#52525B", marginBottom: "1rem" }}>No products yet</p>
            <Link href="/admin/products/new" style={{
              padding: "0.5rem 1rem",
              background: "#FFD700", color: "#0A0A0A",
              borderRadius: "6px", fontWeight: 700,
              fontSize: "0.875rem", textDecoration: "none",
            }}>
              Add First Product
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #1A1A1A" }}>
                  {["Product", "Category", "Price", "Stock", "Status"].map((h) => (
                    <th key={h} style={{
                      padding: "0.625rem 1rem", textAlign: "left",
                      fontSize: "0.75rem", fontWeight: 600,
                      color: "#52525B", textTransform: "uppercase",
                      letterSpacing: "0.05em",
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 6).map((p: any) => (
                  <tr
                    key={p.id}
                    style={{ borderBottom: "1px solid #141414", transition: "background 0.1s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#141414")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                        <div style={{
                          width: "36px", height: "36px",
                          background: "#1A1A1A", borderRadius: "6px",
                          overflow: "hidden", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {p.primary_image ? (
                            <img
                              src={`http://localhost:8000${p.primary_image.image}`}
                              alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                          ) : <span style={{ fontSize: "1rem" }}>🎮</span>}
                        </div>
                        <Link href={`/admin/products/${p.slug}`} style={{
                          fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF",
                          textDecoration: "none",
                          maxWidth: "180px", overflow: "hidden",
                          textOverflow: "ellipsis", whiteSpace: "nowrap",
                          display: "block",
                        }}>
                          {p.name}
                        </Link>
                      </div>
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "#A1A1AA" }}>
                      {p.category?.name || "—"}
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", fontWeight: 700, color: "#FFD700" }}>
                      ৳{Number(p.price).toLocaleString()}
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <span style={{
                        fontSize: "0.8125rem",
                        color: p.in_stock ? "#22C55E" : "#EF4444",
                        fontWeight: 500,
                      }}>
                        {p.in_stock ? "In Stock" : "Out of Stock"}
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <span style={{
                        padding: "2px 8px",
                        background: p.is_active ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
                        color: p.is_active ? "#22C55E" : "#EF4444",
                        fontSize: "0.7rem", fontWeight: 700, borderRadius: "4px",
                      }}>
                        {p.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
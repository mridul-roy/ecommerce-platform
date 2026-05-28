// frontend/src/app/dashboard/orders/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Package, ArrowRight, Search } from "lucide-react";
import api from "@/services/api";

const STATUS_COLOR: Record<string, string> = {
  pending:    "#F59E0B",
  confirmed:  "#3B82F6",
  processing: "#06B6D4",
  shipped:    "#8B5CF6",
  delivered:  "#22C55E",
  cancelled:  "#EF4444",
  refunded:   "#EC4899",
};

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending",   label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped",   label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OrdersPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["orders", statusFilter],
    queryFn: async () => {
      const params = statusFilter ? `?status=${statusFilter}` : "";
      const res = await api.get(`/orders/${params}`);
      return res.data;
    },
  });

  const allOrders = data?.data || data?.results || [];
  const orders = search
    ? allOrders.filter((o: any) =>
        o.order_number.toLowerCase().includes(search.toLowerCase())
      )
    : allOrders;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.25rem" }}>
          My Orders
        </h1>
        <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
          Track and manage all your orders
        </p>
      </div>

      {/* Search */}
      <div style={{ position: "relative" }}>
        <Search size={15} color="#71717A" style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)" }} />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by order number..."
          className="input"
          style={{ paddingLeft: "2.5rem" }}
        />
      </div>

      {/* Status filter tabs */}
      <div style={{ display: "flex", gap: "0.375rem", overflowX: "auto", paddingBottom: "2px" }}>
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            style={{
              padding: "0.5rem 1rem",
              background: statusFilter === tab.value ? "rgba(255,215,0,0.1)" : "#111111",
              border: `1px solid ${statusFilter === tab.value ? "rgba(255,215,0,0.3)" : "#1F1F1F"}`,
              borderRadius: "8px",
              fontSize: "0.8125rem",
              fontWeight: statusFilter === tab.value ? 600 : 400,
              color: statusFilter === tab.value ? "#FFD700" : "#A1A1AA",
              cursor: "pointer",
              whiteSpace: "nowrap",
              transition: "all 0.15s ease",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Orders list */}
      <div style={{
        background: "#111111",
        border: "1px solid #1F1F1F",
        borderRadius: "12px",
        overflow: "hidden",
      }}>
        {isLoading ? (
          <div style={{ padding: "2rem", display: "flex", flexDirection: "column", gap: "0.875rem" }}>
            {[1,2,3].map(i => (
              <div key={i} style={{
                height: "72px", borderRadius: "8px",
                background: "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.04) 50%,#1a1a1a 100%)",
                backgroundSize: "200% 100%",
                animation: "orsk 1.5s infinite",
              }} />
            ))}
            <style>{`@keyframes orsk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
          </div>
        ) : orders.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center" }}>
            <Package size={40} color="#27272A" style={{ margin: "0 auto 0.875rem", display: "block" }} />
            <p style={{ color: "#71717A", marginBottom: "1.25rem" }}>
              {statusFilter ? `No ${statusFilter} orders found` : "You haven't placed any orders yet"}
            </p>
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
          orders.map((order: any, i: number) => (
            <Link
              key={order.id}
              href={`/dashboard/orders/${order.order_number}`}
              style={{
                display: "flex", alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem 1.25rem",
                borderBottom: i < orders.length - 1 ? "1px solid #1A1A1A" : "none",
                textDecoration: "none",
                transition: "background 0.15s ease",
                gap: "1rem",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "#141414")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", minWidth: 0 }}>
                <div style={{
                  width: "40px", height: "40px",
                  background: "#1A1A1A",
                  borderRadius: "8px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <Package size={18} color="#71717A" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.125rem" }}>
                    #{order.order_number}
                  </p>
                  <p style={{ fontSize: "0.75rem", color: "#71717A" }}>
                    {new Date(order.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    {" · "}{order.total_items} item{order.total_items !== 1 ? "s" : ""}
                    {" · "}{order.payment_method_display || order.payment_method}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "0.875rem", flexShrink: 0 }}>
                <span style={{
                  padding: "3px 10px",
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
                <ArrowRight size={14} color="#52525B" />
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
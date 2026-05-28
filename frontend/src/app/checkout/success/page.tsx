// frontend/src/app/checkout/success/page.tsx
"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { CheckCircle, Package, ArrowRight, Home } from "lucide-react";
import api from "@/services/api";

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order");

  const { data: order } = useQuery({
    queryKey: ["order-success", orderNumber],
    queryFn: async () => {
      const res = await api.get(`/orders/${orderNumber}/`);
      return res.data.data;
    },
    enabled: !!orderNumber,
  });

  return (
    <div style={{
      backgroundColor: "#0A0A0A",
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem 1rem",
    }}>
      <div style={{
        maxWidth: "520px",
        width: "100%",
        textAlign: "center",
      }}>
        {/* Success icon */}
        <div style={{
          width: "80px", height: "80px",
          background: "rgba(34,197,94,0.1)",
          border: "2px solid rgba(34,197,94,0.3)",
          borderRadius: "50%",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 1.5rem",
          animation: "pop-in 0.5s ease",
        }}>
          <CheckCircle size={40} color="#22C55E" />
        </div>

        <h1 style={{ fontSize: "1.875rem", fontWeight: 900, color: "#FFFFFF", marginBottom: "0.5rem" }}>
          Order Placed! 🎉
        </h1>
        <p style={{ fontSize: "1rem", color: "#A1A1AA", marginBottom: "0.5rem" }}>
          Thank you for your order. We'll process it right away!
        </p>
        {orderNumber && (
          <p style={{ fontSize: "0.875rem", color: "#71717A", marginBottom: "2rem" }}>
            Order number:{" "}
            <span style={{ color: "#FFD700", fontWeight: 700, fontFamily: "monospace" }}>
              {orderNumber}
            </span>
          </p>
        )}

        {/* Order details card */}
        {order && (
          <div style={{
            background: "#111111",
            border: "1px solid #1F1F1F",
            borderRadius: "12px",
            padding: "1.25rem",
            marginBottom: "1.5rem",
            textAlign: "left",
          }}>
            <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1rem" }}>
              Order Details
            </h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "1rem" }}>
              {order.items?.map((item: any) => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                  <span style={{ color: "#A1A1AA" }}>{item.product_name} × {item.quantity}</span>
                  <span style={{ color: "#FFFFFF" }}>৳{Number(item.total_price).toLocaleString()}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: "1px solid #27272A", paddingTop: "0.75rem", display: "flex", flexDirection: "column", gap: "0.375rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                <span style={{ color: "#A1A1AA" }}>Shipping</span>
                <span style={{ color: Number(order.shipping_cost) === 0 ? "#22C55E" : "#FFFFFF" }}>
                  {Number(order.shipping_cost) === 0 ? "FREE" : `৳${Number(order.shipping_cost).toLocaleString()}`}
                </span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontWeight: 700, color: "#FFFFFF" }}>Total</span>
                <span style={{ fontWeight: 900, color: "#FFD700" }}>৳{Number(order.total).toLocaleString()}</span>
              </div>
            </div>

            <div style={{
              display: "flex", alignItems: "center", gap: "0.5rem",
              marginTop: "1rem", padding: "0.625rem 0.875rem",
              background: "rgba(255,215,0,0.06)",
              border: "1px solid rgba(255,215,0,0.15)",
              borderRadius: "6px",
            }}>
              <Package size={14} color="#FFD700" />
              <span style={{ fontSize: "0.8125rem", color: "#A1A1AA" }}>
                Payment: <span style={{ color: "#FFD700" }}>{order.payment_method_display}</span>
              </span>
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <Link href="/dashboard/orders" style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
            padding: "0.875rem",
            background: "#FFD700", color: "#0A0A0A",
            borderRadius: "8px", fontWeight: 700,
            textDecoration: "none",
          }}>
            <Package size={16} /> Track My Order <ArrowRight size={16} />
          </Link>
          <Link href="/products" style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
            padding: "0.875rem",
            background: "#1A1A1A",
            border: "1px solid #27272A",
            borderRadius: "8px",
            color: "#FFFFFF", fontWeight: 600,
            textDecoration: "none",
          }}>
            <Home size={16} /> Continue Shopping
          </Link>
        </div>
      </div>

      <style>{`
        @keyframes pop-in {
          from { opacity: 0; transform: scale(0.5); }
          to   { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}
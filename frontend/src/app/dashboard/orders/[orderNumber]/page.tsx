// frontend/src/app/dashboard/orders/[orderNumber]/page.tsx
"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import Link from "next/link";
import {
  ArrowLeft, Package, MapPin, CreditCard,
  Clock, CheckCircle, Truck, XCircle,
} from "lucide-react";
import api from "@/services/api";
import { toast } from "sonner";

const STATUS_COLOR: Record<string, string> = {
  pending:    "#F59E0B",
  confirmed:  "#3B82F6",
  processing: "#06B6D4",
  shipped:    "#8B5CF6",
  delivered:  "#22C55E",
  cancelled:  "#EF4444",
};

const TIMELINE = [
  { status: "pending",   label: "Order Placed",  icon: <Clock size={16} /> },
  { status: "confirmed", label: "Confirmed",      icon: <CheckCircle size={16} /> },
  { status: "shipped",   label: "Shipped",        icon: <Truck size={16} /> },
  { status: "delivered", label: "Delivered",      icon: <Package size={16} /> },
];

export default function OrderDetailPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const router = useRouter();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["order", orderNumber],
    queryFn: async () => {
      const res = await api.get(`/orders/${orderNumber}/`);
      return res.data.data;
    },
  });

  const cancelOrder = useMutation({
    mutationFn: async () => {
      await api.post(`/orders/${orderNumber}/cancel/`, { reason: "Cancelled by customer" });
    },
    onSuccess: () => {
      toast.success("Order cancelled successfully");
      refetch();
    },
    onError: () => toast.error("Could not cancel this order"),
  });

  if (isLoading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {[1,2,3].map(i => (
          <div key={i} style={{
            height: "120px", borderRadius: "12px",
            background: "linear-gradient(90deg,#111 0%,rgba(255,255,255,.04) 50%,#111 100%)",
            backgroundSize: "200% 100%",
            animation: "odsk 1.5s infinite",
          }} />
        ))}
        <style>{`@keyframes odsk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
      </div>
    );
  }

  if (!data) return (
    <div style={{ textAlign: "center", padding: "3rem" }}>
      <p style={{ color: "#71717A" }}>Order not found</p>
    </div>
  );

  const currentStatusIndex = TIMELINE.findIndex(t => t.status === data.status);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap" }}>
        <button
          onClick={() => router.back()}
          style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            background: "transparent", border: "none",
            fontSize: "0.875rem", color: "#71717A",
            cursor: "pointer",
          }}
        >
          <ArrowLeft size={15} /> Back
        </button>
        <div>
          <h1 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#FFFFFF" }}>
            Order #{data.order_number}
          </h1>
          <p style={{ fontSize: "0.8125rem", color: "#71717A" }}>
            Placed on {new Date(data.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </div>
        <span style={{
          marginLeft: "auto",
          padding: "4px 12px",
          background: `${STATUS_COLOR[data.status] || "#71717A"}18`,
          color: STATUS_COLOR[data.status] || "#71717A",
          fontSize: "0.8125rem", fontWeight: 700,
          borderRadius: "9999px",
        }}>
          {data.status_display || data.status}
        </span>
      </div>

      {/* Timeline */}
      {data.status !== "cancelled" && (
        <div style={{
          background: "#111111", border: "1px solid #1F1F1F",
          borderRadius: "12px", padding: "1.25rem",
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            {TIMELINE.map((step, i) => {
              const done    = i <= currentStatusIndex;
              const current = i === currentStatusIndex;
              return (
                <div key={step.status} style={{ display: "flex", alignItems: "center", flex: i < TIMELINE.length - 1 ? 1 : "none" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.375rem" }}>
                    <div style={{
                      width: "36px", height: "36px",
                      borderRadius: "50%",
                      background: done ? (current ? "#FFD700" : "#22C55E") : "#1A1A1A",
                      border: `2px solid ${done ? (current ? "#FFD700" : "#22C55E") : "#27272A"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: done ? "#0A0A0A" : "#52525B",
                    }}>
                      {step.icon}
                    </div>
                    <span style={{ fontSize: "0.7rem", color: done ? "#FFFFFF" : "#52525B", fontWeight: done ? 600 : 400, whiteSpace: "nowrap" }}>
                      {step.label}
                    </span>
                  </div>
                  {i < TIMELINE.length - 1 && (
                    <div style={{ flex: 1, height: "2px", background: i < currentStatusIndex ? "#22C55E" : "#27272A", margin: "0 0.5rem", marginBottom: "1.25rem" }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tracking */}
      {data.tracking_number && (
        <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "12px", padding: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.375rem" }}>
            <Truck size={16} color="#8B5CF6" />
            <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF" }}>Tracking</span>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#A1A1AA" }}>
            Tracking #: <span style={{ color: "#FFD700", fontFamily: "monospace" }}>{data.tracking_number}</span>
          </p>
        </div>
      )}

      {/* Items */}
      <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "12px", overflow: "hidden" }}>
        <div style={{ padding: "1rem 1.25rem", borderBottom: "1px solid #1F1F1F" }}>
          <h3 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF" }}>
            Order Items
          </h3>
        </div>
        {data.items?.map((item: any, i: number) => (
          <div key={item.id} style={{
            display: "flex", alignItems: "center", gap: "1rem",
            padding: "0.875rem 1.25rem",
            borderBottom: i < data.items.length - 1 ? "1px solid #1A1A1A" : "none",
          }}>
            <div style={{ width: "44px", height: "44px", background: "#1A1A1A", borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Package size={18} color="#52525B" />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.product_name}
              </p>
              {item.variant_name && (
                <p style={{ fontSize: "0.75rem", color: "#71717A" }}>{item.variant_name}</p>
              )}
              <p style={{ fontSize: "0.75rem", color: "#71717A" }}>
                ৳{Number(item.unit_price).toLocaleString()} × {item.quantity}
              </p>
            </div>
            <span style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFD700", flexShrink: 0 }}>
              ৳{Number(item.total_price).toLocaleString()}
            </span>
          </div>
        ))}

        {/* Totals */}
        <div style={{ padding: "1rem 1.25rem", borderTop: "1px solid #1F1F1F", background: "#0F0F0F" }}>
          {[
            { label: "Subtotal",  value: `৳${Number(data.subtotal).toLocaleString()}` },
            { label: "Shipping",  value: Number(data.shipping_cost) === 0 ? "FREE" : `৳${Number(data.shipping_cost).toLocaleString()}` },
            { label: "Discount",  value: Number(data.discount_amount) > 0 ? `-৳${Number(data.discount_amount).toLocaleString()}` : "—" },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem", marginBottom: "0.375rem" }}>
              <span style={{ color: "#71717A" }}>{row.label}</span>
              <span style={{ color: "#A1A1AA" }}>{row.value}</span>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "space-between", paddingTop: "0.625rem", borderTop: "1px solid #27272A", marginTop: "0.375rem" }}>
            <span style={{ fontWeight: 700, color: "#FFFFFF" }}>Total</span>
            <span style={{ fontWeight: 900, fontSize: "1.0625rem", color: "#FFD700" }}>
              ৳{Number(data.total).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Shipping + Payment */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="od-cols">
        <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "12px", padding: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.875rem" }}>
            <MapPin size={15} color="#3B82F6" />
            <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF" }}>Shipping Address</span>
          </div>
          <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF", marginBottom: "0.25rem" }}>{data.shipping_full_name}</p>
          <p style={{ fontSize: "0.8125rem", color: "#A1A1AA", lineHeight: 1.6 }}>
            {data.shipping_address_line1}<br />
            {data.shipping_address_line2 && <>{data.shipping_address_line2}<br /></>}
            {data.shipping_city}, {data.shipping_country}
          </p>
          {data.shipping_phone && <p style={{ fontSize: "0.8125rem", color: "#71717A", marginTop: "0.25rem" }}>{data.shipping_phone}</p>}
        </div>

        <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "12px", padding: "1.25rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.875rem" }}>
            <CreditCard size={15} color="#22C55E" />
            <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFFFFF" }}>Payment</span>
          </div>
          <p style={{ fontSize: "0.875rem", color: "#A1A1AA", marginBottom: "0.375rem" }}>
            Method: <span style={{ color: "#FFFFFF", fontWeight: 600 }}>{data.payment_method_display || data.payment_method}</span>
          </p>
          <p style={{ fontSize: "0.875rem", color: "#A1A1AA" }}>
            Status:{" "}
            <span style={{ color: data.payment_status === "paid" ? "#22C55E" : "#F59E0B", fontWeight: 600 }}>
              {data.payment_status_display || data.payment_status}
            </span>
          </p>
        </div>
      </div>

      {/* Cancel button */}
      {data.can_cancel && (
        <button
          onClick={() => {
            if (confirm("Are you sure you want to cancel this order?")) {
              cancelOrder.mutate();
            }
          }}
          disabled={cancelOrder.isPending}
          style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
            padding: "0.75rem",
            background: "rgba(239,68,68,0.08)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: "8px",
            color: "#EF4444", fontWeight: 600,
            cursor: "pointer", fontSize: "0.875rem",
          }}
        >
          <XCircle size={16} />
          {cancelOrder.isPending ? "Cancelling..." : "Cancel Order"}
        </button>
      )}

      <style>{`
        .od-cols { grid-template-columns: 1fr 1fr; }
        @media (max-width: 640px) { .od-cols { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}
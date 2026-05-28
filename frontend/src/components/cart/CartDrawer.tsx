// frontend/src/components/cart/CartDrawer.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  X, ShoppingBag, Plus, Minus, Trash2, ArrowRight,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";

// ── Simple skeleton block ────────────────────────────────────
const Skeleton = ({ w, h }: { w: string; h: string }) => (
  <div
    style={{
      width: w, height: h, borderRadius: "6px",
      background: "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.05) 50%,#1a1a1a 100%)",
      backgroundSize: "200% 100%",
      animation: "shimmer 1.5s infinite",
    }}
  />
);

export function CartDrawer() {
  const { isOpen, closeCart, items, totalItems, subtotal, isLoading } =
    useCartStore();

  // lock body scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  if (!isOpen) return null;

  const shipping = subtotal >= 2000 ? 0 : 60;
  const total = subtotal + shipping;

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={closeCart}
        style={{
          position: "fixed", inset: 0,
          backgroundColor: "rgba(0,0,0,.75)",
          backdropFilter: "blur(2px)",
          zIndex: 55,
          animation: "fade-in .2s ease",
        }}
      />

      {/* Drawer */}
      <div
        style={{
          position: "fixed", top: 0, right: 0, bottom: 0,
          width: "100%", maxWidth: "420px",
          backgroundColor: "#111",
          borderLeft: "1px solid #27272a",
          zIndex: 60,
          display: "flex", flexDirection: "column",
          animation: "slide-in-right .3s ease",
        }}
      >
        {/* ── Header ─────────────────────────────────────── */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          padding: "1.25rem 1.5rem",
          borderBottom: "1px solid #27272a",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
            <ShoppingBag size={20} color="#FFD700" />
            <h2 style={{ fontSize: "1rem", fontWeight: 700, color: "#fff" }}>
              Your Cart
            </h2>
            {totalItems > 0 && (
              <span style={{
                background: "#FFD700", color: "#0a0a0a",
                fontSize: ".7rem", fontWeight: 700,
                padding: "2px 8px", borderRadius: "9999px",
              }}>
                {totalItems}
              </span>
            )}
          </div>

          <button
            onClick={closeCart}
            style={{
              padding: "6px", background: "transparent",
              border: "1px solid #27272a", borderRadius: "8px",
              cursor: "pointer", display: "flex",
            }}
          >
            <X size={16} color="#a1a1aa" />
          </button>
        </div>

        {/* ── Items ──────────────────────────────────────── */}
        <div style={{ flex: 1, overflowY: "auto", padding: "1rem 1.5rem" }}>

          {isLoading ? (
            // Skeleton
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ display: "flex", gap: "1rem" }}>
                  <Skeleton w="72px" h="72px" />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: ".5rem" }}>
                    <Skeleton w="80%" h="16px" />
                    <Skeleton w="40%" h="14px" />
                    <Skeleton w="60%" h="14px" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            // Empty state
            <div style={{
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              height: "100%", gap: "1rem", paddingTop: "4rem",
              textAlign: "center",
            }}>
              <div style={{
                width: "80px", height: "80px",
                background: "#1a1a1a", borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <ShoppingBag size={36} color="#3f3f46" />
              </div>
              <div>
                <p style={{ fontWeight: 600, color: "#fff", marginBottom: ".375rem" }}>
                  Your cart is empty
                </p>
                <p style={{ fontSize: ".875rem", color: "#71717a" }}>
                  Add some products to get started
                </p>
              </div>
              <button onClick={closeCart} style={{
                padding: ".625rem 1.5rem",
                background: "#FFD700", color: "#0a0a0a",
                border: "none", borderRadius: "8px",
                fontWeight: 600, cursor: "pointer",
              }}>
                Start Shopping
              </button>
            </div>
          ) : (
            // Items list
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {items.map((item) => (
                <CartItem key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* ── Footer ─────────────────────────────────────── */}
        {items.length > 0 && (
          <div style={{ padding: "1.25rem 1.5rem", borderTop: "1px solid #27272a" }}>

            {/* Summary */}
            <div style={{ display: "flex", flexDirection: "column", gap: ".5rem", marginBottom: "1rem" }}>
              <Row label="Subtotal" value={`৳${Number(subtotal).toLocaleString()}`} />
              <Row
                label="Shipping"
                value={shipping === 0 ? "FREE" : `৳${shipping}`}
                valueColor={shipping === 0 ? "#22c55e" : "#fff"}
              />
              {shipping > 0 && (
                <p style={{ fontSize: ".75rem", color: "#71717a" }}>
                  Add ৳{(2000 - subtotal).toLocaleString()} more for free shipping
                </p>
              )}
              <div style={{
                display: "flex", justifyContent: "space-between",
                paddingTop: ".625rem",
                borderTop: "1px solid #27272a",
              }}>
                <span style={{ fontWeight: 700, color: "#fff" }}>Total</span>
                <span style={{ fontWeight: 700, fontSize: "1.125rem", color: "#FFD700" }}>
                  ৳{Number(total).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: ".625rem" }}>
              <Link
                href="/checkout"
                onClick={closeCart}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  gap: ".5rem",
                  padding: ".875rem",
                  background: "#FFD700", color: "#0a0a0a",
                  borderRadius: "8px", fontWeight: 700,
                  fontSize: ".9375rem",
                  textDecoration: "none",
                  transition: "background .2s",
                }}
              >
                Checkout <ArrowRight size={16} />
              </Link>
              <Link
                href="/cart"
                onClick={closeCart}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "center",
                  padding: ".75rem",
                  background: "#1a1a1a",
                  border: "1px solid #27272a",
                  borderRadius: "8px",
                  color: "#fff",
                  fontSize: ".875rem",
                  textDecoration: "none",
                }}
              >
                View Full Cart
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* shimmer keyframe */}
      <style>{`
        @keyframes shimmer {
          from { background-position: -200% 0 }
          to   { background-position:  200% 0 }
        }
      `}</style>
    </>
  );
}

// ── Sub-components ─────────────────────────────────────────

function CartItem({ item }: { item: any }) {
  const { setCart, items, totalItems, subtotal } = useCartStore();

  const handleRemove = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/cart/items/${item.id}/remove/`,
        { method: "DELETE", credentials: "include" }
      );
      if (res.ok) {
        const data = await res.json();
        setCart(
          data.data.items,
          data.data.total_items,
          data.data.subtotal
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleQty = async (qty: number) => {
    if (qty < 1) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/cart/items/${item.id}/`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ quantity: qty }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        setCart(
          data.data.items,
          data.data.total_items,
          data.data.subtotal
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{
      display: "flex", gap: ".875rem",
      padding: "1rem",
      background: "#141414",
      borderRadius: "10px",
      border: "1px solid #27272a",
    }}>
      {/* Image */}
      <div style={{
        width: "72px", height: "72px",
        background: "#1a1a1a", borderRadius: "8px",
        overflow: "hidden", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {item.product?.primary_image ? (
          <img
            src={`http://localhost:8000${item.product.primary_image.image}`}
            alt={item.product.name}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <ShoppingBag size={24} color="#3f3f46" />
        )}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <Link
          href={`/products/${item.product?.slug}`}
          style={{
            fontSize: ".875rem", fontWeight: 500, color: "#fff",
            display: "block",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            marginBottom: ".375rem",
          }}
        >
          {item.product?.name}
        </Link>

        {item.variant?.name && (
          <span style={{ fontSize: ".75rem", color: "#71717a" }}>
            {item.variant.name}
          </span>
        )}

        <div style={{
          display: "flex", alignItems: "center",
          justifyContent: "space-between",
          marginTop: ".625rem",
        }}>
          {/* Qty */}
          <div style={{
            display: "flex", alignItems: "center",
            background: "#1a1a1a",
            border: "1px solid #27272a",
            borderRadius: "6px",
            overflow: "hidden",
          }}>
            <button
              onClick={() => handleQty(item.quantity - 1)}
              style={{
                padding: "4px 8px",
                background: "transparent", border: "none",
                cursor: "pointer", color: "#71717a",
                display: "flex",
              }}
            >
              <Minus size={12} />
            </button>
            <span style={{
              padding: "4px 10px",
              fontSize: ".8125rem", fontWeight: 600, color: "#fff",
              minWidth: "28px", textAlign: "center",
            }}>
              {item.quantity}
            </span>
            <button
              onClick={() => handleQty(item.quantity + 1)}
              style={{
                padding: "4px 8px",
                background: "transparent", border: "none",
                cursor: "pointer", color: "#71717a",
                display: "flex",
              }}
            >
              <Plus size={12} />
            </button>
          </div>

          {/* Price + delete */}
          <div style={{ display: "flex", alignItems: "center", gap: ".75rem" }}>
            <span style={{ fontSize: ".9375rem", fontWeight: 700, color: "#FFD700" }}>
              ৳{Number(item.total_price).toLocaleString()}
            </span>
            <button
              onClick={handleRemove}
              style={{
                background: "transparent", border: "none",
                cursor: "pointer", color: "#52525b",
                display: "flex", transition: "color .15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#ef4444")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#52525b")}
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  label, value, valueColor = "#fff",
}: {
  label: string; value: string; valueColor?: string;
}) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".875rem" }}>
      <span style={{ color: "#a1a1aa" }}>{label}</span>
      <span style={{ color: valueColor, fontWeight: 500 }}>{value}</span>
    </div>
  );
}
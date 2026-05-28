// frontend/src/app/cart/page.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ShoppingBag, ArrowRight, Trash2,
  Plus, Minus, Heart, ArrowLeft,
} from "lucide-react";
import api from "@/services/api";
import { useCartStore } from "@/store/cartStore";
import { toast } from "sonner";

export default function CartPage() {
  const { items, subtotal, totalItems, setCart } = useCartStore();

  // Fetch fresh cart from API
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["cart-page"],
    queryFn: async () => {
      const res = await api.get("/cart/");
      return res.data.data;
    },
  });

  useEffect(() => {
    if (data) {
      setCart(data.items || [], data.total_items || 0, data.subtotal || 0);
    }
  }, [data, setCart]);

  const cartItems = data?.items || items || [];
  const cartSubtotal = data?.subtotal || subtotal || 0;
  const shipping = cartSubtotal >= 2000 ? 0 : 60;
  const total = cartSubtotal + shipping;

  const handleRemove = async (itemId: number) => {
    try {
      const res = await api.delete(`/cart/items/${itemId}/remove/`);
      setCart(res.data.data.items, res.data.data.total_items, res.data.data.subtotal);
      toast.success("Item removed from cart");
      refetch();
    } catch {
      toast.error("Could not remove item");
    }
  };

  const handleQtyChange = async (itemId: number, qty: number) => {
    if (qty < 1) return;
    try {
      const res = await api.put(`/cart/items/${itemId}/`, { quantity: qty });
      setCart(res.data.data.items, res.data.data.total_items, res.data.data.subtotal);
      refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.errors?.quantity?.[0] || "Could not update quantity");
    }
  };

  const handleSaveForLater = async (itemId: number) => {
    try {
      await api.post(`/cart/items/${itemId}/save-for-later/`);
      toast.success("Saved for later");
      refetch();
    } catch {
      toast.error("Please login to save for later");
    }
  };

  if (isLoading) return <CartSkeleton />;

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "2rem 1rem" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
          <Link href="/products" style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            fontSize: "0.875rem", color: "#71717A", textDecoration: "none",
          }}>
            <ArrowLeft size={15} /> Continue Shopping
          </Link>
          <div style={{ height: "16px", width: "1px", background: "#27272A" }} />
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#FFFFFF" }}>
            Shopping Cart
          </h1>
          {totalItems > 0 && (
            <span style={{
              background: "#FFD700", color: "#0A0A0A",
              fontSize: "0.75rem", fontWeight: 700,
              padding: "2px 8px", borderRadius: "9999px",
            }}>
              {totalItems} item{totalItems !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {cartItems.length === 0 ? (
          /* Empty Cart */
          <div style={{
            display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            padding: "5rem 2rem", textAlign: "center",
          }}>
            <div style={{
              width: "96px", height: "96px",
              background: "#111111",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: "1.5rem",
              border: "1px solid #1F1F1F",
            }}>
              <ShoppingBag size={40} color="#3F3F46" />
            </div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.5rem" }}>
              Your cart is empty
            </h2>
            <p style={{ color: "#71717A", marginBottom: "2rem" }}>
              Add some products to get started
            </p>
            <Link href="/products" style={{
              display: "inline-flex", alignItems: "center", gap: "0.5rem",
              padding: "0.875rem 2rem",
              background: "#FFD700", color: "#0A0A0A",
              borderRadius: "8px", fontWeight: 700,
              textDecoration: "none",
            }}>
              Start Shopping <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 360px",
            gap: "1.5rem",
            alignItems: "flex-start",
          }}
            className="cart-grid"
          >
            {/* Cart Items */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              {cartItems.map((item: any) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex", gap: "1.25rem",
                    padding: "1.25rem",
                    background: "#111111",
                    border: "1px solid #1F1F1F",
                    borderRadius: "12px",
                    transition: "border-color 0.2s ease",
                  }}
                >
                  {/* Image */}
                  <Link href={`/products/${item.product?.slug}`} style={{
                    width: "100px", height: "100px",
                    flexShrink: 0,
                    background: "#0F0F0F",
                    borderRadius: "8px",
                    overflow: "hidden",
                    textDecoration: "none",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {item.product?.primary_image ? (
                      <img
                        src={`http://localhost:8000${item.product.primary_image.image}`}
                        alt={item.product.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <span style={{ fontSize: "2rem" }}>🎮</span>
                    )}
                  </Link>

                  {/* Info */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "1rem", marginBottom: "0.375rem" }}>
                      <Link href={`/products/${item.product?.slug}`} style={{
                        fontSize: "0.9375rem", fontWeight: 600,
                        color: "#FFFFFF", textDecoration: "none",
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}>
                        {item.product?.name}
                      </Link>
                      <span style={{ fontSize: "1.125rem", fontWeight: 800, color: "#FFD700", flexShrink: 0 }}>
                        ৳{Number(item.total_price).toLocaleString()}
                      </span>
                    </div>

                    {item.product?.brand && (
                      <p style={{ fontSize: "0.8125rem", color: "#71717A", marginBottom: "0.25rem" }}>
                        {item.product.brand.name}
                      </p>
                    )}
                    {item.variant?.name && (
                      <p style={{ fontSize: "0.8125rem", color: "#71717A", marginBottom: "0.25rem" }}>
                        Variant: {item.variant.name}
                      </p>
                    )}
                    <p style={{ fontSize: "0.8125rem", color: "#52525B", marginBottom: "0.875rem" }}>
                      ৳{Number(item.price_at_addition).toLocaleString()} each
                    </p>

                    {/* Actions row */}
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
                      {/* Qty control */}
                      <div style={{
                        display: "flex", alignItems: "center",
                        background: "#1A1A1A",
                        border: "1px solid #27272A",
                        borderRadius: "8px",
                        overflow: "hidden",
                      }}>
                        <button
                          onClick={() => handleQtyChange(item.id, item.quantity - 1)}
                          style={{ padding: "6px 12px", background: "transparent", border: "none", cursor: "pointer", color: "#71717A", display: "flex" }}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ padding: "6px 14px", fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF" }}>
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleQtyChange(item.id, item.quantity + 1)}
                          style={{ padding: "6px 12px", background: "transparent", border: "none", cursor: "pointer", color: "#71717A", display: "flex" }}
                        >
                          <Plus size={13} />
                        </button>
                      </div>

                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button
                          onClick={() => handleSaveForLater(item.id)}
                          style={{
                            display: "flex", alignItems: "center", gap: "0.375rem",
                            padding: "6px 12px",
                            background: "transparent",
                            border: "1px solid #27272A",
                            borderRadius: "6px",
                            fontSize: "0.8125rem", color: "#A1A1AA",
                            cursor: "pointer",
                          }}
                        >
                          <Heart size={12} /> Save
                        </button>
                        <button
                          onClick={() => handleRemove(item.id)}
                          style={{
                            display: "flex", alignItems: "center", gap: "0.375rem",
                            padding: "6px 12px",
                            background: "transparent",
                            border: "1px solid #27272A",
                            borderRadius: "6px",
                            fontSize: "0.8125rem", color: "#EF4444",
                            cursor: "pointer",
                          }}
                        >
                          <Trash2 size={12} /> Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div style={{
              background: "#111111",
              border: "1px solid #1F1F1F",
              borderRadius: "12px",
              padding: "1.5rem",
              position: "sticky",
              top: "80px",
            }}>
              <h2 style={{ fontSize: "1.0625rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "1.25rem" }}>
                Order Summary
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.25rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                  <span style={{ color: "#A1A1AA" }}>Subtotal ({totalItems} items)</span>
                  <span style={{ color: "#FFFFFF" }}>৳{Number(cartSubtotal).toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.875rem" }}>
                  <span style={{ color: "#A1A1AA" }}>Shipping</span>
                  <span style={{ color: shipping === 0 ? "#22C55E" : "#FFFFFF" }}>
                    {shipping === 0 ? "FREE" : `৳${shipping}`}
                  </span>
                </div>
                {shipping > 0 && (
                  <div style={{
                    padding: "0.625rem 0.875rem",
                    background: "rgba(255,215,0,0.06)",
                    border: "1px solid rgba(255,215,0,0.15)",
                    borderRadius: "6px",
                    fontSize: "0.8125rem",
                    color: "#A1A1AA",
                  }}>
                    Add ৳{(2000 - cartSubtotal).toLocaleString()} more for <span style={{ color: "#FFD700", fontWeight: 600 }}>FREE shipping</span>
                  </div>
                )}

                <div style={{ borderTop: "1px solid #27272A", paddingTop: "0.75rem", display: "flex", justifyContent: "space-between" }}>
                  <span style={{ fontWeight: 700, color: "#FFFFFF" }}>Total</span>
                  <span style={{ fontWeight: 900, fontSize: "1.25rem", color: "#FFD700" }}>
                    ৳{Number(total).toLocaleString()}
                  </span>
                </div>
              </div>

              <Link href="/checkout" style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
                width: "100%",
                padding: "0.875rem",
                background: "#FFD700", color: "#0A0A0A",
                borderRadius: "8px", fontWeight: 700,
                fontSize: "0.9375rem", textDecoration: "none",
              }}>
                Proceed to Checkout <ArrowRight size={16} />
              </Link>

              {/* Payment icons */}
              <div style={{ marginTop: "1rem", textAlign: "center" }}>
                <p style={{ fontSize: "0.75rem", color: "#52525B", marginBottom: "0.5rem" }}>
                  Secure checkout with
                </p>
                <div style={{ display: "flex", justifyContent: "center", gap: "0.375rem", flexWrap: "wrap" }}>
                  {["bKash", "Nagad", "Rocket", "Visa", "SSL"].map((p) => (
                    <span key={p} style={{
                      padding: "2px 8px",
                      background: "#1A1A1A",
                      border: "1px solid #27272A",
                      borderRadius: "4px",
                      fontSize: "0.7rem", color: "#71717A",
                    }}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        .cart-grid { grid-template-columns: 1fr 360px; }
        @media (max-width: 768px) { .cart-grid { grid-template-columns: 1fr !important; } }
      `}</style>
    </div>
  );
}

function CartSkeleton() {
  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh", padding: "2rem 1rem" }}>
      <div className="container">
        {[1,2,3].map(i => (
          <div key={i} style={{
            height: "120px", borderRadius: "12px", marginBottom: "0.875rem",
            background: "linear-gradient(90deg,#111 0%,rgba(255,255,255,.04) 50%,#111 100%)",
            backgroundSize: "200% 100%",
            animation: "csk 1.5s infinite",
          }} />
        ))}
      </div>
      <style>{`@keyframes csk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
    </div>
  );
}
// frontend/src/app/dashboard/wishlist/page.tsx
"use client";
 
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import api from "@/services/api";
import { useCartStore } from "@/store/cartStore";
import { toast } from "sonner";
 
export default function DashboardWishlistPage() {
  const qc = useQueryClient();
  const { setCart, openCart } = useCartStore();
 
  const { data, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/cart/wishlist/");
      return res.data.data || [];
    },
  });
 
  const removeItem = useMutation({
    mutationFn: async (id: number) => api.delete(`/cart/wishlist/${id}/remove/`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from wishlist");
    },
  });
 
  const moveToCart = useMutation({
    mutationFn: async (id: number) => {
      const res = await api.post(`/cart/wishlist/${id}/move-to-cart/`);
      return res.data.data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ["wishlist"] });
      setCart(data.items, data.total_items, data.subtotal);
      openCart();
      toast.success("Moved to cart!");
    },
    onError: () => toast.error("Item is out of stock"),
  });
 
  const items = data || [];
 
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.25rem" }}>
            My Wishlist
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
            {items.length} saved item{items.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link href="/products" style={{
          display: "flex", alignItems: "center", gap: "0.375rem",
          fontSize: "0.875rem", color: "#FFD700", textDecoration: "none",
        }}>
          Browse Products <ArrowRight size={14} />
        </Link>
      </div>
 
      {isLoading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem" }}>
          {[1,2,3].map(i => (
            <div key={i} style={{
              height: "280px", borderRadius: "12px",
              background: "linear-gradient(90deg,#111 0%,rgba(255,255,255,.04) 50%,#111 100%)",
              backgroundSize: "200% 100%",
              animation: "wlsk 1.5s infinite",
            }} />
          ))}
          <style>{`@keyframes wlsk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
        </div>
      ) : items.length === 0 ? (
        <div style={{
          background: "#111111", border: "1px solid #1F1F1F",
          borderRadius: "12px", padding: "3rem", textAlign: "center",
        }}>
          <Heart size={40} color="#27272A" style={{ margin: "0 auto 0.875rem", display: "block" }} />
          <p style={{ color: "#71717A", marginBottom: "1.25rem" }}>Your wishlist is empty</p>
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
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "1rem" }}>
          {items.map((item: any) => (
            <div key={item.id} style={{
              background: "#111111", border: "1px solid #1F1F1F",
              borderRadius: "12px", overflow: "hidden",
            }}>
              <Link href={`/products/${item.product?.slug}`} style={{ textDecoration: "none", display: "block" }}>
                <div style={{
                  aspectRatio: "1/1", background: "#0F0F0F",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  overflow: "hidden",
                }}>
                  {item.product?.primary_image ? (
                    <img
                      src={`http://localhost:8000${item.product.primary_image.image}`}
                      alt={item.product.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : <span style={{ fontSize: "2.5rem" }}>🎮</span>}
                </div>
              </Link>
              <div style={{ padding: "0.875rem" }}>
                <Link href={`/products/${item.product?.slug}`} style={{ textDecoration: "none" }}>
                  <h3 style={{
                    fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF",
                    marginBottom: "0.375rem", lineHeight: 1.4,
                    display: "-webkit-box", WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical", overflow: "hidden",
                  }}>
                    {item.product?.name}
                  </h3>
                </Link>
                <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", marginBottom: "0.625rem" }}>
                  <span style={{ fontSize: "1rem", fontWeight: 800, color: "#FFD700" }}>
                    ৳{Number(item.current_price).toLocaleString()}
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", marginBottom: "0.75rem" }}>
                  <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: item.in_stock ? "#22C55E" : "#EF4444" }} />
                  <span style={{ fontSize: "0.75rem", color: item.in_stock ? "#22C55E" : "#EF4444" }}>
                    {item.in_stock ? "In Stock" : "Out of Stock"}
                  </span>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button
                    onClick={() => moveToCart.mutate(item.id)}
                    disabled={!item.in_stock}
                    style={{
                      flex: 1,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: "0.25rem",
                      padding: "0.5rem",
                      background: item.in_stock ? "rgba(255,215,0,0.1)" : "#1A1A1A",
                      border: `1px solid ${item.in_stock ? "rgba(255,215,0,0.2)" : "#27272A"}`,
                      borderRadius: "6px",
                      fontSize: "0.75rem", fontWeight: 600,
                      color: item.in_stock ? "#FFD700" : "#52525B",
                      cursor: item.in_stock ? "pointer" : "not-allowed",
                    }}
                  >
                    <ShoppingCart size={12} /> Cart
                  </button>
                  <button
                    onClick={() => removeItem.mutate(item.id)}
                    style={{
                      padding: "0.5rem",
                      background: "transparent",
                      border: "1px solid #27272A",
                      borderRadius: "6px",
                      cursor: "pointer", color: "#52525B",
                      display: "flex",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#EF4444")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#52525B")}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
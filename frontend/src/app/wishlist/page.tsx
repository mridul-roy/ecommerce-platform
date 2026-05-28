// frontend/src/app/wishlist/page.tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart, ShoppingCart, Trash2, ArrowRight } from "lucide-react";
import api from "@/services/api";
import { useAuthStore } from "@/store/authStore";
import { useCartStore } from "@/store/cartStore";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function WishlistPage() {
  const { isAuthenticated } = useAuthStore();
  const { setCart, openCart } = useCartStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login?redirect=/wishlist");
    }
  }, [isAuthenticated, router]);

  const { data, isLoading } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => {
      const res = await api.get("/cart/wishlist/");
      return res.data;
    },
    enabled: isAuthenticated,
  });

  const removeItem = useMutation({
    mutationFn: async (itemId: number) => {
      await api.delete(`/cart/wishlist/${itemId}/remove/`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      toast.success("Removed from wishlist");
    },
  });

  const moveToCart = useMutation({
    mutationFn: async (itemId: number) => {
      const res = await api.post(`/cart/wishlist/${itemId}/move-to-cart/`);
      return res.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      setCart(data.items, data.total_items, data.subtotal);
      openCart();
      toast.success("Moved to cart!");
    },
    onError: () => {
      toast.error("Item is out of stock");
    },
  });

  const items = data?.data || [];

  if (!isAuthenticated) return null;

  return (
    <div style={{ backgroundColor: "#0A0A0A", minHeight: "100vh" }}>
      <div className="container" style={{ padding: "2rem 1rem" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
            <Heart size={24} color="#EF4444" fill="#EF4444" />
            <h1 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#FFFFFF" }}>
              My Wishlist
            </h1>
            {items.length > 0 && (
              <span style={{
                background: "#EF4444", color: "#FFFFFF",
                fontSize: "0.75rem", fontWeight: 700,
                padding: "2px 8px", borderRadius: "9999px",
              }}>
                {items.length}
              </span>
            )}
          </div>
          <Link href="/products" style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            fontSize: "0.875rem", color: "#FFD700",
            textDecoration: "none",
          }}>
            Browse Products <ArrowRight size={14} />
          </Link>
        </div>

        {isLoading ? (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "1rem",
          }}>
            {[1,2,3,4].map(i => (
              <div key={i} style={{
                height: "320px", borderRadius: "12px",
                background: "linear-gradient(90deg,#111 0%,rgba(255,255,255,.04) 50%,#111 100%)",
                backgroundSize: "200% 100%",
                animation: "wlsk 1.5s infinite",
              }} />
            ))}
            <style>{`@keyframes wlsk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
          </div>
        ) : items.length === 0 ? (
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
              <Heart size={40} color="#3F3F46" />
            </div>
            <h2 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.5rem" }}>
              Your wishlist is empty
            </h2>
            <p style={{ color: "#71717A", marginBottom: "2rem" }}>
              Save products you love and come back to them later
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
            gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))",
            gap: "1rem",
          }}>
            {items.map((item: any) => (
              <WishlistCard
                key={item.id}
                item={item}
                onRemove={() => removeItem.mutate(item.id)}
                onMoveToCart={() => moveToCart.mutate(item.id)}
                isMoving={moveToCart.isPending}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function WishlistCard({ item, onRemove, onMoveToCart, isMoving }: {
  item: any;
  onRemove: () => void;
  onMoveToCart: () => void;
  isMoving: boolean;
}) {
  const product = item.product;

  return (
    <div style={{
      background: "#111111",
      border: "1px solid #1F1F1F",
      borderRadius: "12px",
      overflow: "hidden",
      transition: "border-color 0.2s ease",
    }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#27272A")}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#1F1F1F")}
    >
      {/* Image */}
      <Link href={`/products/${product.slug}`} style={{ textDecoration: "none", display: "block" }}>
        <div style={{
          aspectRatio: "4/3",
          background: "#0F0F0F",
          overflow: "hidden",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          {product.primary_image ? (
            <img
              src={`http://localhost:8000${product.primary_image.image}`}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s ease" }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            />
          ) : (
            <span style={{ fontSize: "3rem" }}>🎮</span>
          )}
        </div>
      </Link>

      {/* Info */}
      <div style={{ padding: "1rem" }}>
        <Link href={`/products/${product.slug}`} style={{ textDecoration: "none" }}>
          <h3 style={{
            fontSize: "0.9rem", fontWeight: 600, color: "#FFFFFF",
            marginBottom: "0.375rem", lineHeight: 1.4,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}>
            {product.name}
          </h3>
        </Link>

        {/* Price */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
          <span style={{ fontSize: "1.0625rem", fontWeight: 800, color: "#FFD700" }}>
            ৳{Number(item.current_price).toLocaleString()}
          </span>
          {product.compare_price && Number(product.compare_price) > Number(item.current_price) && (
            <span style={{ fontSize: "0.8125rem", color: "#52525B", textDecoration: "line-through" }}>
              ৳{Number(product.compare_price).toLocaleString()}
            </span>
          )}
        </div>

        {/* Stock status */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.375rem", marginBottom: "0.875rem" }}>
          <div style={{
            width: "6px", height: "6px", borderRadius: "50%",
            background: item.in_stock ? "#22C55E" : "#EF4444",
          }} />
          <span style={{ fontSize: "0.75rem", color: item.in_stock ? "#22C55E" : "#EF4444" }}>
            {item.in_stock ? "In Stock" : "Out of Stock"}
          </span>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button
            onClick={onMoveToCart}
            disabled={!item.in_stock || isMoving}
            style={{
              flex: 1,
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.375rem",
              padding: "0.625rem",
              background: !item.in_stock ? "#1A1A1A" : "rgba(255,215,0,0.1)",
              border: `1px solid ${!item.in_stock ? "#27272A" : "rgba(255,215,0,0.2)"}`,
              borderRadius: "8px",
              fontSize: "0.8125rem", fontWeight: 600,
              color: !item.in_stock ? "#52525B" : "#FFD700",
              cursor: !item.in_stock ? "not-allowed" : "pointer",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              if (item.in_stock) {
                e.currentTarget.style.background = "#FFD700";
                e.currentTarget.style.color = "#0A0A0A";
              }
            }}
            onMouseLeave={(e) => {
              if (item.in_stock) {
                e.currentTarget.style.background = "rgba(255,215,0,0.1)";
                e.currentTarget.style.color = "#FFD700";
              }
            }}
          >
            <ShoppingCart size={13} />
            {isMoving ? "Moving..." : "Add to Cart"}
          </button>

          <button
            onClick={onRemove}
            style={{
              padding: "0.625rem",
              background: "transparent",
              border: "1px solid #27272A",
              borderRadius: "8px",
              cursor: "pointer",
              color: "#52525B",
              display: "flex", alignItems: "center",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.1)";
              e.currentTarget.style.borderColor = "#EF4444";
              e.currentTarget.style.color = "#EF4444";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.borderColor = "#27272A";
              e.currentTarget.style.color = "#52525B";
            }}
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
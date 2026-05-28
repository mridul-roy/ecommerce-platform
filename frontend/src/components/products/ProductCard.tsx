// frontend/src/components/products/ProductCard.tsx
"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingCart, Heart, Star, Eye } from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import api from "@/services/api";

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  compare_price?: number;
  discount_percentage?: number;
  primary_image?: { image: string; alt_text: string };
  category?: { name: string };
  brand?: { name: string };
  is_featured?: boolean;
  is_new_arrival?: boolean;
  is_on_sale?: boolean;
  is_hot_deal?: boolean;
  in_stock?: boolean;
  rating?: number;
  review_count?: number;
}

interface Props {
  product: Product;
  badge?: "featured" | "new" | "sale" | "hot";
}

export function ProductCard({ product, badge }: Props) {
  const [hovered, setHovered] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);

  const { setCart, openCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  // Determine badge
  const activeBadge = badge ||
    (product.is_hot_deal ? "hot" :
     product.is_on_sale ? "sale" :
     product.is_new_arrival ? "new" :
     product.is_featured ? "featured" : null);

  const badgeConfig = {
    hot:      { label: "HOT",      bg: "#2D1F00", color: "#F59E0B" },
    sale:     { label: "SALE",     bg: "#2D0A0A", color: "#EF4444" },
    new:      { label: "NEW",      bg: "#052E16", color: "#22C55E" },
    featured: { label: "FEATURED", bg: "#0A1628", color: "#3B82F6" },
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (addingToCart) return;

    setAddingToCart(true);
    try {
      const res = await api.post("/cart/add/", {
        product_id: product.id,
        quantity: 1,
      });
      const data = res.data.data;
      setCart(
        data.cart.items,
        data.cart.total_items,
        data.cart.subtotal
      );
      openCart();
      toast.success(`${product.name} added to cart!`);
    } catch {
      toast.error("Could not add to cart. Please try again.");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error("Please login to add to wishlist.");
      return;
    }
    if (addingToWishlist) return;

    setAddingToWishlist(true);
    try {
      await api.post("/cart/wishlist/add/", { product_id: product.id });
      toast.success("Added to wishlist!");
    } catch {
      toast.error("Already in wishlist.");
    } finally {
      setAddingToWishlist(false);
    }
  };

  const imageUrl = product.primary_image?.image
    ? `http://localhost:8000${product.primary_image.image}`
    : null;

  return (
    <Link href={`/products/${product.slug}`} style={{ textDecoration: "none" }}>
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          background: "#111111",
          border: `1px solid ${hovered ? "rgba(255,215,0,0.2)" : "#1F1F1F"}`,
          borderRadius: "12px",
          overflow: "hidden",
          transition: "all 0.25s ease",
          transform: hovered ? "translateY(-3px)" : "translateY(0)",
          boxShadow: hovered ? "0 12px 40px rgba(0,0,0,0.6)" : "none",
          cursor: "pointer",
        }}
      >
        {/* Image container */}
        <div style={{
          position: "relative",
          aspectRatio: "1/1",
          background: "#0F0F0F",
          overflow: "hidden",
        }}>
          {/* Product image */}
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.primary_image?.alt_text || product.name}
              style={{
                width: "100%", height: "100%",
                objectFit: "cover",
                transition: "transform 0.4s ease",
                transform: hovered ? "scale(1.05)" : "scale(1)",
              }}
            />
          ) : (
            <div style={{
              width: "100%", height: "100%",
              display: "flex", alignItems: "center",
              justifyContent: "center",
              fontSize: "3rem",
              color: "#2A2A2A",
            }}>
              🎮
            </div>
          )}

          {/* Badge */}
          {activeBadge && badgeConfig[activeBadge] && (
            <div style={{
              position: "absolute", top: "10px", left: "10px",
              padding: "3px 8px",
              background: badgeConfig[activeBadge].bg,
              color: badgeConfig[activeBadge].color,
              fontSize: "0.65rem",
              fontWeight: 700,
              letterSpacing: "0.05em",
              borderRadius: "4px",
            }}>
              {badgeConfig[activeBadge].label}
            </div>
          )}

          {/* Discount badge */}
          {product.discount_percentage && product.discount_percentage > 0 && (
            <div style={{
              position: "absolute", top: "10px", right: "10px",
              padding: "3px 8px",
              background: "#EF4444",
              color: "#fff",
              fontSize: "0.65rem",
              fontWeight: 700,
              borderRadius: "4px",
            }}>
              -{Math.round(product.discount_percentage)}%
            </div>
          )}

          {/* Out of stock overlay */}
          {product.in_stock === false && (
            <div style={{
              position: "absolute", inset: 0,
              background: "rgba(0,0,0,0.6)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <span style={{
                padding: "6px 14px",
                background: "#1A1A1A",
                border: "1px solid #3F3F46",
                borderRadius: "6px",
                fontSize: "0.8125rem",
                fontWeight: 600,
                color: "#71717A",
              }}>
                Out of Stock
              </span>
            </div>
          )}

          {/* Action buttons (visible on hover) */}
          <div style={{
            position: "absolute", bottom: "10px", right: "10px",
            display: "flex", flexDirection: "column", gap: "6px",
            opacity: hovered ? 1 : 0,
            transform: hovered ? "translateX(0)" : "translateX(8px)",
            transition: "all 0.2s ease",
          }}>
            {/* Wishlist */}
            <button
              onClick={handleWishlist}
              title="Add to wishlist"
              style={{
                width: "34px", height: "34px",
                background: "#1A1A1A",
                border: "1px solid #27272A",
                borderRadius: "8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#EF4444";
                e.currentTarget.style.borderColor = "#EF4444";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#1A1A1A";
                e.currentTarget.style.borderColor = "#27272A";
              }}
            >
              <Heart size={14} color="#FFFFFF" />
            </button>

            {/* Quick view */}
            <Link
              href={`/products/${product.slug}`}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "34px", height: "34px",
                background: "#1A1A1A",
                border: "1px solid #27272A",
                borderRadius: "8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                textDecoration: "none",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "#3B82F6";
                e.currentTarget.style.borderColor = "#3B82F6";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "#1A1A1A";
                e.currentTarget.style.borderColor = "#27272A";
              }}
            >
              <Eye size={14} color="#FFFFFF" />
            </Link>
          </div>
        </div>

        {/* Info */}
        <div style={{ padding: "0.875rem" }}>
          {/* Category */}
          {product.category?.name && (
            <div style={{
              fontSize: "0.7rem",
              color: "#71717A",
              fontWeight: 500,
              textTransform: "uppercase",
              letterSpacing: "0.05em",
              marginBottom: "0.375rem",
            }}>
              {product.category.name}
            </div>
          )}

          {/* Name */}
          <h3 style={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "#FFFFFF",
            lineHeight: 1.4,
            marginBottom: "0.5rem",
            overflow: "hidden",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
          }}>
            {product.name}
          </h3>

          {/* Rating */}
          {product.rating !== undefined && product.rating > 0 && (
            <div style={{
              display: "flex", alignItems: "center", gap: "0.25rem",
              marginBottom: "0.5rem",
            }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={11}
                  color={star <= Math.round(product.rating!) ? "#FFD700" : "#2A2A2A"}
                  fill={star <= Math.round(product.rating!) ? "#FFD700" : "none"}
                />
              ))}
              {product.review_count !== undefined && product.review_count > 0 && (
                <span style={{ fontSize: "0.7rem", color: "#71717A", marginLeft: "2px" }}>
                  ({product.review_count})
                </span>
              )}
            </div>
          )}

          {/* Price row */}
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            marginTop: "auto",
          }}>
            <div>
              <span style={{
                fontSize: "1.0625rem",
                fontWeight: 800,
                color: "#FFD700",
              }}>
                ৳{Number(product.price).toLocaleString()}
              </span>
              {product.compare_price && Number(product.compare_price) > Number(product.price) && (
                <span style={{
                  fontSize: "0.75rem",
                  color: "#52525B",
                  textDecoration: "line-through",
                  marginLeft: "0.375rem",
                }}>
                  ৳{Number(product.compare_price).toLocaleString()}
                </span>
              )}
            </div>

            {/* Add to cart button */}
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || product.in_stock === false}
              title="Add to cart"
              style={{
                width: "34px", height: "34px",
                background: addingToCart ? "#2A2A0A" : "rgba(255,215,0,0.1)",
                border: "1px solid rgba(255,215,0,0.2)",
                borderRadius: "8px",
                display: "flex", alignItems: "center", justifyContent: "center",
                cursor: product.in_stock === false ? "not-allowed" : "pointer",
                transition: "all 0.15s ease",
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                if (product.in_stock !== false) {
                  e.currentTarget.style.background = "#FFD700";
                  e.currentTarget.style.borderColor = "#FFD700";
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "rgba(255,215,0,0.1)";
                e.currentTarget.style.borderColor = "rgba(255,215,0,0.2)";
              }}
            >
              <ShoppingCart
                size={15}
                color={product.in_stock === false ? "#52525B" : "#FFD700"}
              />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
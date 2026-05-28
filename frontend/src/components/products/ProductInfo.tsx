// frontend/src/components/products/ProductInfo.tsx
"use client";

import { useState } from "react";
import {
  ShoppingCart, Heart, Share2, Shield,
  Truck, RotateCcw, Star, Check, Minus, Plus,
} from "lucide-react";
import { useCartStore } from "@/store/cartStore";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import api from "@/services/api";

interface Props {
  product: any;
}

export function ProductInfo({ product }: Props) {
  const [selectedVariant, setSelectedVariant] = useState<any>(null);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);

  const { setCart, openCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();

  const price = selectedVariant?.effective_price || product.price;
  const comparePrice = selectedVariant?.compare_price || product.compare_price;
  const inStock = selectedVariant ? selectedVariant.in_stock : product.in_stock !== false;
  const stockQty = product.inventory?.available_quantity ?? product.stock_quantity ?? 999;

  const discountPct = comparePrice && Number(comparePrice) > Number(price)
    ? Math.round(((Number(comparePrice) - Number(price)) / Number(comparePrice)) * 100)
    : 0;

  // Group variants by attribute
  const colorVariants = product.variants?.filter((v: any) => v.color && v.is_active) || [];
  const sizeVariants  = product.variants?.filter((v: any) => v.size  && v.is_active) || [];

  const handleAddToCart = async () => {
    if (addingToCart) return;
    setAddingToCart(true);
    try {
      const res = await api.post("/cart/add/", {
        product_id: product.id,
        variant_id: selectedVariant?.id || null,
        quantity,
      });
      const cartData = res.data.data.cart;
      setCart(cartData.items, cartData.total_items, cartData.subtotal);
      openCart();
      toast.success(`${product.name} added to cart!`);
    } catch (err: any) {
      toast.error(err?.response?.data?.errors?.quantity?.[0] || "Could not add to cart.");
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to save to wishlist.");
      return;
    }
    if (addingToWishlist) return;
    setAddingToWishlist(true);
    try {
      await api.post("/cart/wishlist/add/", {
        product_id: product.id,
        variant_id: selectedVariant?.id || null,
      });
      toast.success("Saved to wishlist!");
    } catch {
      toast.error("Already in your wishlist.");
    } finally {
      setAddingToWishlist(false);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Could not copy link.");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

      {/* Badges */}
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
        {product.is_new_arrival && (
          <span style={{ padding: "3px 10px", background: "#052E16", color: "#22C55E", fontSize: "0.7rem", fontWeight: 700, borderRadius: "4px" }}>NEW</span>
        )}
        {product.is_on_sale && (
          <span style={{ padding: "3px 10px", background: "#2D0A0A", color: "#EF4444", fontSize: "0.7rem", fontWeight: 700, borderRadius: "4px" }}>SALE</span>
        )}
        {product.is_hot_deal && (
          <span style={{ padding: "3px 10px", background: "#2D1F00", color: "#F59E0B", fontSize: "0.7rem", fontWeight: 700, borderRadius: "4px" }}>HOT</span>
        )}
        {product.is_featured && (
          <span style={{ padding: "3px 10px", background: "#0A1628", color: "#3B82F6", fontSize: "0.7rem", fontWeight: 700, borderRadius: "4px" }}>FEATURED</span>
        )}
      </div>

      {/* Brand + Category */}
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
        {product.brand && (
          <span style={{ fontSize: "0.8125rem", color: "#FFD700", fontWeight: 600 }}>
            {product.brand.name}
          </span>
        )}
        {product.brand && product.category && (
          <span style={{ color: "#3F3F46" }}>•</span>
        )}
        {product.category && (
          <span style={{ fontSize: "0.8125rem", color: "#71717A" }}>
            {product.category.name}
          </span>
        )}
      </div>

      {/* Name */}
      <h1 style={{
        fontSize: "clamp(1.375rem, 2.5vw, 1.75rem)",
        fontWeight: 800,
        color: "#FFFFFF",
        lineHeight: 1.25,
        letterSpacing: "-0.5px",
      }}>
        {product.name}
      </h1>

      {/* Rating */}
      {product.review_count > 0 && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{ display: "flex", gap: "2px" }}>
            {[1,2,3,4,5].map((s) => (
              <Star
                key={s} size={14}
                color={s <= Math.round(product.rating || 0) ? "#FFD700" : "#2A2A2A"}
                fill={s <= Math.round(product.rating || 0) ? "#FFD700" : "none"}
              />
            ))}
          </div>
          <span style={{ fontSize: "0.8125rem", color: "#A1A1AA" }}>
            {Number(product.rating || 0).toFixed(1)} ({product.review_count} reviews)
          </span>
          <a href="#reviews" style={{ fontSize: "0.8125rem", color: "#FFD700", textDecoration: "underline" }}>
            Read reviews
          </a>
        </div>
      )}

      {/* Price */}
      <div style={{
        padding: "1rem 1.25rem",
        background: "#111111",
        border: "1px solid #1F1F1F",
        borderRadius: "10px",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem" }}>
          <span style={{ fontSize: "2rem", fontWeight: 900, color: "#FFD700" }}>
            ৳{Number(price).toLocaleString()}
          </span>
          {discountPct > 0 && (
            <>
              <span style={{ fontSize: "1.125rem", color: "#52525B", textDecoration: "line-through" }}>
                ৳{Number(comparePrice).toLocaleString()}
              </span>
              <span style={{
                padding: "3px 8px",
                background: "#2D0A0A",
                color: "#EF4444",
                fontSize: "0.8125rem",
                fontWeight: 700,
                borderRadius: "4px",
              }}>
                -{discountPct}%
              </span>
            </>
          )}
        </div>
        {discountPct > 0 && (
          <p style={{ fontSize: "0.8125rem", color: "#22C55E", marginTop: "0.25rem" }}>
            You save ৳{(Number(comparePrice) - Number(price)).toLocaleString()}
          </p>
        )}
      </div>

      {/* Short description */}
      {product.short_description && (
        <p style={{ fontSize: "0.9375rem", color: "#A1A1AA", lineHeight: 1.7 }}>
          {product.short_description}
        </p>
      )}

      {/* Color variants */}
      {colorVariants.length > 0 && (
        <div>
          <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF", marginBottom: "0.5rem" }}>
            Color:{" "}
            <span style={{ color: "#FFD700" }}>
              {selectedVariant?.color || "Select a color"}
            </span>
          </p>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {colorVariants.map((v: any) => (
              <button
                key={v.id}
                onClick={() => setSelectedVariant(selectedVariant?.id === v.id ? null : v)}
                style={{
                  padding: "0.375rem 0.875rem",
                  background: selectedVariant?.id === v.id ? "rgba(255,215,0,0.1)" : "#1A1A1A",
                  border: `2px solid ${selectedVariant?.id === v.id ? "#FFD700" : "#27272A"}`,
                  borderRadius: "6px",
                  fontSize: "0.875rem",
                  color: selectedVariant?.id === v.id ? "#FFD700" : "#A1A1AA",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {v.color}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Size variants */}
      {sizeVariants.length > 0 && (
        <div>
          <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF", marginBottom: "0.5rem" }}>
            Size:{" "}
            <span style={{ color: "#FFD700" }}>
              {selectedVariant?.size || "Select a size"}
            </span>
          </p>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {sizeVariants.map((v: any) => (
              <button
                key={v.id}
                onClick={() => setSelectedVariant(selectedVariant?.id === v.id ? null : v)}
                style={{
                  width: "44px", height: "44px",
                  background: selectedVariant?.id === v.id ? "rgba(255,215,0,0.1)" : "#1A1A1A",
                  border: `2px solid ${selectedVariant?.id === v.id ? "#FFD700" : "#27272A"}`,
                  borderRadius: "6px",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  color: selectedVariant?.id === v.id ? "#FFD700" : "#A1A1AA",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
              >
                {v.size}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Stock status */}
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        {inStock ? (
          <>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#22C55E" }} />
            <span style={{ fontSize: "0.875rem", color: "#22C55E", fontWeight: 500 }}>
              In Stock
              {stockQty <= 10 && stockQty > 0 && (
                <span style={{ color: "#F59E0B", marginLeft: "0.25rem" }}>
                  — Only {stockQty} left!
                </span>
              )}
            </span>
          </>
        ) : (
          <>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#EF4444" }} />
            <span style={{ fontSize: "0.875rem", color: "#EF4444", fontWeight: 500 }}>Out of Stock</span>
          </>
        )}
      </div>

      {/* Quantity + Add to Cart */}
      <div style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}>

        {/* Quantity selector */}
        <div style={{
          display: "flex", alignItems: "center",
          background: "#1A1A1A",
          border: "1px solid #27272A",
          borderRadius: "8px",
          overflow: "hidden",
        }}>
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            style={{
              padding: "0.625rem 0.875rem",
              background: "transparent", border: "none",
              cursor: quantity <= 1 ? "not-allowed" : "pointer",
              color: quantity <= 1 ? "#52525B" : "#A1A1AA",
              display: "flex",
            }}
          >
            <Minus size={14} />
          </button>
          <span style={{
            padding: "0.625rem 1rem",
            fontSize: "0.9375rem", fontWeight: 700,
            color: "#FFFFFF", minWidth: "40px", textAlign: "center",
          }}>
            {quantity}
          </span>
          <button
            onClick={() => setQuantity((q) => Math.min(stockQty, q + 1))}
            style={{
              padding: "0.625rem 0.875rem",
              background: "transparent", border: "none",
              cursor: "pointer", color: "#A1A1AA",
              display: "flex",
            }}
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Add to Cart */}
        <button
          onClick={handleAddToCart}
          disabled={!inStock || addingToCart}
          style={{
            flex: 1,
            display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
            padding: "0.75rem 1.5rem",
            background: !inStock ? "#1A1A1A" : addingToCart ? "#B8960C" : "#FFD700",
            color: !inStock ? "#52525B" : "#0A0A0A",
            border: "none", borderRadius: "8px",
            fontWeight: 700, fontSize: "0.9375rem",
            cursor: !inStock ? "not-allowed" : addingToCart ? "wait" : "pointer",
            transition: "all 0.2s ease",
            minWidth: "160px",
          }}
        >
          <ShoppingCart size={17} />
          {addingToCart ? "Adding..." : !inStock ? "Out of Stock" : "Add to Cart"}
        </button>

        {/* Wishlist */}
        <button
          onClick={handleWishlist}
          disabled={addingToWishlist}
          style={{
            padding: "0.75rem",
            background: "#1A1A1A",
            border: "1px solid #27272A",
            borderRadius: "8px",
            cursor: "pointer",
            display: "flex", alignItems: "center",
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = "#EF4444";
            e.currentTarget.style.background = "rgba(239,68,68,0.1)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = "#27272A";
            e.currentTarget.style.background = "#1A1A1A";
          }}
        >
          <Heart size={17} color="#A1A1AA" />
        </button>

        {/* Share */}
        <button
          onClick={handleShare}
          style={{
            padding: "0.75rem",
            background: "#1A1A1A",
            border: "1px solid #27272A",
            borderRadius: "8px",
            cursor: "pointer",
            display: "flex", alignItems: "center",
            transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#3B82F6")}
          onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#27272A")}
        >
          <Share2 size={17} color="#A1A1AA" />
        </button>
      </div>

      {/* SKU */}
      {product.sku && (
        <p style={{ fontSize: "0.8125rem", color: "#52525B" }}>
          SKU: <span style={{ color: "#71717A" }}>{product.sku}</span>
        </p>
      )}

      {/* Trust badges */}
      <div style={{
        display: "flex", flexDirection: "column", gap: "0.5rem",
        padding: "1rem",
        background: "#111111",
        border: "1px solid #1F1F1F",
        borderRadius: "10px",
      }}>
        {[
          { icon: <Shield size={14} color="#22C55E" />,   text: "Official warranty on all products" },
          { icon: <Truck size={14} color="#3B82F6" />,    text: "Free delivery on orders over ৳2,000" },
          { icon: <RotateCcw size={14} color="#F59E0B" />,text: "7-day hassle-free return policy" },
          { icon: <Check size={14} color="#22C55E" />,    text: "100% genuine & authentic products" },
        ].map((item, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            {item.icon}
            <span style={{ fontSize: "0.8125rem", color: "#A1A1AA" }}>{item.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
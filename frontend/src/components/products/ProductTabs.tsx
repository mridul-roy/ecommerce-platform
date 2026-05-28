// frontend/src/components/products/ProductTabs.tsx
"use client";
 
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Star, ThumbsUp, ThumbsDown, Flag } from "lucide-react";
import api from "@/services/api";
 
interface Props {
  product: any;
}
 
export function ProductTabs({ product }: Props) {
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "reviews">("description");
 
  const { data: reviewsData } = useQuery({
    queryKey: ["reviews", product.id],
    queryFn: async () => {
      const res = await api.get(`/reviews/products/${product.id}/`);
      return res.data;
    },
    enabled: activeTab === "reviews",
  });
 
  const reviews = reviewsData?.data || [];
  const summary = reviewsData?.ratings_summary;
 
  const TAB_STYLE = (active: boolean) => ({
    padding: "0.75rem 1.5rem",
    background: "transparent",
    border: "none",
    borderBottom: `2px solid ${active ? "#FFD700" : "transparent"}`,
    fontSize: "0.9375rem",
    fontWeight: active ? 700 : 500,
    color: active ? "#FFD700" : "#71717A",
    cursor: "pointer",
    transition: "all 0.15s ease",
    whiteSpace: "nowrap" as const,
  });
 
  return (
    <div id="reviews" style={{
      background: "#111111",
      border: "1px solid #1F1F1F",
      borderRadius: "12px",
      overflow: "hidden",
      marginBottom: "2rem",
    }}>
      {/* Tab bar */}
      <div style={{
        display: "flex",
        borderBottom: "1px solid #1F1F1F",
        overflowX: "auto",
      }}>
        <button style={TAB_STYLE(activeTab === "description")} onClick={() => setActiveTab("description")}>
          Description
        </button>
        <button style={TAB_STYLE(activeTab === "specs")} onClick={() => setActiveTab("specs")}>
          Specifications
        </button>
        <button style={TAB_STYLE(activeTab === "reviews")} onClick={() => setActiveTab("reviews")}>
          Reviews {product.review_count > 0 ? `(${product.review_count})` : ""}
        </button>
      </div>
 
      {/* Tab content */}
      <div style={{ padding: "1.5rem" }}>
 
        {/* ── Description ─────────────────────────── */}
        {activeTab === "description" && (
          <div>
            {product.description ? (
              <div
                style={{
                  fontSize: "0.9375rem",
                  color: "#A1A1AA",
                  lineHeight: 1.8,
                  whiteSpace: "pre-wrap",
                }}
              >
                {product.description}
              </div>
            ) : (
              <p style={{ color: "#52525B" }}>No description available.</p>
            )}
          </div>
        )}
 
        {/* ── Specifications ───────────────────────── */}
        {activeTab === "specs" && (
          <div>
            {product.specifications && product.specifications.length > 0 ? (
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
                gap: "0.5rem",
              }}>
                {product.specifications.map((spec: any, i: number) => (
                  <div
                    key={spec.id || i}
                    style={{
                      display: "flex",
                      background: i % 2 === 0 ? "#141414" : "transparent",
                      borderRadius: "6px",
                      padding: "0.625rem 0.875rem",
                    }}
                  >
                    <span style={{
                      fontSize: "0.875rem",
                      color: "#71717A",
                      fontWeight: 500,
                      minWidth: "140px",
                      flexShrink: 0,
                    }}>
                      {spec.name}
                    </span>
                    <span style={{ fontSize: "0.875rem", color: "#FFFFFF", fontWeight: 500 }}>
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: "#52525B" }}>No specifications available.</p>
            )}
          </div>
        )}
 
        {/* ── Reviews ─────────────────────────────── */}
        {activeTab === "reviews" && (
          <div>
            {/* Ratings summary */}
            {summary && summary.total_reviews > 0 && (
              <div style={{
                display: "flex", gap: "2rem",
                padding: "1.25rem",
                background: "#141414",
                borderRadius: "10px",
                marginBottom: "1.5rem",
                flexWrap: "wrap",
              }}>
                {/* Average */}
                <div style={{ textAlign: "center", flexShrink: 0 }}>
                  <div style={{ fontSize: "3rem", fontWeight: 900, color: "#FFD700", lineHeight: 1 }}>
                    {Number(summary.average_rating).toFixed(1)}
                  </div>
                  <div style={{ display: "flex", gap: "2px", justifyContent: "center", margin: "0.375rem 0" }}>
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} size={14}
                        color={s <= Math.round(summary.average_rating) ? "#FFD700" : "#2A2A2A"}
                        fill={s <= Math.round(summary.average_rating) ? "#FFD700" : "none"}
                      />
                    ))}
                  </div>
                  <div style={{ fontSize: "0.8125rem", color: "#71717A" }}>
                    {summary.total_reviews} reviews
                  </div>
                </div>
 
                {/* Star bars */}
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.375rem", minWidth: "200px" }}>
                  {[5,4,3,2,1].map((star) => {
                    const field = ["five","four","three","two","one"][5-star];
                    const count = summary[`${field}_star_count`] || 0;
                    const pct = summary.total_reviews > 0
                      ? Math.round((count / summary.total_reviews) * 100)
                      : 0;
                    return (
                      <div key={star} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <span style={{ fontSize: "0.8125rem", color: "#71717A", width: "12px" }}>{star}</span>
                        <Star size={11} color="#FFD700" fill="#FFD700" />
                        <div style={{
                          flex: 1, height: "6px",
                          background: "#27272A", borderRadius: "3px",
                          overflow: "hidden",
                        }}>
                          <div style={{
                            width: `${pct}%`, height: "100%",
                            background: "#FFD700", borderRadius: "3px",
                            transition: "width 0.5s ease",
                          }} />
                        </div>
                        <span style={{ fontSize: "0.75rem", color: "#71717A", width: "28px" }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
 
            {/* Review list */}
            {reviews.length === 0 ? (
              <div style={{ textAlign: "center", padding: "2rem 0" }}>
                <Star size={40} color="#27272A" style={{ margin: "0 auto 1rem", display: "block" }} />
                <p style={{ color: "#71717A" }}>No reviews yet. Be the first to review!</p>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {reviews.map((review: any) => (
                  <ReviewCard key={review.id} review={review} />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
 
function ReviewCard({ review }: { review: any }) {
  return (
    <div style={{
      padding: "1.25rem",
      background: "#141414",
      border: "1px solid #1F1F1F",
      borderRadius: "10px",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.625rem", flexWrap: "wrap", gap: "0.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {/* Avatar */}
          <div style={{
            width: "36px", height: "36px",
            background: "#FFD700",
            borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.875rem", fontWeight: 700, color: "#0A0A0A",
            flexShrink: 0,
          }}>
            {review.user_name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <div style={{ fontSize: "0.875rem", fontWeight: 600, color: "#FFFFFF" }}>
              {review.user_name}
            </div>
            <div style={{ fontSize: "0.75rem", color: "#71717A" }}>
              {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </div>
          </div>
        </div>
 
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          {/* Stars */}
          <div style={{ display: "flex", gap: "2px" }}>
            {[1,2,3,4,5].map((s) => (
              <Star key={s} size={12}
                color={s <= review.rating ? "#FFD700" : "#2A2A2A"}
                fill={s <= review.rating ? "#FFD700" : "none"}
              />
            ))}
          </div>
          {/* Verified badge */}
          {review.is_verified_purchase && (
            <span style={{
              padding: "2px 6px",
              background: "#052E16",
              color: "#22C55E",
              fontSize: "0.65rem",
              fontWeight: 700,
              borderRadius: "4px",
            }}>
              ✓ Verified
            </span>
          )}
        </div>
      </div>
 
      {/* Review content */}
      {review.title && (
        <h4 style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.375rem" }}>
          {review.title}
        </h4>
      )}
      <p style={{ fontSize: "0.875rem", color: "#A1A1AA", lineHeight: 1.7 }}>
        {review.body}
      </p>
 
      {/* Helpfulness */}
      {(review.helpful_count > 0 || review.not_helpful_count > 0) && (
        <div style={{
          display: "flex", alignItems: "center", gap: "0.875rem",
          marginTop: "0.875rem",
          paddingTop: "0.875rem",
          borderTop: "1px solid #1F1F1F",
        }}>
          <span style={{ fontSize: "0.75rem", color: "#52525B" }}>Helpful?</span>
          <span style={{ fontSize: "0.75rem", color: "#71717A", display: "flex", alignItems: "center", gap: "4px" }}>
            <ThumbsUp size={12} /> {review.helpful_count}
          </span>
          <span style={{ fontSize: "0.75rem", color: "#71717A", display: "flex", alignItems: "center", gap: "4px" }}>
            <ThumbsDown size={12} /> {review.not_helpful_count}
          </span>
        </div>
      )}
    </div>
  );
}
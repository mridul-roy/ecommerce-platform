// ============================================================
// frontend/src/app/dashboard/reviews/page.tsx
// ============================================================
"use client";
 
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Star, ArrowRight, MessageSquare } from "lucide-react";
import api from "@/services/api";
 
export default function MyReviewsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["my-reviews"],
    queryFn: async () => {
      const res = await api.get("/reviews/my-reviews/");
      return res.data.data || [];
    },
  });
 
  const reviews = data || [];
 
  const STATUS_COLOR: Record<string, { bg: string; color: string }> = {
    pending:  { bg: "rgba(245,158,11,0.1)",  color: "#F59E0B" },
    approved: { bg: "rgba(34,197,94,0.1)",   color: "#22C55E" },
    rejected: { bg: "rgba(239,68,68,0.1)",   color: "#EF4444" },
  };
 
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <div>
        <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.25rem" }}>
          My Reviews
        </h1>
        <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
          Reviews you have written for products
        </p>
      </div>
 
      {isLoading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
          {[1,2,3].map(i => (
            <div key={i} style={{
              height: "100px", borderRadius: "12px",
              background: "linear-gradient(90deg,#111 0%,rgba(255,255,255,.04) 50%,#111 100%)",
              backgroundSize: "200% 100%", animation: "rvsk 1.5s infinite",
            }} />
          ))}
          <style>{`@keyframes rvsk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
        </div>
      ) : reviews.length === 0 ? (
        <div style={{
          background: "#111111", border: "1px solid #1F1F1F",
          borderRadius: "12px", padding: "3rem", textAlign: "center",
        }}>
          <MessageSquare size={40} color="#27272A" style={{ margin: "0 auto 0.875rem", display: "block" }} />
          <p style={{ color: "#71717A", marginBottom: "1.25rem" }}>
            You haven't written any reviews yet
          </p>
          <Link href="/products" style={{
            display: "inline-flex", alignItems: "center", gap: "0.375rem",
            padding: "0.625rem 1.25rem",
            background: "#FFD700", color: "#0A0A0A",
            borderRadius: "8px", fontWeight: 700,
            fontSize: "0.875rem", textDecoration: "none",
          }}>
            Shop & Review <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
          {reviews.map((review: any) => {
            const sc = STATUS_COLOR[review.status] || STATUS_COLOR.pending;
            return (
              <div key={review.id} style={{
                background: "#111111", border: "1px solid #1F1F1F",
                borderRadius: "12px", padding: "1.25rem",
              }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "1rem", flexWrap: "wrap" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.375rem" }}>
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} size={13}
                          color={s <= review.rating ? "#FFD700" : "#2A2A2A"}
                          fill={s <= review.rating ? "#FFD700" : "none"}
                        />
                      ))}
                      <span style={{ fontSize: "0.75rem", color: "#71717A" }}>
                        {new Date(review.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </span>
                    </div>
                    {review.title && (
                      <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF", marginBottom: "0.25rem" }}>
                        {review.title}
                      </p>
                    )}
                    <p style={{ fontSize: "0.875rem", color: "#A1A1AA", lineHeight: 1.6,
                      display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
                    }}>
                      {review.body}
                    </p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem", flexShrink: 0 }}>
                    <span style={{
                      padding: "3px 10px",
                      background: sc.bg, color: sc.color,
                      fontSize: "0.75rem", fontWeight: 600,
                      borderRadius: "9999px",
                    }}>
                      {review.status}
                    </span>
                    {review.is_verified_purchase && (
                      <span style={{ fontSize: "0.7rem", color: "#22C55E" }}>✓ Verified Purchase</span>
                    )}
                  </div>
                </div>
 
                {/* Helpfulness */}
                {(review.helpful_count > 0 || review.not_helpful_count > 0) && (
                  <div style={{
                    display: "flex", gap: "1rem",
                    marginTop: "0.875rem", paddingTop: "0.875rem",
                    borderTop: "1px solid #1A1A1A",
                    fontSize: "0.8125rem", color: "#71717A",
                  }}>
                    <span>👍 {review.helpful_count} helpful</span>
                    <span>👎 {review.not_helpful_count} not helpful</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
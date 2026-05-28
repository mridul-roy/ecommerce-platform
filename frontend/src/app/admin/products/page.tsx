// frontend/src/app/admin/products/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus, Search, Edit2, Trash2,
  Eye, EyeOff, ChevronLeft, ChevronRight,
} from "lucide-react";
import api from "@/services/api";
import { toast } from "sonner";

export default function AdminProductsPage() {
  const qc = useQueryClient();
  const [search, setSearch]   = useState("");
  const [page, setPage]       = useState(1);
  const [category, setCategory] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-products", page, search, category],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("ordering", "-created_at");
      if (search)   params.set("search", search);
      if (category) params.set("category", category);
      const res = await api.get(`/products/?${params.toString()}`);
      return res.data;
    },
  });

  const { data: categoriesData } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/products/categories/");
      return res.data.data || [];
    },
  });

  const toggleActive = useMutation({
    mutationFn: async ({ slug, isActive }: { slug: string; isActive: boolean }) => {
      await api.put(`/products/admin/products/${slug}/`, { is_active: !isActive });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-products"] });
      toast.success("Product updated");
    },
  });

  const products   = data?.results || [];
  const totalCount = data?.count   || 0;
  const totalPages = Math.ceil(totalCount / 20);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 style={{ fontSize: "1.375rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.25rem" }}>
            Products
          </h1>
          <p style={{ fontSize: "0.875rem", color: "#71717A" }}>
            {totalCount.toLocaleString()} total products
          </p>
        </div>
        <Link href="/admin/products/new" style={{
          display: "flex", alignItems: "center", gap: "0.375rem",
          padding: "0.625rem 1.25rem",
          background: "#FFD700", color: "#0A0A0A",
          border: "none", borderRadius: "8px",
          fontWeight: 700, fontSize: "0.875rem",
          textDecoration: "none",
        }}>
          <Plus size={15} /> Add Product
        </Link>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: "200px" }}>
          <Search size={14} color="#71717A" style={{ position: "absolute", left: "0.875rem", top: "50%", transform: "translateY(-50%)" }} />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="input"
            style={{ paddingLeft: "2.5rem" }}
          />
        </div>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="input"
          style={{ width: "auto", cursor: "pointer" }}
        >
          <option value="">All Categories</option>
          {(categoriesData || []).map((c: any) => (
            <option key={c.slug} value={c.slug} style={{ background: "#1A1A1A" }}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div style={{
        background: "#111111",
        border: "1px solid #1F1F1F",
        borderRadius: "12px",
        overflow: "hidden",
      }}>
        {isLoading ? (
          <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{
                height: "52px", borderRadius: "8px",
                background: "linear-gradient(90deg,#1a1a1a 0%,rgba(255,255,255,.04) 50%,#1a1a1a 100%)",
                backgroundSize: "200% 100%",
                animation: "prsk 1.5s infinite",
              }} />
            ))}
            <style>{`@keyframes prsk{from{background-position:-200% 0}to{background-position:200% 0}}`}</style>
          </div>
        ) : products.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center" }}>
            <p style={{ color: "#52525B", marginBottom: "1rem" }}>No products found</p>
            <Link href="/admin/products/new" style={{
              padding: "0.625rem 1.25rem",
              background: "#FFD700", color: "#0A0A0A",
              borderRadius: "8px", fontWeight: 700,
              fontSize: "0.875rem", textDecoration: "none",
            }}>
              Add First Product
            </Link>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid #1A1A1A" }}>
                  {["Product", "Category", "Brand", "Price", "Stock", "Status", "Actions"].map(h => (
                    <th key={h} style={{
                      padding: "0.75rem 1rem", textAlign: "left",
                      fontSize: "0.7rem", fontWeight: 700,
                      color: "#52525B", textTransform: "uppercase",
                      letterSpacing: "0.06em", whiteSpace: "nowrap",
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p: any) => (
                  <tr
                    key={p.id}
                    style={{ borderBottom: "1px solid #141414", transition: "background 0.1s" }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#141414")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                  >
                    {/* Product */}
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
                        <div style={{
                          width: "40px", height: "40px",
                          background: "#1A1A1A", borderRadius: "6px",
                          overflow: "hidden", flexShrink: 0,
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {p.primary_image ? (
                            <img src={`http://localhost:8000${p.primary_image.image}`} alt=""
                              style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          ) : <span>🎮</span>}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <p style={{
                            fontSize: "0.8125rem", fontWeight: 600, color: "#FFFFFF",
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                            maxWidth: "180px",
                          }}>
                            {p.name}
                          </p>
                          <p style={{ fontSize: "0.7rem", color: "#52525B", fontFamily: "monospace" }}>
                            {p.sku}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "#A1A1AA", whiteSpace: "nowrap" }}>
                      {p.category?.name || "—"}
                    </td>

                    <td style={{ padding: "0.75rem 1rem", fontSize: "0.8125rem", color: "#A1A1AA", whiteSpace: "nowrap" }}>
                      {p.brand?.name || "—"}
                    </td>

                    <td style={{ padding: "0.75rem 1rem", whiteSpace: "nowrap" }}>
                      <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "#FFD700" }}>
                        ৳{Number(p.price).toLocaleString()}
                      </span>
                      {p.compare_price && Number(p.compare_price) > Number(p.price) && (
                        <span style={{ fontSize: "0.7rem", color: "#52525B", textDecoration: "line-through", marginLeft: "0.375rem" }}>
                          ৳{Number(p.compare_price).toLocaleString()}
                        </span>
                      )}
                    </td>

                    <td style={{ padding: "0.75rem 1rem" }}>
                      <span style={{
                        fontSize: "0.8125rem",
                        color: p.in_stock ? "#22C55E" : "#EF4444",
                        fontWeight: 500,
                      }}>
                        {p.in_stock ? "✓ In Stock" : "✗ Out"}
                      </span>
                    </td>

                    <td style={{ padding: "0.75rem 1rem" }}>
                      <div style={{ display: "flex", gap: "0.25rem", flexWrap: "wrap" }}>
                        <span style={{
                          padding: "2px 6px",
                          background: p.is_active ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
                          color: p.is_active ? "#22C55E" : "#EF4444",
                          fontSize: "0.65rem", fontWeight: 700, borderRadius: "4px",
                        }}>
                          {p.is_active ? "Active" : "Draft"}
                        </span>
                        {p.is_featured    && <span style={{ padding: "2px 6px", background: "rgba(59,130,246,0.1)", color: "#3B82F6", fontSize: "0.65rem", fontWeight: 700, borderRadius: "4px" }}>Featured</span>}
                        {p.is_on_sale     && <span style={{ padding: "2px 6px", background: "rgba(239,68,68,0.1)", color: "#EF4444", fontSize: "0.65rem", fontWeight: 700, borderRadius: "4px" }}>Sale</span>}
                        {p.is_new_arrival && <span style={{ padding: "2px 6px", background: "rgba(34,197,94,0.1)", color: "#22C55E", fontSize: "0.65rem", fontWeight: 700, borderRadius: "4px" }}>New</span>}
                      </div>
                    </td>

                    <td style={{ padding: "0.75rem 1rem" }}>
                      <div style={{ display: "flex", gap: "0.375rem" }}>
                        <Link
                          href={`/admin/products/${p.slug}`}
                          style={{
                            padding: "5px 8px",
                            background: "#1A1A1A",
                            border: "1px solid #27272A",
                            borderRadius: "6px",
                            color: "#A1A1AA", textDecoration: "none",
                            display: "flex", alignItems: "center",
                          }}
                          title="Edit"
                        >
                          <Edit2 size={13} />
                        </Link>
                        <button
                          onClick={() => toggleActive.mutate({ slug: p.slug, isActive: p.is_active })}
                          style={{
                            padding: "5px 8px",
                            background: "#1A1A1A",
                            border: "1px solid #27272A",
                            borderRadius: "6px",
                            color: p.is_active ? "#F59E0B" : "#22C55E",
                            cursor: "pointer",
                            display: "flex", alignItems: "center",
                          }}
                          title={p.is_active ? "Deactivate" : "Activate"}
                        >
                          {p.is_active ? <EyeOff size={13} /> : <Eye size={13} />}
                        </button>
                        <Link
                          href={`/products/${p.slug}`}
                          target="_blank"
                          style={{
                            padding: "5px 8px",
                            background: "#1A1A1A",
                            border: "1px solid #27272A",
                            borderRadius: "6px",
                            color: "#A1A1AA", textDecoration: "none",
                            display: "flex", alignItems: "center",
                          }}
                          title="View in store"
                        >
                          <Eye size={13} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "0.875rem 1.25rem",
            borderTop: "1px solid #1A1A1A",
          }}>
            <span style={{ fontSize: "0.8125rem", color: "#52525B" }}>
              Page {page} of {totalPages} ({totalCount} products)
            </span>
            <div style={{ display: "flex", gap: "0.375rem" }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  padding: "0.375rem 0.75rem",
                  background: "#1A1A1A", border: "1px solid #27272A",
                  borderRadius: "6px", color: page === 1 ? "#52525B" : "#A1A1AA",
                  cursor: page === 1 ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center",
                }}
              >
                <ChevronLeft size={14} />
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                style={{
                  padding: "0.375rem 0.75rem",
                  background: "#1A1A1A", border: "1px solid #27272A",
                  borderRadius: "6px", color: page === totalPages ? "#52525B" : "#A1A1AA",
                  cursor: page === totalPages ? "not-allowed" : "pointer",
                  display: "flex", alignItems: "center",
                }}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
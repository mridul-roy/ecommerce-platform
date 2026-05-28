// frontend/src/app/admin/products/new/page.tsx
// frontend/src/app/admin/products/[slug]/page.tsx
// Both use the same ProductForm component

"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Save, ArrowLeft, Plus, Trash2 } from "lucide-react";
import api from "@/services/api";
import { toast } from "sonner";

const EMPTY_FORM = {
  name: "", slug: "", sku: "", category: "", brand: "",
  short_description: "", description: "",
  price: "", compare_price: "", cost_price: "",
  weight: "", dimensions: "",
  condition: "new",
  is_active: true, is_featured: false,
  is_new_arrival: false, is_on_sale: false,
  is_hot_deal: false, track_inventory: true,
  meta_title: "", meta_description: "", meta_keywords: "",
};

export default function ProductFormPage() {
  const router = useRouter();
  const params = useParams<{ slug?: string }>();
  const isEdit = !!params.slug && params.slug !== "new";

  const [form, setForm]         = useState({ ...EMPTY_FORM });
  const [specs, setSpecs]       = useState<{ name: string; value: string }[]>([]);
  const [activeTab, setActiveTab] = useState<"basic" | "pricing" | "specs" | "seo">("basic");

  // Fetch categories + brands
  const { data: cats } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => (await api.get("/products/categories/")).data.data || [],
  });
  const { data: brands } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => (await api.get("/products/brands/")).data.data || [],
  });

  // Fetch existing product if editing
  const { data: existing } = useQuery({
    queryKey: ["product", params.slug],
    queryFn: async () => (await api.get(`/products/${params.slug}/`)).data.data?.product,
    enabled: isEdit,
  });

  useEffect(() => {
    if (existing) {
      setForm({
        name:              existing.name || "",
        slug:              existing.slug || "",
        sku:               existing.sku  || "",
        category:          existing.category?.slug || "",
        brand:             existing.brand?.slug    || "",
        short_description: existing.short_description || "",
        description:       existing.description || "",
        price:             existing.price || "",
        compare_price:     existing.compare_price || "",
        cost_price:        existing.cost_price || "",
        weight:            existing.weight || "",
        dimensions:        existing.dimensions || "",
        condition:         existing.condition || "new",
        is_active:         existing.is_active ?? true,
        is_featured:       existing.is_featured ?? false,
        is_new_arrival:    existing.is_new_arrival ?? false,
        is_on_sale:        existing.is_on_sale ?? false,
        is_hot_deal:       existing.is_hot_deal ?? false,
        track_inventory:   existing.track_inventory ?? true,
        meta_title:        existing.meta_title || "",
        meta_description:  existing.meta_description || "",
        meta_keywords:     existing.meta_keywords || "",
      });
      if (existing.specifications?.length) {
        setSpecs(existing.specifications.map((s: any) => ({ name: s.name, value: s.value })));
      }
    }
  }, [existing]);

  // Auto-generate slug from name
  const handleNameChange = (val: string) => {
    setForm(f => ({
      ...f, name: val,
      slug: !isEdit ? val.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") : f.slug,
    }));
  };

  const saveProduct = useMutation({
    mutationFn: async () => {
      const payload: any = { ...form };
      // Convert category/brand slugs to IDs via lookup
      if (cats) {
        const cat = (cats as any[]).find((c: any) => c.slug === form.category);
        if (cat) payload.category = cat.id;
      }
      if (brands) {
        const br = (brands as any[]).find((b: any) => b.slug === form.brand);
        if (br) payload.brand = br.id;
      }
      if (!payload.compare_price) delete payload.compare_price;
      if (!payload.cost_price)    delete payload.cost_price;

      if (isEdit) {
        return api.put(`/products/admin/products/${params.slug}/`, payload);
      }
      return api.post("/products/admin/products/", payload);
    },
    onSuccess: () => {
      toast.success(isEdit ? "Product updated!" : "Product created!");
      router.push("/admin/products");
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.errors
        ? Object.values(err.response.data.errors).flat().join(", ")
        : "Could not save product";
      toast.error(String(msg));
    },
  });

  const TAB = (id: typeof activeTab) => ({
    padding: "0.5rem 1rem",
    background: activeTab === id ? "rgba(255,215,0,0.1)" : "transparent",
    border: `1px solid ${activeTab === id ? "rgba(255,215,0,0.3)" : "#1F1F1F"}`,
    borderRadius: "7px",
    fontSize: "0.8125rem", fontWeight: activeTab === id ? 600 : 400,
    color: activeTab === id ? "#FFD700" : "#A1A1AA",
    cursor: "pointer",
  });

  const FLD = ({ label, name, type = "text", placeholder = "", required = false }: {
    label: string; name: keyof typeof form; type?: string; placeholder?: string; required?: boolean;
  }) => (
    <div>
      <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
        {label} {required && <span style={{ color: "#EF4444" }}>*</span>}
      </label>
      <input
        type={type}
        value={String(form[name])}
        onChange={(e) => setForm(f => ({ ...f, [name]: e.target.value }))}
        placeholder={placeholder}
        className="input"
      />
    </div>
  );

  const CHK = ({ label, name }: { label: string; name: keyof typeof form }) => (
    <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
      <div
        onClick={() => setForm(f => ({ ...f, [name]: !f[name] }))}
        style={{
          width: "18px", height: "18px", borderRadius: "4px",
          border: `2px solid ${form[name] ? "#FFD700" : "#3F3F46"}`,
          background: form[name] ? "#FFD700" : "transparent",
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", flexShrink: 0,
        }}
      >
        {form[name] && <span style={{ fontSize: "10px", color: "#0A0A0A", fontWeight: 900 }}>✓</span>}
      </div>
      <span style={{ fontSize: "0.875rem", color: "#A1A1AA" }}>{label}</span>
    </label>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
          <button
            onClick={() => router.back()}
            style={{
              padding: "0.5rem", background: "#1A1A1A",
              border: "1px solid #27272A", borderRadius: "7px",
              cursor: "pointer", color: "#A1A1AA", display: "flex",
            }}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#FFFFFF", marginBottom: "0.125rem" }}>
              {isEdit ? "Edit Product" : "Add New Product"}
            </h1>
            <p style={{ fontSize: "0.8125rem", color: "#71717A" }}>
              {isEdit ? `Editing: ${existing?.name || params.slug}` : "Fill in the product details below"}
            </p>
          </div>
        </div>

        <button
          onClick={() => saveProduct.mutate()}
          disabled={saveProduct.isPending}
          style={{
            display: "flex", alignItems: "center", gap: "0.375rem",
            padding: "0.625rem 1.5rem",
            background: saveProduct.isPending ? "#B8960C" : "#FFD700",
            color: "#0A0A0A", border: "none", borderRadius: "8px",
            fontWeight: 700, fontSize: "0.875rem",
            cursor: saveProduct.isPending ? "wait" : "pointer",
          }}
        >
          <Save size={15} />
          {saveProduct.isPending ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "0.375rem", flexWrap: "wrap" }}>
        {(["basic", "pricing", "specs", "seo"] as const).map(t => (
          <button key={t} style={TAB(t)} onClick={() => setActiveTab(t)}>
            {{ basic: "Basic Info", pricing: "Pricing & Inventory", specs: "Specifications", seo: "SEO" }[t]}
          </button>
        ))}
      </div>

      <div style={{ background: "#111111", border: "1px solid #1F1F1F", borderRadius: "12px", padding: "1.5rem" }}>

        {/* ── BASIC ─────────────────────────────────────── */}
        {activeTab === "basic" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="pf-g2">
              <FLD label="Product Name" name="name" required placeholder="e.g. Logitech G502 HERO" />
              <FLD label="SKU" name="sku" required placeholder="e.g. LOG-G502" />
            </div>
            <FLD label="Slug" name="slug" placeholder="auto-generated from name" />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="pf-g2">
              {/* Category select */}
              <div>
                <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))}
                  className="input" style={{ cursor: "pointer" }}
                >
                  <option value="">Select category</option>
                  {(cats || []).map((c: any) => (
                    <option key={c.slug} value={c.slug} style={{ background: "#1A1A1A" }}>{c.name}</option>
                  ))}
                </select>
              </div>
              {/* Brand select */}
              <div>
                <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
                  Brand
                </label>
                <select
                  value={form.brand}
                  onChange={(e) => setForm(f => ({ ...f, brand: e.target.value }))}
                  className="input" style={{ cursor: "pointer" }}
                >
                  <option value="">Select brand</option>
                  {(brands || []).map((b: any) => (
                    <option key={b.slug} value={b.slug} style={{ background: "#1A1A1A" }}>{b.name}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
                Short Description
              </label>
              <textarea
                value={form.short_description}
                onChange={(e) => setForm(f => ({ ...f, short_description: e.target.value }))}
                placeholder="Brief product summary (shown on listing pages)"
                rows={2}
                style={{ width: "100%", background: "#1A1A1A", border: "1px solid #27272A", borderRadius: "8px", padding: "0.625rem 0.875rem", fontSize: "0.875rem", color: "#FFFFFF", resize: "vertical", outline: "none" }}
              />
            </div>
            <div>
              <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
                Full Description
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                placeholder="Detailed product description"
                rows={6}
                style={{ width: "100%", background: "#1A1A1A", border: "1px solid #27272A", borderRadius: "8px", padding: "0.625rem 0.875rem", fontSize: "0.875rem", color: "#FFFFFF", resize: "vertical", outline: "none" }}
              />
            </div>

            {/* Badges */}
            <div>
              <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", marginBottom: "0.625rem" }}>
                Badges & Flags
              </p>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "0.625rem" }}>
                <CHK label="Active (visible in store)" name="is_active" />
                <CHK label="Featured" name="is_featured" />
                <CHK label="New Arrival" name="is_new_arrival" />
                <CHK label="On Sale" name="is_on_sale" />
                <CHK label="Hot Deal" name="is_hot_deal" />
                <CHK label="Track Inventory" name="track_inventory" />
              </div>
            </div>
          </div>
        )}

        {/* ── PRICING ───────────────────────────────────── */}
        {activeTab === "pricing" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem" }} className="pf-g3">
              <FLD label="Selling Price (৳) *" name="price" type="number" placeholder="4500" required />
              <FLD label="Compare Price (৳)" name="compare_price" type="number" placeholder="6000" />
              <FLD label="Cost Price (৳)" name="cost_price" type="number" placeholder="3000" />
            </div>
            {form.price && form.compare_price && Number(form.compare_price) > Number(form.price) && (
              <div style={{
                padding: "0.75rem 1rem",
                background: "rgba(34,197,94,0.08)",
                border: "1px solid rgba(34,197,94,0.2)",
                borderRadius: "8px",
              }}>
                <p style={{ fontSize: "0.875rem", color: "#22C55E" }}>
                  Discount: {Math.round(((Number(form.compare_price) - Number(form.price)) / Number(form.compare_price)) * 100)}% off
                  · Customer saves ৳{(Number(form.compare_price) - Number(form.price)).toLocaleString()}
                </p>
              </div>
            )}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }} className="pf-g2">
              <FLD label="Weight (grams)" name="weight" type="number" placeholder="250" />
              <FLD label="Dimensions" name="dimensions" placeholder="25 x 13 x 8 cm" />
            </div>
            <div>
              <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
                Condition
              </label>
              <select
                value={form.condition}
                onChange={(e) => setForm(f => ({ ...f, condition: e.target.value }))}
                className="input" style={{ width: "auto", cursor: "pointer" }}
              >
                <option value="new" style={{ background: "#1A1A1A" }}>New</option>
                <option value="refurbished" style={{ background: "#1A1A1A" }}>Refurbished</option>
                <option value="used" style={{ background: "#1A1A1A" }}>Used</option>
              </select>
            </div>
          </div>
        )}

        {/* ── SPECIFICATIONS ────────────────────────────── */}
        {activeTab === "specs" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <p style={{ fontSize: "0.9375rem", fontWeight: 700, color: "#FFFFFF" }}>
                Technical Specifications
              </p>
              <button
                onClick={() => setSpecs(s => [...s, { name: "", value: "" }])}
                style={{
                  display: "flex", alignItems: "center", gap: "0.375rem",
                  padding: "0.5rem 0.875rem",
                  background: "#1A1A1A", border: "1px solid #27272A",
                  borderRadius: "7px", color: "#A1A1AA",
                  fontSize: "0.8125rem", cursor: "pointer",
                }}
              >
                <Plus size={13} /> Add Spec
              </button>
            </div>

            {specs.length === 0 ? (
              <p style={{ color: "#52525B", textAlign: "center", padding: "1.5rem" }}>
                No specifications added. Click "Add Spec" to start.
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {specs.map((spec, i) => (
                  <div key={i} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                    <input
                      value={spec.name}
                      onChange={(e) => {
                        const next = [...specs];
                        next[i] = { ...next[i], name: e.target.value };
                        setSpecs(next);
                      }}
                      placeholder="e.g. DPI"
                      className="input"
                      style={{ flex: 1 }}
                    />
                    <input
                      value={spec.value}
                      onChange={(e) => {
                        const next = [...specs];
                        next[i] = { ...next[i], value: e.target.value };
                        setSpecs(next);
                      }}
                      placeholder="e.g. 25,600"
                      className="input"
                      style={{ flex: 2 }}
                    />
                    <button
                      onClick={() => setSpecs(s => s.filter((_, j) => j !== i))}
                      style={{
                        padding: "0.5rem", background: "transparent",
                        border: "1px solid rgba(239,68,68,0.2)", borderRadius: "6px",
                        color: "#EF4444", cursor: "pointer", display: "flex",
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SEO ───────────────────────────────────────── */}
        {activeTab === "seo" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <FLD label="Meta Title" name="meta_title" placeholder="SEO title (leave blank to use product name)" />
            <div>
              <label style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#A1A1AA", display: "block", marginBottom: "0.375rem" }}>
                Meta Description
              </label>
              <textarea
                value={form.meta_description}
                onChange={(e) => setForm(f => ({ ...f, meta_description: e.target.value }))}
                placeholder="Brief description for search engines (150-160 characters)"
                rows={3}
                style={{ width: "100%", background: "#1A1A1A", border: "1px solid #27272A", borderRadius: "8px", padding: "0.625rem 0.875rem", fontSize: "0.875rem", color: "#FFFFFF", resize: "vertical", outline: "none" }}
              />
              <p style={{ fontSize: "0.75rem", color: "#52525B", marginTop: "0.25rem" }}>
                {form.meta_description.length} / 160 characters
              </p>
            </div>
            <FLD label="Meta Keywords" name="meta_keywords" placeholder="gaming mouse, logitech, wireless" />
          </div>
        )}
      </div>

      {/* Bottom save button */}
      <button
        onClick={() => saveProduct.mutate()}
        disabled={saveProduct.isPending}
        style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem",
          padding: "0.875rem",
          background: saveProduct.isPending ? "#B8960C" : "#FFD700",
          color: "#0A0A0A", border: "none", borderRadius: "8px",
          fontWeight: 700, fontSize: "0.9375rem",
          cursor: saveProduct.isPending ? "wait" : "pointer",
        }}
      >
        <Save size={16} />
        {saveProduct.isPending ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
      </button>

      <style>{`
        .pf-g2 { grid-template-columns: 1fr 1fr; }
        .pf-g3 { grid-template-columns: repeat(3,1fr); }
        @media (max-width: 640px) {
          .pf-g2 { grid-template-columns: 1fr !important; }
          .pf-g3 { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
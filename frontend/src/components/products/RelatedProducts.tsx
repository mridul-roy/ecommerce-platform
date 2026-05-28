// ============================================================
// frontend/src/components/products/RelatedProducts.tsx
// ============================================================
"use client";
 
import { ProductCard } from "@/components/products/ProductCard";
 
interface Props {
  products: any[];
}
 
export function RelatedProducts({ products }: Props) {
  if (products.length === 0) return null;
 
  return (
    <div style={{ marginTop: "2rem" }}>
      <h2 style={{
        fontSize: "1.375rem",
        fontWeight: 800,
        color: "#FFFFFF",
        marginBottom: "0.25rem",
      }}>
        You May Also Like
      </h2>
      <p style={{ fontSize: "0.875rem", color: "#71717A", marginBottom: "1.25rem" }}>
        Related products from the same category
      </p>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
        gap: "1rem",
      }}>
        {products.slice(0, 6).map((product: any) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
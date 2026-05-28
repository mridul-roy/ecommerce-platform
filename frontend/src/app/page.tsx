// frontend/src/app/page.tsx
"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/services/api";
import { HeroBanner } from "@/components/home/HeroBanner";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { ProductSection } from "@/components/home/ProductSection";
import { BrandShowcase } from "@/components/home/BrandShowcase";
import { PromoBar } from "@/components/home/PromoBar";
import { NewsletterSection } from "@/components/home/NewsletterSection";

export default function HomePage() {
  // Fetch all homepage data in parallel
  const { data: featured } = useQuery({
    queryKey: ["featured-products"],
    queryFn: async () => {
      const res = await api.get("/products/featured/");
      return res.data.data || [];
    },
  });

  const { data: newArrivals } = useQuery({
    queryKey: ["new-arrivals"],
    queryFn: async () => {
      const res = await api.get("/products/new-arrivals/");
      return res.data.data || [];
    },
  });

  const { data: onSale } = useQuery({
    queryKey: ["on-sale"],
    queryFn: async () => {
      const res = await api.get("/products/on-sale/");
      return res.data.data || [];
    },
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const res = await api.get("/products/categories/");
      return res.data.data || [];
    },
  });

  const { data: brands } = useQuery({
    queryKey: ["brands"],
    queryFn: async () => {
      const res = await api.get("/products/brands/");
      return res.data.data || [];
    },
  });

  return (
    <div style={{ backgroundColor: "#0A0A0A" }}>
      {/* Hero Banner */}
      <HeroBanner />

      {/* Promo Bar */}
      <PromoBar />

      {/* Category Grid */}
      <CategoryGrid categories={categories || []} />

      {/* Featured Products */}
      <ProductSection
        title="Featured Products"
        subtitle="Hand-picked by our team for quality and value"
        products={featured || []}
        badge="featured"
        viewAllHref="/products?is_featured=true"
      />

      {/* New Arrivals */}
      <ProductSection
        title="New Arrivals"
        subtitle="The latest gaming gear just landed"
        products={newArrivals || []}
        badge="new"
        viewAllHref="/products?is_new_arrival=true"
      />

      {/* Brand Showcase */}
      <BrandShowcase brands={brands || []} />

      {/* On Sale */}
      <ProductSection
        title="Hot Deals"
        subtitle="Limited time offers — grab them before they're gone"
        products={onSale || []}
        badge="sale"
        viewAllHref="/products?is_on_sale=true"
        dark
      />

      {/* Newsletter */}
      <NewsletterSection />
    </div>
  );
}
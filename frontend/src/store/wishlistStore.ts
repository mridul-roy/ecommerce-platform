// ============================================================
// frontend/src/store/wishlistStore.ts
// Wishlist Store
// ============================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistItem {
  id: number;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    primary_image?: { image: string };
  };
  current_price: number;
  in_stock: boolean;
  added_at: string;
}

interface WishlistState {
  items: WishlistItem[];
  count: number;
  setWishlist: (items: WishlistItem[]) => void;
  setCount: (count: number) => void;
  isInWishlist: (productId: number) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      count: 0,

      setWishlist: (items) =>
        set({ items, count: items.length }),

      setCount: (count) =>
        set({ count }),

      isInWishlist: (productId) =>
        get().items.some((item) => item.product.id === productId),

      clearWishlist: () =>
        set({ items: [], count: 0 }),
    }),
    {
      name: "wishlist-store",
      partialize: (state) => ({ count: state.count }),
    }
  )
);
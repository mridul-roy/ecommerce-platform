// ============================================================
// frontend/src/store/cartStore.ts
// Shopping Cart Store
// ============================================================

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CartItem {
  id: number;
  product: {
    id: number;
    name: string;
    slug: string;
    price: number;
    primary_image?: { image: string; alt_text: string };
  };
  variant?: {
    id: number;
    name: string;
    color?: string;
    size?: string;
  };
  quantity: number;
  price_at_addition: number;
  total_price: number;
}

interface CartState {
  // State
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isOpen: boolean;
  isLoading: boolean;

  // Actions
  setCart: (items: CartItem[], totalItems: number, subtotal: number) => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  setLoading: (loading: boolean) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      // Initial State
      items: [],
      totalItems: 0,
      subtotal: 0,
      isOpen: false,
      isLoading: false,

      // Set full cart data from API
      setCart: (items, totalItems, subtotal) =>
        set({ items, totalItems, subtotal }),

      // Cart drawer
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

      // Loading
      setLoading: (loading) => set({ isLoading: loading }),

      // Clear cart
      clearCart: () => set({ items: [], totalItems: 0, subtotal: 0 }),
    }),
    {
      name: "cart-store",
      partialize: (state) => ({
        totalItems: state.totalItems,
      }),
    }
  )
);

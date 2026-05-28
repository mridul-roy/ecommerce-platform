// frontend/src/store/authStore.ts
/**
 * Authentication Store
 * Manages user state, tokens, and auth status
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import clearAuthTokens from "@/services/api";
import saveAuthTokens from "@/services/api";
interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone_number?: string;
  is_verified: boolean;
  profile?: {
    avatar?: string;
    gender?: string;
    date_of_birth?: string;
    preferred_currency?: string;
  };
}

interface AuthState {
  // State
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: User) => void;
  login: (user: User, access: string, refresh: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      // Initial State
      user: null,
      isAuthenticated: false,
      isLoading: false,

      // Set user data
      setUser: (user) =>
        set({ user, isAuthenticated: true }),

      // Login - save tokens and user
      login: (user, access, refresh) => {
        saveAuthTokens(access, refresh);
        set({ user, isAuthenticated: true });
      },

      // Logout - clear everything
      logout: () => {
        clearAuthTokens();
        set({ user: null, isAuthenticated: false });
      },

      // Update partial user data
      updateUser: (updatedFields) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updatedFields } : null,
        })),

      // Set loading state
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: "auth-store",
      // Only persist user data, not loading state
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
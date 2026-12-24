"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { apiFetch } from "@/lib/api";
import { trackAddToCart } from "@/lib/analytics";
import type { AuthUser, CartSummary, Product } from "@/types";

interface CompareEntry {
  id: number;
  name: string;
  slug: string;
  primary_image?: string | null;
  effective_price: number;
  category_name?: string;
}

interface ShopState {
  // Cart
  cartSession: string | null;
  cart: CartSummary | null;
  cartOpen: boolean;
  cartLoading: boolean;
  // Compare (up to 4 products)
  compareList: CompareEntry[];
  // Auth
  token: string | null;
  user: AuthUser | null;
  // Search modal
  searchOpen: boolean;
  // Toast notification
  toast: { id: number; message: string; type?: "success" | "error" | "info" } | null;

  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  clearToast: () => void;

  fetchCart: (deliveryMethod?: string) => Promise<void>;
  addToCart: (productId: number, quantity?: number, openDrawer?: boolean) => Promise<void>;
  updateCartQty: (productId: number, quantity: number) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  saveForLater: (productId: number) => Promise<void>;
  moveToCart: (productId: number) => Promise<void>;
  applyCoupon: (code: string) => Promise<void>;
  removeCoupon: () => Promise<void>;

  toggleCompare: (product: Product) => void;
  removeCompare: (id: number) => void;
  clearCompare: () => void;

  setAuth: (token: string | null, user: AuthUser | null) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      cartSession: null,
      cart: null,
      cartOpen: false,
      cartLoading: false,
      compareList: [],
      token: null,
      user: null,
      searchOpen: false,
      toast: null,

      setCartOpen: (open) => set({ cartOpen: open }),
      setSearchOpen: (open) => set({ searchOpen: open }),
      showToast: (message, type = "success") => {
        const id = Date.now();
        set({ toast: { id, message, type } });
        setTimeout(() => {
          if (get().toast?.id === id) set({ toast: null });
        }, 3600);
      },
      clearToast: () => set({ toast: null }),

      fetchCart: async (deliveryMethod = "delivery") => {
        const { token, cartSession } = get();
        try {
          const data = await apiFetch<CartSummary>(`/cart?delivery_method=${deliveryMethod}`, {
            token,
            cartSession,
            revalidate: false,
          });
          set({ cart: data, cartSession: data.session_token });
        } catch {
          // keep local state if API unreachable
        }
      },

      addToCart: async (productId, quantity = 1, openDrawer = true) => {
        const { token, cartSession, showToast } = get();
        set({ cartLoading: true });
        try {
          const data = await apiFetch<CartSummary>("/cart/items", {
            method: "POST",
            token,
            cartSession,
            body: JSON.stringify({ product_id: productId, quantity }),
          });
          set({ cart: data, cartSession: data.session_token, cartOpen: openDrawer });
          const addedItem = data.items.find((i) => i.product_id === productId);
          if (addedItem) {
            trackAddToCart(
              {
                id: addedItem.product_id,
                sku: addedItem.sku,
                name: addedItem.name,
                price: addedItem.effective_price,
              },
              quantity
            );
          }
          showToast("Added to your cart");
        } catch (err) {
          showToast(err instanceof Error ? err.message : "Could not add item", "error");
        } finally {
          set({ cartLoading: false });
        }
      },

      updateCartQty: async (productId, quantity) => {
        const { token, cartSession } = get();
        const data = await apiFetch<CartSummary>(`/cart/items/${productId}`, {
          method: "PATCH",
          token,
          cartSession,
          body: JSON.stringify({ quantity }),
        });
        set({ cart: data, cartSession: data.session_token });
      },

      removeFromCart: async (productId) => {
        const { token, cartSession } = get();
        const data = await apiFetch<CartSummary>(`/cart/items/${productId}`, {
          method: "DELETE",
          token,
          cartSession,
        });
        set({ cart: data, cartSession: data.session_token });
      },

      saveForLater: async (productId) => {
        const { token, cartSession, showToast } = get();
        const data = await apiFetch<CartSummary>(`/cart/save-for-later/${productId}`, {
          method: "POST",
          token,
          cartSession,
        });
        set({ cart: data, cartSession: data.session_token });
        showToast("Saved for later", "info");
      },

      moveToCart: async (productId) => {
        const { token, cartSession, showToast } = get();
        const data = await apiFetch<CartSummary>(`/cart/move-to-cart/${productId}`, {
          method: "POST",
          token,
          cartSession,
        });
        set({ cart: data, cartSession: data.session_token });
        showToast("Moved back to cart");
      },

      applyCoupon: async (code) => {
        const { token, cartSession, showToast } = get();
        try {
          const data = await apiFetch<CartSummary>("/cart/coupon", {
            method: "POST",
            token,
            cartSession,
            body: JSON.stringify({ code }),
          });
          set({ cart: data, cartSession: data.session_token });
          showToast(`Coupon ${code.toUpperCase()} applied!`);
        } catch (err) {
          showToast(err instanceof Error ? err.message : "Invalid coupon", "error");
        }
      },

      removeCoupon: async () => {
        const { token, cartSession } = get();
        const data = await apiFetch<CartSummary>("/cart/coupon", {
          method: "DELETE",
          token,
          cartSession,
        });
        set({ cart: data, cartSession: data.session_token });
      },

      toggleCompare: (product) => {
        const { compareList, showToast } = get();
        const exists = compareList.some((p) => p.id === product.id);
        if (exists) {
          set({ compareList: compareList.filter((p) => p.id !== product.id) });
          showToast("Removed from compare", "info");
          return;
        }
        if (compareList.length >= 4) {
          showToast("Compare up to 4 products at a time", "error");
          return;
        }
        set({
          compareList: [
            ...compareList,
            {
              id: product.id,
              name: product.name,
              slug: product.slug,
              primary_image: product.primary_image,
              effective_price: product.effective_price,
              category_name: product.category?.name,
            },
          ],
        });
        showToast("Added to product comparison");
      },

      removeCompare: (id) =>
        set((s) => ({ compareList: s.compareList.filter((p) => p.id !== id) })),

      clearCompare: () => set({ compareList: [] }),

      setAuth: (token, user) => set({ token, user }),

      refreshUser: async () => {
        const { token } = get();
        if (!token) return;
        try {
          const res = await apiFetch<{ user: AuthUser }>("/auth/me", {
            token,
            revalidate: false,
          });
          set({ user: res.user });
        } catch {
          set({ token: null, user: null });
        }
      },

      logout: async () => {
        const { token } = get();
        if (token) {
          try {
            await apiFetch("/auth/logout", { method: "POST", token });
          } catch {
            // ignore
          }
        }
        set({ token: null, user: null });
      },
    }),
    {
      name: "alfa-shop-storage",
      partialize: (s) => ({
        cartSession: s.cartSession,
        compareList: s.compareList,
        token: s.token,
        user: s.user,
      }),
    }
  )
);

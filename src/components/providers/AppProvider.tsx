"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CartItem, CustomFit, CustomerAccount, ListingMode } from "@/lib/types";
import { isBuyItem, lineId, sameLine } from "@/lib/cart";
import { AuthProvider } from "./AuthProvider";
import { LookbookProvider } from "./LookbookProvider";
import { Check, X } from "lucide-react";

interface ToastMessage {
  id: number;
  message: string;
  variant?: "gold" | "error";
}

interface AppContextValue {
  cart: CartItem[];
  /** True once the saved bag has been read from this browser */
  cartReady: boolean;
  wishlist: string[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: CartItem) => void;
  /** Adds several lines at once (a whole look) with one message */
  addItemsToCart: (items: CartItem[], message?: string) => void;
  /** Moves every rental line to one event date (rental lengths and prices unchanged) */
  retimeRentals: (eventDate: string) => void;
  removeFromCart: (productId: string, size: string, eventDate: string, mode?: ListingMode, fit?: CustomFit) => void;
  /** Purchase lines only */
  updateQuantity: (productId: string, size: string, quantity: number, fit?: CustomFit) => void;
  clearCart: () => void;
  /** Take these bag lines out (after they were ordered), keeping the rest */
  removeLines: (ids: string[]) => void;
  toggleWishlist: (productId: string, label?: string) => void;
  isWishlisted: (productId: string) => boolean;
  account: CustomerAccount;
  updateAccount: (next: CustomerAccount) => void;
  /** Copy a signed-in customer's details into the profile without a toast */
  syncAccount: (next: Partial<CustomerAccount>) => void;
  showToast: (message: string, variant?: "gold" | "error") => void;
}

const DEFAULT_ACCOUNT: CustomerAccount = {
  name: "",
  email: "",
  phone: "",
  city: "Mumbai",
  measurements: {},
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [account, setAccount] = useState<CustomerAccount>(DEFAULT_ACCOUNT);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("ac_cart");
      const savedWishlist = localStorage.getItem("ac_wishlist");
      const savedAccount = localStorage.getItem("ac_account");
      if (savedCart) setCart(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      if (savedAccount) setAccount({ ...DEFAULT_ACCOUNT, ...JSON.parse(savedAccount) });
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ac_cart", JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ac_wishlist", JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ac_account", JSON.stringify(account));
    } catch {
      // ignore
    }
  }, [account, hydrated]);

  const showToast = useCallback((message: string, variant: "gold" | "error" = "gold") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const addToCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        const idx = prev.findIndex((i) => sameLine(i, item));
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = item;
          return updated;
        }
        return [item, ...prev];
      });
      setIsCartOpen(true);
      showToast(
        item.mode === "BUY"
          ? `${item.name} added to your bag.`
          : `${item.name} added to your rental bag.`
      );
    },
    [showToast]
  );

  const addItemsToCart = useCallback(
    (items: CartItem[], message?: string) => {
      if (items.length === 0) return;
      setCart((prev) => {
        const next = [...prev];
        for (const item of items) {
          const idx = next.findIndex((i) => sameLine(i, item));
          if (idx >= 0) next[idx] = item;
          else next.unshift(item);
        }
        return next;
      });
      showToast(message ?? `${items.length} piece${items.length === 1 ? "" : "s"} added to your bag.`);
    },
    [showToast]
  );

  const retimeRentals = useCallback((eventDate: string) => {
    setCart((prev) => {
      const next: CartItem[] = [];
      for (const item of prev) {
        const moved = isBuyItem(item) ? item : { ...item, eventDate };
        const idx = next.findIndex((i) => sameLine(i, moved));
        if (idx >= 0) next[idx] = moved;
        else next.push(moved);
      }
      return next;
    });
  }, []);

  const removeFromCart = useCallback(
    (productId: string, size: string, eventDate: string, mode: ListingMode = "RENT", fit?: CustomFit) => {
      setCart((prev) => prev.filter((i) => !sameLine(i, { productId, size, eventDate, mode, fit })));
      showToast(mode === "BUY" ? "Removed from your bag." : "Removed from rental bag.");
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: string, size: string, quantity: number, fit?: CustomFit) => {
    setCart((prev) =>
      prev.map((i) =>
        sameLine(i, { productId, size, eventDate: "", mode: "BUY", fit })
          ? { ...i, quantity: Math.min(Math.max(1, quantity), i.maxQuantity ?? 10) }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);
  const removeLines = useCallback((ids: string[]) => setCart((prev) => prev.filter((i) => !ids.includes(lineId(i)))), []);

  const toggleWishlist = useCallback(
    (productId: string, label?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast(label ? `Removed ${label} from wishlist.` : "Removed from wishlist.");
          return prev.filter((id) => id !== productId);
        }
        showToast(label ? `Saved ${label} to your wishlist.` : "Saved to your wishlist.");
        return [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const syncAccount = useCallback((next: Partial<CustomerAccount>) => {
    setAccount((prev) => ({ ...prev, ...next }));
  }, []);

  const updateAccount = useCallback(
    (next: CustomerAccount) => {
      setAccount(next);
      showToast("Profile & measurements saved.");
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        cart,
        cartReady: hydrated,
        wishlist,
        isCartOpen,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        addToCart,
        addItemsToCart,
        retimeRentals,
        removeFromCart,
        updateQuantity,
        clearCart,
        removeLines,
        toggleWishlist,
        isWishlisted,
        account,
        updateAccount,
        syncAccount,
        showToast,
      }}
    >
      <AuthProvider>
        <LookbookProvider>{children}</LookbookProvider>
      </AuthProvider>

      {/* Minimal Luxury Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-24 right-4 lg:bottom-6 lg:right-6 z-[120] flex flex-col gap-3 max-w-sm pointer-events-none"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 border px-4 py-3 text-xs tracking-wide shadow-2xl backdrop-blur-md transition-all ${
              t.variant === "error"
                ? "border-red-400/40 bg-[#2C1019]/95 text-[#F6F0E8]"
                : "border-[#C6A36A]/45 bg-[#100D0D]/95 text-[#F6F0E8]"
            }`}
          >
            {t.variant === "error" ? (
              <X className="h-3.5 w-3.5 text-red-300 shrink-0" />
            ) : (
              <Check className="h-3.5 w-3.5 text-[#C6A36A] shrink-0" />
            )}
            <span className="leading-snug">{t.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

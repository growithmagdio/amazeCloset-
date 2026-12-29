"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Address, CustomerUser } from "@/lib/types";
import * as store from "@/lib/demo-store";
import { useApp } from "./AppProvider";

interface AuthContextValue {
  user: CustomerUser | null;
  /** False until the browser session has been read */
  ready: boolean;
  register: (input: { name: string; email: string; phone: string; password: string; consent?: boolean }) => Promise<CustomerUser>;
  login: (email: string, password: string) => Promise<CustomerUser>;
  loginDemo: () => CustomerUser;
  logout: () => void;
  updateProfile: (patch: Partial<Pick<CustomerUser, "name" | "phone" | "city" | "measurements" | "preferences">>) => void;
  /** Returns the updated customer so callers can pick the saved address */
  saveAddress: (address: Omit<Address, "id"> & { id?: string }) => CustomerUser | null;
  deleteAddress: (id: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * DEMO authentication. Sessions live in this browser only; replace
 * src/lib/demo-store with the real auth API (NextAuth is planned).
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { syncAccount, showToast } = useApp();
  const [user, setUser] = useState<CustomerUser | null>(null);
  const [ready, setReady] = useState(false);

  // Copy the signed-in customer's details into the profile used by the booking forms
  const adopt = useCallback(
    (u: CustomerUser | null) => {
      setUser(u);
      if (u) syncAccount({ name: u.name, email: u.email, phone: u.phone, city: u.city, measurements: u.measurements });
    },
    [syncAccount]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        adopt(store.currentUser());
      } finally {
        setReady(true);
      }
    }, 0);
    return () => clearTimeout(t);
  }, [adopt]);

  const value: AuthContextValue = {
    user,
    ready,
    register: async (input) => {
      const u = await store.register(input);
      adopt(u);
      showToast(`Welcome to AmazeCloset, ${u.name.split(" ")[0]}.`);
      return u;
    },
    login: async (email, password) => {
      const u = await store.login(email, password);
      adopt(u);
      showToast(`Welcome back, ${u.name.split(" ")[0]}.`);
      return u;
    },
    loginDemo: () => {
      const u = store.loginDemo();
      adopt(u);
      showToast("Signed in with the demo account.");
      return u;
    },
    logout: () => {
      store.logout();
      setUser(null);
      showToast("You have been signed out.");
    },
    updateProfile: (patch) => {
      if (!user) return;
      adopt(store.updateProfile(user.id, patch));
      const onlyPrefs = Object.keys(patch).every((k) => k === "preferences" || k === "city");
      showToast(onlyPrefs ? "Your preferences are saved." : "Profile & measurements saved.");
    },
    saveAddress: (address) => {
      if (!user) return null;
      const next = store.saveAddress(user.id, address);
      setUser(next);
      showToast("Address saved.");
      return next;
    },
    deleteAddress: (id) => {
      if (!user) return;
      setUser(store.deleteAddress(user.id, id));
      showToast("Address removed.");
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}

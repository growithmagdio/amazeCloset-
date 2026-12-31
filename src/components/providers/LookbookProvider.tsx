"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Look, LookItem, Lookbook, LookRequest, RentalDuration, WardrobeItem } from "@/lib/types";
import { EMPTY_STATE, LookbookState, loadState, newId, newRequestRef, saveState } from "@/lib/lookbook/store";
import { LookCheck, MAX_LOOKS, lookLetter, lookSignature } from "@/lib/lookbook";
import { currentPlan } from "@/lib/event-plan";
import { useApp } from "./AppProvider";
import { useAuth } from "./AuthProvider";

type LookPatch = Partial<Pick<Look, "name" | "eventDate" | "durationDays" | "notes">>;

interface LookbookContextValue {
  /** False until this browser's saved lookbooks have been read */
  ready: boolean;
  /** Lookbooks that belong to the current customer (or the guest) */
  lookbooks: Lookbook[];
  wardrobe: WardrobeItem[];
  requests: LookRequest[];
  /** Time of the last successful save in this browser */
  savedAt: string | null;
  saveError: boolean;

  createLookbook: (name: string, occasion?: string, firstLook?: Partial<Look>, notes?: string) => { lookbookId: string; lookId: string };
  updateLookbook: (id: string, patch: Partial<Pick<Lookbook, "name" | "occasion" | "budgetTarget" | "notes">>) => void;
  deleteLookbook: (id: string) => void;
  /** Copies a lookbook with all its looks; returns the new id */
  duplicateLookbook: (id: string) => string | null;
  /** Writes everything to this browser now; false if storage is full */
  saveNow: () => boolean;

  addLook: (lookbookId: string, name?: string) => string | null;
  updateLook: (lookbookId: string, lookId: string, patch: LookPatch) => void;
  duplicateLook: (lookbookId: string, lookId: string) => string | null;
  deleteLook: (lookbookId: string, lookId: string) => void;
  /** Marks a look as saved, so it shows in Compare looks. Nothing is reserved. */
  saveLook: (lookbookId: string, lookId: string) => void;

  /** Puts a piece in its slot, replacing whatever was there */
  placeItem: (lookbookId: string, lookId: string, item: Omit<LookItem, "id" | "addedAt">) => void;
  updateItem: (lookbookId: string, lookId: string, itemId: string, patch: Partial<Pick<LookItem, "mode" | "size" | "fit">>) => void;
  removeItem: (lookbookId: string, lookId: string, itemId: string) => void;

  addWardrobeItem: (input: Pick<WardrobeItem, "name" | "slotId" | "photo" | "notes">) => WardrobeItem;
  updateWardrobeItem: (id: string, patch: Partial<Pick<WardrobeItem, "name" | "slotId" | "photo" | "notes">>) => void;
  deleteWardrobeItem: (id: string) => void;

  addRequest: (input: Omit<LookRequest, "id" | "requestRef" | "status" | "ownerUserId" | "createdAt" | "updatedAt">) => LookRequest;
  cancelRequest: (id: string) => void;

  /** Latest availability check per look, kept for this visit only */
  checks: Record<string, LookCheck>;
  /** Asks the server for current availability and prices */
  checkLook: (look: Look) => Promise<LookCheck>;
  /** The look's check, only if nothing has changed since it ran */
  currentCheck: (look: Look) => LookCheck | null;
}

const LookbookContext = createContext<LookbookContextValue | null>(null);

const now = () => new Date().toISOString();

function emptyLook(name: string, partial?: Partial<Look>): Look {
  const t = now();
  return {
    id: newId("look"),
    name,
    durationDays: 3,
    items: [],
    ...partial,
    createdAt: t,
    updatedAt: t,
  };
}

export function LookbookProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useApp();
  const { user, ready: authReady } = useAuth();
  const owner = user?.id ?? null;

  const [state, setState] = useState<LookbookState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const [checks, setChecks] = useState<Record<string, LookCheck>>({});
  const warned = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setState(loadState());
      setHydrated(true);
    }, 0);
    return () => clearTimeout(t);
  }, []);

  // When a guest signs in, the lookbooks they built move into their account
  useEffect(() => {
    if (!hydrated || !authReady || !owner) return;
    const t = setTimeout(() => {
      setState((s) => {
        const claim = <T extends { ownerUserId: string | null }>(list: T[]) =>
          list.some((x) => x.ownerUserId === null) ? list.map((x) => (x.ownerUserId === null ? { ...x, ownerUserId: owner } : x)) : list;
        const next = { lookbooks: claim(s.lookbooks), wardrobe: claim(s.wardrobe), requests: claim(s.requests) };
        return next.lookbooks === s.lookbooks && next.wardrobe === s.wardrobe && next.requests === s.requests ? s : next;
      });
    }, 0);
    return () => clearTimeout(t);
  }, [hydrated, authReady, owner]);

  useEffect(() => {
    if (!hydrated) return;
    const t = setTimeout(() => {
      try {
        saveState(state);
        setSavedAt(now());
        setSaveError(false);
        warned.current = false;
      } catch {
        setSaveError(true);
        if (!warned.current) {
          warned.current = true;
          showToast("This browser's storage is full. Your latest change was not saved; try removing a photo.", "error");
        }
      }
    }, 0);
    return () => clearTimeout(t);
  }, [state, hydrated, showToast]);

  /* -------------------------------------------------------------- */
  const mutateBook = useCallback((id: string, fn: (b: Lookbook) => Lookbook) => {
    setState((s) => ({
      ...s,
      lookbooks: s.lookbooks.map((b) => (b.id === id ? { ...fn(b), updatedAt: now() } : b)),
    }));
  }, []);

  const mutateLook = useCallback(
    (bookId: string, lookId: string, fn: (l: Look) => Look) =>
      mutateBook(bookId, (b) => ({
        ...b,
        looks: b.looks.map((l) => (l.id === lookId ? { ...fn(l), updatedAt: now() } : l)),
      })),
    [mutateBook]
  );

  const createLookbook: LookbookContextValue["createLookbook"] = useCallback(
    (name, occasion, firstLook, notes) => {
      const plan = currentPlan();
      const look = emptyLook(firstLook?.name || lookLetter(0), {
        ...(plan ? { eventDate: plan.eventDate, durationDays: plan.durationDays } : {}),
        ...firstLook,
      });
      const t = now();
      const book: Lookbook = {
        id: newId("lb"),
        name: name.trim() || "My Lookbook",
        occasion: occasion?.trim() || undefined,
        notes: notes?.trim() || undefined,
        looks: [look],
        budgetTarget: null,
        ownerUserId: owner,
        createdAt: t,
        updatedAt: t,
      };
      setState((s) => ({ ...s, lookbooks: [book, ...s.lookbooks] }));
      return { lookbookId: book.id, lookId: look.id };
    },
    [owner]
  );

  const value: LookbookContextValue = {
    ready: hydrated && authReady,
    lookbooks: useMemo(() => state.lookbooks.filter((b) => b.ownerUserId === owner), [state.lookbooks, owner]),
    wardrobe: useMemo(() => state.wardrobe.filter((w) => w.ownerUserId === owner), [state.wardrobe, owner]),
    requests: useMemo(() => state.requests.filter((r) => r.ownerUserId === owner), [state.requests, owner]),
    savedAt,
    saveError,

    createLookbook,
    updateLookbook: (id, patch) => mutateBook(id, (b) => ({ ...b, ...patch })),
    deleteLookbook: (id) => setState((s) => ({ ...s, lookbooks: s.lookbooks.filter((b) => b.id !== id) })),
    duplicateLookbook: (id) => {
      const src = state.lookbooks.find((b) => b.id === id);
      if (!src) return null;
      const t = now();
      const copy: Lookbook = {
        ...src,
        id: newId("lb"),
        name: `${src.name} (copy)`,
        looks: src.looks.map((l) => ({ ...l, id: newId("look"), items: l.items.map((i) => ({ ...i, id: newId("li") })), createdAt: t, updatedAt: t })),
        createdAt: t,
        updatedAt: t,
      };
      setState((s) => {
        const idx = s.lookbooks.findIndex((b) => b.id === id);
        const list = [...s.lookbooks];
        list.splice(idx + 1, 0, copy);
        return { ...s, lookbooks: list };
      });
      return copy.id;
    },
    saveNow: () => {
      try {
        saveState(state);
        setSavedAt(now());
        setSaveError(false);
        return true;
      } catch {
        setSaveError(true);
        return false;
      }
    },

    addLook: (bookId, name) => {
      const book = state.lookbooks.find((b) => b.id === bookId);
      if (!book || book.looks.length >= MAX_LOOKS) return null;
      const last = book.looks[book.looks.length - 1];
      const plan = currentPlan();
      const look = emptyLook(name?.trim() || lookLetter(book.looks.length), {
        eventDate: last?.eventDate ?? plan?.eventDate,
        durationDays: last?.durationDays ?? plan?.durationDays ?? 3,
      });
      mutateBook(bookId, (b) => ({ ...b, looks: [...b.looks, look] }));
      return look.id;
    },
    updateLook: (bookId, lookId, patch) => mutateLook(bookId, lookId, (l) => ({ ...l, ...patch })),
    duplicateLook: (bookId, lookId) => {
      const book = state.lookbooks.find((b) => b.id === bookId);
      const src = book?.looks.find((l) => l.id === lookId);
      if (!book || !src || book.looks.length >= MAX_LOOKS) return null;
      const copy = emptyLook(/^Look [A-Z]$/.test(src.name) ? lookLetter(book.looks.length) : `${src.name} (copy)`, {
        eventDate: src.eventDate,
        durationDays: src.durationDays,
        notes: src.notes,
        items: src.items.map((i) => ({ ...i, id: newId("li") })),
      });
      mutateBook(bookId, (b) => {
        const idx = b.looks.findIndex((l) => l.id === lookId);
        const looks = [...b.looks];
        looks.splice(idx + 1, 0, copy);
        return { ...b, looks };
      });
      return copy.id;
    },
    deleteLook: (bookId, lookId) => mutateBook(bookId, (b) => ({ ...b, looks: b.looks.filter((l) => l.id !== lookId) })),
    saveLook: (bookId, lookId) => {
      const t = now();
      mutateBook(bookId, (b) => ({ ...b, looks: b.looks.map((l) => (l.id === lookId ? { ...l, savedAt: t, updatedAt: t } : l)) }));
    },

    placeItem: (bookId, lookId, item) =>
      mutateLook(bookId, lookId, (l) => ({
        ...l,
        items: [...l.items.filter((i) => i.slotId !== item.slotId), { ...item, id: newId("li"), addedAt: now() }],
      })),
    updateItem: (bookId, lookId, itemId, patch) =>
      mutateLook(bookId, lookId, (l) => ({ ...l, items: l.items.map((i) => (i.id === itemId ? { ...i, ...patch } : i)) })),
    removeItem: (bookId, lookId, itemId) =>
      mutateLook(bookId, lookId, (l) => ({ ...l, items: l.items.filter((i) => i.id !== itemId) })),

    addWardrobeItem: (input) => {
      const item: WardrobeItem = { ...input, id: newId("wd"), ownerUserId: owner, createdAt: now() };
      setState((s) => ({ ...s, wardrobe: [item, ...s.wardrobe] }));
      return item;
    },
    updateWardrobeItem: (id, patch) =>
      setState((s) => ({ ...s, wardrobe: s.wardrobe.map((w) => (w.id === id ? { ...w, ...patch } : w)) })),
    deleteWardrobeItem: (id) =>
      setState((s) => ({
        ...s,
        wardrobe: s.wardrobe.filter((w) => w.id !== id),
        // An owned piece that no longer exists leaves every look it was in
        lookbooks: s.lookbooks.map((b) =>
          b.looks.some((l) => l.items.some((i) => i.wardrobeItemId === id))
            ? { ...b, looks: b.looks.map((l) => ({ ...l, items: l.items.filter((i) => i.wardrobeItemId !== id) })) }
            : b
        ),
      })),

    addRequest: (input) => {
      const t = now();
      const req: LookRequest = {
        ...input,
        id: newId("lr"),
        requestRef: newRequestRef(),
        status: "REQUESTED",
        ownerUserId: owner,
        createdAt: t,
        updatedAt: t,
      };
      setState((s) => ({ ...s, requests: [req, ...s.requests] }));
      return req;
    },
    cancelRequest: (id) =>
      setState((s) => ({
        ...s,
        requests: s.requests.map((r) => (r.id === id ? { ...r, status: "CANCELLED", updatedAt: now() } : r)),
      })),

    checks,
    checkLook: async (look) => {
      const pieces = look.items.filter((i) => i.source === "CATALOGUE");
      const res = await fetch("/api/lookbook/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventDate: look.eventDate || null,
          durationDays: look.durationDays as RentalDuration,
          items: pieces.map((i) => ({ key: i.id, productId: i.productId, mode: i.mode ?? "RENT", size: i.size || null })),
        }),
      });
      if (!res.ok) throw new Error("Availability could not be checked right now.");
      const data = (await res.json()) as { checkedAt: string; results: LookCheck["results"][string][] };
      const check: LookCheck = {
        signature: lookSignature(look),
        checkedAt: data.checkedAt,
        results: Object.fromEntries(data.results.map((r) => [r.key, r])),
      };
      setChecks((c) => ({ ...c, [look.id]: check }));
      return check;
    },
    currentCheck: (look) => {
      const c = checks[look.id];
      return c && c.signature === lookSignature(look) ? c : null;
    },
  };

  return <LookbookContext.Provider value={value}>{children}</LookbookContext.Provider>;
}

export function useLookbooks() {
  const ctx = useContext(LookbookContext);
  if (!ctx) throw new Error("useLookbooks must be used inside LookbookProvider");
  return ctx;
}

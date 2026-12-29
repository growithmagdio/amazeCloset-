"use client";

/**
 * Pieces the customer has opened, newest first (max 12).
 * DEMO: kept in this browser (localStorage "ac_recently_viewed").
 */
import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "ac_recently_viewed";
const EVT = "ac-recently-viewed-change";
const MAX = 12;

function readRaw(): string {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(cb: () => void) {
  window.addEventListener(EVT, cb);
  return () => window.removeEventListener(EVT, cb);
}

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids.slice(0, MAX)));
  } catch {
    /* not remembered if storage is unavailable */
  }
  window.dispatchEvent(new Event(EVT));
}

export function recordView(productId: string) {
  let ids: string[] = [];
  try {
    ids = JSON.parse(readRaw());
  } catch {
    ids = [];
  }
  if (ids[0] === productId) return;
  write([productId, ...ids.filter((id) => id !== productId)]);
}

export function useRecentlyViewed() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "[]");
  const ids = useMemo<string[]>(() => {
    try {
      const v = JSON.parse(raw);
      return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  }, [raw]);
  const clear = useCallback(() => write([]), []);
  return { ids, clear };
}

"use client";

/**
 * The customer's event date and rental length, asked for once (in the
 * personalisation quiz or on Shop) and reused on product pages, quick view,
 * the Lookbook, the bag and checkout.
 *
 * DEMO: kept in this browser (localStorage "ac_event_plan"). The backend can
 * store it on the customer profile. It never changes a date that is already
 * on a bag line or a look by itself; those screens offer to update instead.
 */
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { RentalDuration } from "./types";
import { getMinSelectableEventDate } from "./format";

export interface EventPlan {
  eventDate: string;
  durationDays: RentalDuration;
  updatedAt: string;
}

const KEY = "ac_event_plan";
const EVT = "ac-event-plan-change";

function readRaw(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => e.key === KEY && cb();
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function parsePlan(raw: string | null): EventPlan | null {
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as EventPlan;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.eventDate)) return null;
    return { ...p, durationDays: ([3, 5, 7] as const).includes(p.durationDays) ? p.durationDays : 3 };
  } catch {
    return null;
  }
}

export function saveEventPlan(plan: { eventDate: string; durationDays: RentalDuration } | null) {
  try {
    if (plan) localStorage.setItem(KEY, JSON.stringify({ ...plan, updatedAt: new Date().toISOString() }));
    else localStorage.removeItem(KEY);
  } catch {
    /* storage unavailable: the date simply is not remembered */
  }
  window.dispatchEvent(new Event(EVT));
}

/** Earliest event date accepted for rentals anywhere on the site (matches checkout) */
export const minEventDate = () => getMinSelectableEventDate(3);

export function useEventPlan() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  const plan = useMemo(() => parsePlan(raw), [raw]);
  /** A saved date that is now too soon (or past) is kept but flagged */
  const expired = !!plan && plan.eventDate < minEventDate();
  const setPlan = useCallback((eventDate: string, durationDays: RentalDuration) => saveEventPlan({ eventDate, durationDays }), []);
  const clearPlan = useCallback(() => saveEventPlan(null), []);
  return { plan, expired, setPlan, clearPlan };
}

/** The saved plan right now, if it is still usable (for non-React code) */
export function currentPlan(): EventPlan | null {
  const p = parsePlan(readRaw());
  return p && p.eventDate >= minEventDate() ? p : null;
}

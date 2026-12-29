import { Look, LookItem, Lookbook, RentalDuration } from "@/lib/types";

/**
 * Demo share links: the look travels inside the link itself, so nothing is
 * uploaded and anyone with the link sees the same pieces. Prices are always
 * re-read from the live catalogue; the link only carries what was chosen.
 * Photos from "My Wardrobe" stay on the owner's device (only the name travels).
 */
export interface SharedLook {
  v: 1;
  book: string;
  occasion?: string;
  look: string;
  date?: string;
  days: RentalDuration;
  items: { s: string; p?: string; m?: "RENT" | "BUY"; z?: string; n: string; w?: 1 }[];
}

const toB64Url = (s: string) => {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64Url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};

export function encodeSharedLook(book: Pick<Lookbook, "name" | "occasion">, look: Look, wardrobeName: (i: LookItem) => string): string {
  const data: SharedLook = {
    v: 1,
    book: book.name.slice(0, 60),
    occasion: book.occasion,
    look: look.name.slice(0, 60),
    date: look.eventDate,
    days: look.durationDays,
    items: look.items.slice(0, 16).map((i) =>
      i.source === "WARDROBE"
        ? { s: i.slotId, n: wardrobeName(i).slice(0, 60), w: 1 as const }
        : { s: i.slotId, p: i.productId, m: i.mode, z: i.size, n: i.snapshot.name.slice(0, 80) }
    ),
  };
  return toB64Url(JSON.stringify(data));
}

const DAYS = [3, 5, 7];
export function decodeSharedLook(raw: string | null | undefined): SharedLook | null {
  if (!raw || raw.length > 6000) return null;
  try {
    const d = JSON.parse(fromB64Url(raw)) as SharedLook;
    if (d?.v !== 1 || typeof d.book !== "string" || typeof d.look !== "string" || !Array.isArray(d.items)) return null;
    if (!DAYS.includes(d.days)) d.days = 3;
    if (d.date && !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) d.date = undefined;
    d.items = d.items
      .filter((i) => i && typeof i.s === "string" && typeof i.n === "string")
      .map((i) => ({ ...i, m: i.m === "BUY" ? ("BUY" as const) : i.m === "RENT" ? ("RENT" as const) : undefined }))
      .slice(0, 16);
    return d;
  } catch {
    return null;
  }
}

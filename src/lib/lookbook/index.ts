/**
 * Lookbook rules shared by the builder, compare view, product pages and
 * the availability API. Pure functions only — safe on the server and in
 * the browser.
 *
 * Prices always come from the live catalogue (LookProduct), never from the
 * copy stored with a look, so a saved look cannot carry a stale price into
 * the bag.
 */
import {
  CategoryNode,
  ListingMode,
  Look,
  LookItem,
  Product,
  RentalDuration,
  Vendor,
  WardrobeItem,
} from "../types";
import {
  APPAREL_DEPARTMENTS,
  canBuy,
  canRent,
  departmentOf,
  subcategoryOf,
} from "../marketplace";

/* ------------------------------------------------------------------ */
/* Slim product record sent to the browser                             */
/* ------------------------------------------------------------------ */
export interface LookProduct {
  id: string;
  slug: string;
  name: string;
  designer: string;
  category: string;
  vendorName?: string;
  department: string;
  subcategory?: string;
  slotId: string;
  image: string;
  rentable: boolean;
  buyable: boolean;
  rentalPrices: Record<RentalDuration, number>;
  securityDeposit: number;
  purchasePrice?: number;
  mrp?: number;
  /** Rental units and units for sale per size */
  sizes: { size: string; stockQty: number; saleQty: number; chest?: string; waist?: string; hip?: string; length?: string }[];
  deliveryLeadDays: number;
}

export function toLookProduct(p: Product, vendorsById: Record<string, Vendor>): LookProduct {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    designer: p.designer,
    category: p.category,
    vendorName: p.vendorId ? vendorsById[p.vendorId]?.name : undefined,
    department: departmentOf(p),
    subcategory: subcategoryOf(p),
    slotId: slotIdForProduct(p),
    image: p.images[0],
    rentable: canRent(p),
    buyable: canBuy(p),
    rentalPrices: { 3: p.rentalPrice3Day, 5: p.rentalPrice5Day, 7: p.rentalPrice7Day },
    securityDeposit: p.securityDeposit,
    purchasePrice: canBuy(p) ? p.purchasePrice : undefined,
    mrp: p.mrp,
    sizes: p.sizes.map((s) => ({ size: s.size, stockQty: s.stockQty || 0, saleQty: s.saleQty || 0, chest: s.chest, waist: s.waist, hip: s.hip, length: s.length })),
    deliveryLeadDays: p.deliveryLeadDays,
  };
}

/* ------------------------------------------------------------------ */
/* Slots                                                               */
/* ------------------------------------------------------------------ */
export type SlotGroup = "OUTFIT" | "JEWELLERY" | "ACCESSORY" | "OTHER";

export interface LookSlot {
  id: string;
  label: string;
  /** "Choose a necklace" */
  pickLabel: string;
  group: SlotGroup;
  order: number;
}

/** Jewellery sub-categories that share a slot. Bridal sets sit with necklaces. */
const JEWELLERY_SLOTS: Record<string, { id: string; label: string; pick: string; order: number }> = {
  necklaces: { id: "necklace", label: "Necklace", pick: "a necklace or bridal set", order: 10 },
  "bridal-sets": { id: "necklace", label: "Necklace", pick: "a necklace or bridal set", order: 10 },
  earrings: { id: "earrings", label: "Earrings", pick: "earrings", order: 11 },
  bangles: { id: "bangles", label: "Bangles", pick: "bangles", order: 12 },
  "maang-tikka": { id: "maang-tikka", label: "Maang Tikka", pick: "a maang tikka", order: 13 },
  nathichutti: { id: "nethi-chutti", label: "Nethi Chutti", pick: "a nethi chutti", order: 14 },
  rings: { id: "rings", label: "Ring", pick: "a ring", order: 15 },
};

const ACCESSORY_SLOTS: Record<string, { id: string; label: string; pick: string; order: number }> = {
  handbags: { id: "bag", label: "Bag", pick: "a bag or clutch", order: 30 },
  clutches: { id: "bag", label: "Bag", pick: "a bag or clutch", order: 30 },
  footwear: { id: "footwear", label: "Footwear", pick: "footwear", order: 32 },
};
const OTHER_ACCESSORY = { id: "accessory", label: "Accessory", pick: "an accessory", order: 31 };

const isFootwear = (s: string) => /foot|shoe|sandal|heel|jutti|mojari/i.test(s);

/** Which slot a catalogue piece goes into */
export function slotIdForProduct(p: Pick<Product, "department" | "subcategory" | "category" | "gender">): string {
  const dept = departmentOf(p as Product);
  const sub = subcategoryOf(p as Product);
  if (APPAREL_DEPARTMENTS.includes(dept)) return "outfit";
  if (dept === "jewellery") return sub && JEWELLERY_SLOTS[sub] ? JEWELLERY_SLOTS[sub].id : `jewellery:${sub ?? "other"}`;
  if (dept === "accessories") return sub && ACCESSORY_SLOTS[sub] ? ACCESSORY_SLOTS[sub].id : OTHER_ACCESSORY.id;
  return `dept:${dept}`;
}

/**
 * Every slot the category tree can produce. New departments (for example
 * footwear, once partners list it) become slots automatically.
 */
export function allSlots(categories: CategoryNode[]): LookSlot[] {
  const slots = new Map<string, LookSlot>();
  const add = (s: LookSlot) => {
    if (!slots.has(s.id)) slots.set(s.id, s);
  };
  add({ id: "outfit", label: "Outfit", pickLabel: "Choose an outfit", group: "OUTFIT", order: 0 });
  for (const c of categories) {
    if (APPAREL_DEPARTMENTS.includes(c.slug)) continue;
    if (c.slug === "jewellery") {
      c.subcategories.forEach((s, i) => {
        const known = JEWELLERY_SLOTS[s.slug];
        if (known) add({ id: known.id, label: known.label, pickLabel: `Choose ${known.pick}`, group: "JEWELLERY", order: known.order });
        else add({ id: `jewellery:${s.slug}`, label: s.name, pickLabel: `Choose ${s.name.toLowerCase()}`, group: "JEWELLERY", order: 20 + i });
      });
      continue;
    }
    if (c.slug === "accessories") {
      for (const s of c.subcategories) {
        const known = ACCESSORY_SLOTS[s.slug] ?? OTHER_ACCESSORY;
        add({ id: known.id, label: known.label, pickLabel: `Choose ${known.pick}`, group: "ACCESSORY", order: known.order });
      }
      continue;
    }
    const label = isFootwear(`${c.slug} ${c.name}`) ? "Footwear" : c.name;
    add({ id: `dept:${c.slug}`, label, pickLabel: `Choose ${label.toLowerCase()}`, group: "OTHER", order: 40 + c.order });
  }
  return [...slots.values()].sort((a, b) => a.order - b.order);
}

/**
 * Slots shown on a look: the outfit, every slot that has at least one
 * listed piece, and any slot the customer has already filled (for example
 * with a piece from their wardrobe). Empty departments get no slot.
 */
export function visibleSlots(
  categories: CategoryNode[],
  products: Pick<LookProduct, "slotId">[],
  usedSlotIds: string[] = []
): LookSlot[] {
  const withProducts = new Set(products.map((p) => p.slotId));
  const used = new Set(usedSlotIds);
  return allSlots(categories).filter((s) => s.id === "outfit" || withProducts.has(s.id) || used.has(s.id));
}

/** Slots a customer can file their own pieces under */
export function wardrobeSlots(categories: CategoryNode[]): LookSlot[] {
  return allSlots(categories).filter((s) => s.group !== "OTHER" || isFootwear(s.label));
}

/* ------------------------------------------------------------------ */
/* Rent / Buy and sizes                                                */
/* ------------------------------------------------------------------ */
export function defaultMode(p: LookProduct, preferred?: ListingMode): ListingMode {
  if (preferred === "BUY" && p.buyable) return "BUY";
  if (preferred === "RENT" && p.rentable) return "RENT";
  return p.rentable ? "RENT" : "BUY";
}

/** Sizes the customer can pick for a mode */
export function sizesFor(p: LookProduct, mode: ListingMode): string[] {
  return p.sizes.filter((s) => (mode === "BUY" ? s.saleQty > 0 : s.stockQty > 0)).map((s) => s.size);
}

/** Keeps a size only if it is still offered for the mode; picks the only size automatically */
export function fitSize(p: LookProduct, mode: ListingMode, size?: string): string | undefined {
  const options = sizesFor(p, mode);
  if (size && options.includes(size)) return size;
  return options.length === 1 ? options[0] : undefined;
}

export function soldOut(p: LookProduct): boolean {
  return sizesFor(p, "RENT").length === 0 && sizesFor(p, "BUY").length === 0;
}

/* ------------------------------------------------------------------ */
/* Totals                                                              */
/* ------------------------------------------------------------------ */
export interface LookTotals {
  rental: number;
  deposits: number;
  purchase: number;
  /** Rental + purchase. Refundable deposits are never included. */
  estimatedSpend: number;
  pieces: number;
  rentCount: number;
  buyCount: number;
  ownedCount: number;
  /** Catalogue pieces that are no longer listed */
  unlistedCount: number;
}

export function lookTotals(look: Pick<Look, "items" | "durationDays">, products: Record<string, LookProduct>): LookTotals {
  const t: LookTotals = {
    rental: 0,
    deposits: 0,
    purchase: 0,
    estimatedSpend: 0,
    pieces: look.items.length,
    rentCount: 0,
    buyCount: 0,
    ownedCount: 0,
    unlistedCount: 0,
  };
  for (const item of look.items) {
    if (item.source === "WARDROBE") {
      t.ownedCount += 1;
      continue;
    }
    const p = item.productId ? products[item.productId] : undefined;
    if (!p) {
      t.unlistedCount += 1;
      continue;
    }
    if (item.mode === "BUY" && p.buyable) {
      t.purchase += p.purchasePrice ?? 0;
      t.buyCount += 1;
    } else if (item.mode !== "BUY" && p.rentable) {
      t.rental += p.rentalPrices[look.durationDays];
      t.deposits += p.securityDeposit;
      t.rentCount += 1;
    } else {
      t.unlistedCount += 1;
    }
  }
  t.estimatedSpend = t.rental + t.purchase;
  return t;
}

/* ------------------------------------------------------------------ */
/* Availability checks                                                 */
/* ------------------------------------------------------------------ */
export type PieceCheckStatus = "AVAILABLE" | "UNAVAILABLE" | "NEEDS_DETAILS" | "NOT_LISTED";

export interface PieceCheck {
  key: string;
  status: PieceCheckStatus;
  message?: string;
  /** Current prices returned by the server */
  rentalPrice?: number;
  securityDeposit?: number;
  purchasePrice?: number;
  remainingUnits?: number;
  saleQty?: number;
}

export interface LookCheck {
  signature: string;
  checkedAt: string;
  results: Record<string, PieceCheck>;
}

/** Changes whenever anything that affects availability or price changes */
export function lookSignature(look: Pick<Look, "items" | "eventDate" | "durationDays">): string {
  const pieces = look.items
    .filter((i) => i.source === "CATALOGUE")
    .map((i) => `${i.id}:${i.productId}:${i.mode}:${i.size ?? ""}`)
    .sort()
    .join("|");
  return `${look.eventDate ?? ""}#${look.durationDays}#${pieces}`;
}

/** What still needs choosing before a piece can be checked */
export function missingDetails(item: LookItem, look: Pick<Look, "eventDate">, p?: LookProduct): string | null {
  if (item.source === "WARDROBE") return null;
  if (!p) return "No longer listed";
  if (!item.size) return "Choose a size";
  if (item.mode !== "BUY" && !look.eventDate) return "Add an event date";
  return null;
}

/** Earliest event date accepted for rentals; matches checkout */
export const MIN_EVENT_LEAD_DAYS = 3;

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */
export const MAX_LOOKS = 8;
export const MAX_COMPARE = 4;

export function lookLetter(index: number) {
  return `Look ${String.fromCharCode(65 + index)}`;
}

export function itemImage(item: LookItem, products: Record<string, LookProduct>, wardrobe: Record<string, WardrobeItem>) {
  if (item.source === "WARDROBE") return item.wardrobeItemId ? wardrobe[item.wardrobeItemId]?.photo : undefined;
  return (item.productId && products[item.productId]?.image) || item.snapshot.image;
}

export function itemName(item: LookItem, wardrobe: Record<string, WardrobeItem>) {
  if (item.source === "WARDROBE" && item.wardrobeItemId) return wardrobe[item.wardrobeItemId]?.name ?? item.snapshot.name;
  return item.snapshot.name;
}

/* ------------------------------------------------------------------ */
/* Complete the look                                                   */
/* ------------------------------------------------------------------ */
const COMPLETE_ORDER = ["necklace", "earrings", "maang-tikka", "bangles", "nethi-chutti", "rings", "bag", "footwear", "accessory"];

/**
 * Jewellery and accessories to suggest with an outfit: one per slot, for
 * the same customer (bride / groom / guest) and, where possible, the same
 * occasions. Men's outfits only get pieces listed for grooms, so a tuxedo
 * is never paired with bridal jewellery.
 */
export function completeLookFor(outfit: Product, listed: Product[], limit = 6): Product[] {
  if (!APPAREL_DEPARTMENTS.includes(departmentOf(outfit))) return [];
  const isMen = departmentOf(outfit) === "men";
  const who = new Set(outfit.audience ?? []);
  const occasions = new Set(outfit.occasions ?? []);
  const candidates = listed.filter((p) => {
    const dept = departmentOf(p);
    if (dept !== "jewellery" && dept !== "accessories") return false;
    const aud = p.audience ?? [];
    // Pieces made for men (mojaris) only go with menswear, and the reverse
    if (!isMen && p.gender === "MEN") return false;
    if (isMen) return aud.includes("GROOM") && p.gender === "MEN";
    return who.size === 0 ? !aud.includes("GROOM") || aud.length > 1 : aud.some((a) => who.has(a));
  });
  const score = (p: Product) => (p.occasions ?? []).filter((o) => occasions.has(o)).length * 10 + (p.featured ? 2 : 0) + (p.signature ? 1 : 0);
  const out: Product[] = [];
  for (const slot of COMPLETE_ORDER) {
    const best = candidates
      .filter((p) => slotIdForProduct(p) === slot)
      .sort((a, b) => score(b) - score(a))[0];
    if (best) out.push(best);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Marketplace rules shared by pages, components and API routes.
 * Pure functions only — safe on the server and in the browser.
 */
import {
  Audience,
  CategoryNode,
  DatabaseSchema,
  ListingMode,
  Product,
  Vendor,
} from "../types";
import {
  DEFAULT_CATEGORIES,
  DEMO_MARKETPLACE_PRODUCTS,
  DEMO_VENDORS,
  DESIGNER_TO_VENDOR,
  EXISTING_PRODUCT_OVERRIDES,
  LEGACY_CATEGORY_MAP,
} from "./demo-data";

export const HOUSE_VENDOR_ID = "v-amazecloset-atelier";
export const APPAREL_DEPARTMENTS = ["women", "men"];

export const AUDIENCE_LABELS: Record<Audience, string> = {
  BRIDE: "Bride",
  GROOM: "Groom",
  GUEST: "Wedding Guest",
};

/* ------------------------------------------------------------------ */
/* Rent / Buy                                                          */
/* ------------------------------------------------------------------ */
export function productModes(p: Product): ListingMode[] {
  return p.modes && p.modes.length > 0 ? p.modes : ["RENT"];
}
export const canRent = (p: Product) => productModes(p).includes("RENT");
export const canBuy = (p: Product) =>
  productModes(p).includes("BUY") && typeof p.purchasePrice === "number" && p.purchasePrice > 0;

export function rentalUnits(p: Product): number {
  return p.sizes.reduce((sum, s) => sum + (s.stockQty || 0), 0);
}
export function saleUnits(p: Product): number {
  return p.sizes.reduce((sum, s) => sum + (s.saleQty || 0), 0);
}

/** In stock for the given mode (or for any mode the product supports) */
export function isInStock(p: Product, mode: "ALL" | ListingMode = "ALL"): boolean {
  const rentOk = canRent(p) && rentalUnits(p) > 0;
  const buyOk = canBuy(p) && saleUnits(p) > 0;
  if (mode === "RENT") return rentOk;
  if (mode === "BUY") return buyOk;
  return rentOk || buyOk;
}

/** Whole-number discount of purchase price against MRP, or 0 */
export function discountPercent(p: Product): number {
  if (!p.mrp || !p.purchasePrice || p.mrp <= p.purchasePrice) return 0;
  return Math.round(((p.mrp - p.purchasePrice) / p.mrp) * 100);
}

export function modeLabel(p: Product): string {
  const rent = canRent(p);
  const buy = canBuy(p);
  if (rent && buy) return "Rent or Buy";
  if (buy) return "Buy";
  return "Rent";
}

export function popularityScore(p: Product): number {
  return p.rating * Math.log10(10 + p.reviewsCount);
}

/* ------------------------------------------------------------------ */
/* Categories & vendors                                                */
/* ------------------------------------------------------------------ */
export function departmentOf(p: Product): string {
  if (p.department) return p.department;
  return LEGACY_CATEGORY_MAP[p.category]?.department ?? (p.gender === "MEN" ? "men" : "women");
}

export function subcategoryOf(p: Product): string | undefined {
  return p.subcategory ?? LEGACY_CATEGORY_MAP[p.category]?.subcategory;
}

/** Outfits only — keeps the original /collections pages unchanged */
export function apparelOnly(products: Product[]): Product[] {
  return products.filter((p) => APPAREL_DEPARTMENTS.includes(departmentOf(p)));
}

export function findCategory(categories: CategoryNode[], slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function subcategoryName(categories: CategoryNode[], dept: string, sub?: string) {
  if (!sub) return undefined;
  return findCategory(categories, dept)?.subcategories.find((s) => s.slug === sub)?.name;
}

/** Two-letter mark for a partner without a logo */
export function monogram(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w) && !["of", "and", "the"].includes(w.toLowerCase()))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export function vendorMap(vendors: Vendor[]): Record<string, Vendor> {
  return Object.fromEntries(vendors.map((v) => [v.id, v]));
}

/** Only products from approved partners are shown publicly */
export function publicProducts(db: Pick<DatabaseSchema, "products" | "vendors">): Product[] {
  const approved = new Set(db.vendors.filter((v) => v.status === "APPROVED").map((v) => v.id));
  return db.products.filter((p) => !p.vendorId || approved.has(p.vendorId));
}

/* ------------------------------------------------------------------ */
/* Listing filters                                                     */
/* ------------------------------------------------------------------ */
export type MarketSort = "recommended" | "newest" | "price_asc" | "price_desc" | "popular";

export interface MarketFilters {
  department: string; // "ALL" or slug
  subcategory: string; // "ALL" or slug
  mode: "ALL" | ListingMode;
  audience: "ALL" | Audience;
  occasion: string;
  city: string;
  vendor: string; // "ALL" or vendor slug
  size: string;
  color: string;
  maxRent: number | null;
  maxBuy: number | null;
  inStockOnly: boolean;
  q: string;
  sort: MarketSort;
}

export const DEFAULT_FILTERS: MarketFilters = {
  department: "ALL",
  subcategory: "ALL",
  mode: "ALL",
  audience: "ALL",
  occasion: "ALL",
  city: "ALL",
  vendor: "ALL",
  size: "ALL",
  color: "ALL",
  maxRent: null,
  maxBuy: null,
  inStockOnly: false,
  q: "",
  sort: "recommended",
};

const SORTS: MarketSort[] = ["recommended", "newest", "price_asc", "price_desc", "popular"];

/** Read filters from URL search params (strings) */
export function filtersFromParams(params: Record<string, string | string[] | undefined>): Partial<MarketFilters> {
  const get = (k: string) => {
    const v = params[k];
    return Array.isArray(v) ? v[0] : v;
  };
  const out: Partial<MarketFilters> = {};
  const mode = get("mode")?.toUpperCase();
  if (mode === "RENT" || mode === "BUY") out.mode = mode;
  const aud = get("for")?.toUpperCase();
  if (aud === "BRIDE" || aud === "GROOM" || aud === "GUEST") out.audience = aud;
  const sort = get("sort");
  if (sort && SORTS.includes(sort as MarketSort)) out.sort = sort as MarketSort;
  if (sort === "featured") out.sort = "recommended";
  const str = (k: string, key: keyof MarketFilters) => {
    const v = get(k);
    if (v) (out as Record<string, unknown>)[key] = v;
  };
  str("occasion", "occasion");
  str("city", "city");
  str("vendor", "vendor");
  str("size", "size");
  str("color", "color");
  str("q", "q");
  str("sub", "subcategory");
  const maxRent = Number(get("maxRent"));
  if (maxRent > 0) out.maxRent = maxRent;
  const maxBuy = Number(get("maxBuy"));
  if (maxBuy > 0) out.maxBuy = maxBuy;
  if (get("instock") === "1") out.inStockOnly = true;
  return out;
}

/** Write the non-default filters back to a query string (department lives in the path) */
export function filtersToQuery(f: MarketFilters, base: MarketFilters): string {
  const p = new URLSearchParams();
  // On Shop All the department is a filter, so it travels in the query
  if (base.department === "ALL" && f.department !== "ALL") p.set("dept", f.department);
  if (f.subcategory !== base.subcategory && f.subcategory !== "ALL") p.set("sub", f.subcategory);
  if (f.mode !== "ALL") p.set("mode", f.mode.toLowerCase());
  if (f.audience !== "ALL") p.set("for", f.audience.toLowerCase());
  if (f.occasion !== "ALL") p.set("occasion", f.occasion);
  if (f.city !== "ALL") p.set("city", f.city);
  if (f.vendor !== base.vendor && f.vendor !== "ALL") p.set("vendor", f.vendor);
  if (f.size !== "ALL") p.set("size", f.size);
  if (f.color !== "ALL") p.set("color", f.color);
  if (f.maxRent) p.set("maxRent", String(f.maxRent));
  if (f.maxBuy) p.set("maxBuy", String(f.maxBuy));
  if (f.inStockOnly) p.set("instock", "1");
  if (f.q.trim()) p.set("q", f.q.trim());
  if (f.sort !== "recommended") p.set("sort", f.sort);
  return p.toString();
}

/** Price used for sorting: rent price for rentals, otherwise buy price */
function sortPrice(p: Product, mode: MarketFilters["mode"]): number {
  if (mode === "BUY") return p.purchasePrice ?? Infinity;
  if (mode === "RENT") return canRent(p) ? p.rentalPrice3Day : Infinity;
  return canRent(p) ? p.rentalPrice3Day : (p.purchasePrice ?? Infinity);
}

export function applyFilters(
  products: Product[],
  f: MarketFilters,
  vendorsById: Record<string, Vendor>
): Product[] {
  const q = f.q.trim().toLowerCase();
  const items = products.filter((p) => {
    const vendor = p.vendorId ? vendorsById[p.vendorId] : undefined;
    if (f.department !== "ALL" && departmentOf(p) !== f.department) return false;
    if (f.subcategory !== "ALL" && subcategoryOf(p) !== f.subcategory) return false;
    if (f.mode === "RENT" && !canRent(p)) return false;
    if (f.mode === "BUY" && !canBuy(p)) return false;
    if (f.audience !== "ALL" && !(p.audience ?? []).includes(f.audience)) return false;
    if (f.occasion !== "ALL" && !p.occasions.some((o) => o.toLowerCase() === f.occasion.toLowerCase()))
      return false;
    if (f.city !== "ALL" && vendor?.city !== f.city) return false;
    if (f.vendor !== "ALL" && vendor?.slug !== f.vendor) return false;
    if (f.size !== "ALL") {
      const s = p.sizes.find((x) => x.size.toLowerCase() === f.size.toLowerCase());
      if (!s) return false;
      if (f.inStockOnly) {
        const ok =
          (f.mode !== "BUY" && canRent(p) && s.stockQty > 0) ||
          (f.mode !== "RENT" && canBuy(p) && (s.saleQty ?? 0) > 0);
        if (!ok) return false;
      }
    }
    if (f.color !== "ALL" && p.color !== f.color) return false;
    if (f.maxRent && (!canRent(p) || p.rentalPrice3Day > f.maxRent)) return false;
    if (f.maxBuy && (!canBuy(p) || (p.purchasePrice ?? 0) > f.maxBuy)) return false;
    if (f.inStockOnly && !isInStock(p, f.mode)) return false;
    if (q) {
      const hay = [
        p.name,
        p.category,
        p.designer,
        p.color,
        vendor?.name ?? "",
        vendor?.city ?? "",
        ...p.occasions,
      ]
        .join(" ")
        .toLowerCase();
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    return true;
  });

  const sorted = [...items];
  switch (f.sort) {
    case "newest":
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case "price_asc":
      sorted.sort((a, b) => sortPrice(a, f.mode) - sortPrice(b, f.mode));
      break;
    case "price_desc":
      sorted.sort((a, b) => {
        const pa = sortPrice(a, f.mode);
        const pb = sortPrice(b, f.mode);
        return (pb === Infinity ? -1 : pb) - (pa === Infinity ? -1 : pa);
      });
      break;
    case "popular":
      sorted.sort((a, b) => popularityScore(b) - popularityScore(a));
      break;
    default:
      sorted.sort(
        (a, b) =>
          Number(b.featured) - Number(a.featured) ||
          Number(b.signature) - Number(a.signature) ||
          popularityScore(b) - popularityScore(a)
      );
  }
  return sorted;
}

/** Options for the filter panel, built from the products in scope */
export function buildFacets(products: Product[], vendorsById: Record<string, Vendor>) {
  const uniq = <T,>(arr: T[]) => Array.from(new Set(arr));
  const sizeOrder = ["XS", "S", "M", "L", "XL", "XXL", "Custom"];
  const sizes = uniq(products.flatMap((p) => p.sizes.map((s) => s.size))).sort((a, b) => {
    const ia = sizeOrder.indexOf(a);
    const ib = sizeOrder.indexOf(b);
    if (ia >= 0 && ib >= 0) return ia - ib;
    if (ia >= 0) return -1;
    if (ib >= 0) return 1;
    return a.localeCompare(b, undefined, { numeric: true });
  });
  const vendors = uniq(products.map((p) => p.vendorId).filter(Boolean) as string[])
    .map((id) => vendorsById[id])
    .filter(Boolean)
    .sort((a, b) => a.name.localeCompare(b.name));
  const cities = uniq(vendors.map((v) => v.city)).sort();
  const colors = uniq(products.map((p) => p.color)).sort();
  const occasions = uniq(products.flatMap((p) => p.occasions)).sort();
  const rentPrices = products.filter(canRent).map((p) => p.rentalPrice3Day);
  const buyPrices = products.filter(canBuy).map((p) => p.purchasePrice as number);
  const ceil = (n: number, step: number) => Math.ceil(n / step) * step;
  return {
    sizes,
    vendors,
    cities,
    colors,
    occasions,
    rentMax: rentPrices.length ? ceil(Math.max(...rentPrices), 1000) : 0,
    buyMax: buyPrices.length ? ceil(Math.max(...buyPrices), 1000) : 0,
  };
}

/* ------------------------------------------------------------------ */
/* Demo database migration (idempotent)                                */
/* ------------------------------------------------------------------ */
type LegacyDb = Omit<DatabaseSchema, "vendors" | "categories"> &
  Partial<Pick<DatabaseSchema, "vendors" | "categories">> & { marketplaceSeeded?: boolean };

/**
 * Adds vendors, categories, marketplace fields and the demo jewellery /
 * accessories catalogue to an older demo database. Safe to run repeatedly.
 */
export function migrateDatabase(db: LegacyDb): DatabaseSchema & { marketplaceSeeded: boolean } {
  const vendors = db.vendors && db.vendors.length ? db.vendors : DEMO_VENDORS;
  const categories = db.categories && db.categories.length ? db.categories : DEFAULT_CATEGORIES;

  const products = db.products.map((p) => {
    if (p.department && p.vendorId) return p;
    const legacy = LEGACY_CATEGORY_MAP[p.category];
    const o = EXISTING_PRODUCT_OVERRIDES[p.id] ?? {};
    const { saleQty, ...fields } = o;
    return {
      ...p,
      vendorId: p.vendorId ?? DESIGNER_TO_VENDOR[p.designer] ?? HOUSE_VENDOR_ID,
      department: p.department ?? fields.department ?? legacy?.department ?? (p.gender === "MEN" ? "men" : "women"),
      subcategory: p.subcategory ?? fields.subcategory ?? legacy?.subcategory,
      modes: p.modes ?? fields.modes ?? (["RENT"] as ListingMode[]),
      purchasePrice: p.purchasePrice ?? fields.purchasePrice,
      mrp: p.mrp ?? fields.mrp,
      audience:
        p.audience ??
        fields.audience ??
        (p.collectionTag === "The Bride"
          ? (["BRIDE"] as Audience[])
          : p.collectionTag === "The Groom"
          ? (["GROOM"] as Audience[])
          : (["GUEST"] as Audience[])),
      sizes: saleQty
        ? p.sizes.map((s) => ({ ...s, saleQty: s.saleQty ?? saleQty[s.size] ?? 0 }))
        : p.sizes,
    };
  });

  if (!db.marketplaceSeeded) {
    const have = new Set(products.map((p) => p.id));
    for (const demo of DEMO_MARKETPLACE_PRODUCTS) {
      if (!have.has(demo.id)) products.push(demo);
    }
  }

  return { ...db, products, vendors, categories, marketplaceSeeded: true };
}

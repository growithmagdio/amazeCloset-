"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import { CategoryNode, Product, Vendor } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import {
  AUDIENCE_LABELS,
  DEFAULT_FILTERS,
  MarketFilters,
  MarketSort,
  applyFilters,
  buildFacets,
  filtersToQuery,
  vendorMap,
} from "@/lib/marketplace";
import { ProductCard } from "@/components/catalog/ProductCard";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { DiscoveryModal } from "./DiscoveryModal";
import { EventDateChip } from "@/components/event/EventDate";
import { RecentlyViewed } from "@/components/catalog/RecentlyViewed";

const PAGE_SIZE = 9;
const NO_FILTERS: Partial<MarketFilters> = {};

/** Collapsible filter group */
function Section({ title, children, open = true }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b border-[#F6F0E8]/10 pb-5">
      <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A] [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
      </summary>
      <div className="pt-3.5">{children}</div>
    </details>
  );
}

const SORT_OPTIONS: { value: MarketSort; label: string }[] = [
  { value: "recommended", label: "Sort: Recommended" },
  { value: "newest", label: "Sort: Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Sort: Popularity" },
];

interface MarketplaceClientProps {
  products: Product[];
  vendors: Vendor[];
  categories: CategoryNode[];
  eyebrow: string;
  title: React.ReactNode;
  description: string;
  /** Filters fixed by the page itself (department, sub-category or designer) */
  base?: Partial<MarketFilters>;
  /** Filters read from the URL */
  initial?: Partial<MarketFilters>;
  /** Show the personalise banner (Shop All only) */
  showDiscovery?: boolean;
  /** Rendered between the page header and the toolbar */
  headerExtra?: React.ReactNode;
}

export function MarketplaceClient({
  products,
  vendors,
  categories,
  eyebrow,
  title,
  description,
  base = NO_FILTERS,
  initial = NO_FILTERS,
  showDiscovery = false,
  headerExtra,
}: MarketplaceClientProps) {
  const baseFilters = useMemo<MarketFilters>(() => ({ ...DEFAULT_FILTERS, ...base }), [base]);
  const [filters, setFilters] = useState<MarketFilters>({ ...baseFilters, ...initial });
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const [bannerHidden, setBannerHidden] = useState(true);

  const vendorsById = useMemo(() => vendorMap(vendors), [vendors]);
  const lockedDepartment = baseFilters.department !== "ALL";
  const lockedSub = baseFilters.subcategory !== "ALL";
  const lockedVendor = baseFilters.vendor !== "ALL";
  const department = categories.find((c) => c.slug === filters.department);

  /* Options come from everything in this page's scope, not the filtered result */
  const scoped = useMemo(
    () =>
      applyFilters(
        products,
        { ...DEFAULT_FILTERS, department: baseFilters.department, subcategory: baseFilters.subcategory, vendor: baseFilters.vendor },
        vendorsById
      ),
    [products, baseFilters, vendorsById]
  );
  const facets = useMemo(() => buildFacets(scoped, vendorsById), [scoped, vendorsById]);
  const results = useMemo(() => applyFilters(products, filters, vendorsById), [products, filters, vendorsById]);
  /* Live counts on the Rent / Buy and Bride / Groom / Guest choices */
  const modeCounts = useMemo(
    () =>
      Object.fromEntries(
        (["ALL", "RENT", "BUY"] as const).map((m) => [m, applyFilters(products, { ...filters, mode: m }, vendorsById).length])
      ) as Record<"ALL" | "RENT" | "BUY", number>,
    [products, filters, vendorsById]
  );
  const audienceCounts = useMemo(
    () =>
      Object.fromEntries(
        (["ALL", "BRIDE", "GROOM", "GUEST"] as const).map((a) => [a, applyFilters(products, { ...filters, audience: a }, vendorsById).length])
      ) as Record<"ALL" | "BRIDE" | "GROOM" | "GUEST", number>,
    [products, filters, vendorsById]
  );

  /* Load more: resets whenever the filters change */
  const filterKey = JSON.stringify(filters);
  const [paging, setPaging] = useState({ key: filterKey, count: PAGE_SIZE });
  const visibleCount = paging.key === filterKey ? paging.count : PAGE_SIZE;
  const visible = results.slice(0, visibleCount);

  /* Keep the URL shareable */
  useEffect(() => {
    const query = filtersToQuery(filters, baseFilters);
    const url = `${window.location.pathname}${query ? `?${query}` : ""}`;
    window.history.replaceState(window.history.state, "", url);
  }, [filters, baseFilters]);

  /* The personalise banner shows until the shopper uses or dismisses it */
  useEffect(() => {
    if (!showDiscovery) return;
    let dismissed = true;
    try {
      dismissed = localStorage.getItem("ac_discovery_banner") === "hidden";
    } catch {
      // storage unavailable
    }
    const t = setTimeout(() => setBannerHidden(dismissed), 0);
    return () => clearTimeout(t);
  }, [showDiscovery]);

  const hideBanner = () => {
    setBannerHidden(true);
    try {
      localStorage.setItem("ac_discovery_banner", "hidden");
    } catch {
      // ignore
    }
  };

  const set = <K extends keyof MarketFilters>(key: K, value: MarketFilters[K]) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () => setFilters({ ...baseFilters, sort: filters.sort });

  /* Removable chips for every active refinement */
  const chips: { label: string; clear: () => void }[] = [];
  if (!lockedDepartment && filters.department !== "ALL")
    chips.push({ label: department?.name ?? filters.department, clear: () => setFilters((p) => ({ ...p, department: "ALL", subcategory: "ALL" })) });
  if (!lockedSub && filters.subcategory !== "ALL")
    chips.push({
      label: department?.subcategories.find((s) => s.slug === filters.subcategory)?.name ?? filters.subcategory,
      clear: () => set("subcategory", "ALL"),
    });
  if (filters.mode !== "ALL") chips.push({ label: filters.mode === "RENT" ? "To rent" : "To buy", clear: () => set("mode", "ALL") });
  if (filters.audience !== "ALL") chips.push({ label: AUDIENCE_LABELS[filters.audience], clear: () => set("audience", "ALL") });
  if (filters.occasion !== "ALL") chips.push({ label: filters.occasion, clear: () => set("occasion", "ALL") });
  if (filters.city !== "ALL") chips.push({ label: filters.city, clear: () => set("city", "ALL") });
  if (!lockedVendor && filters.vendor !== "ALL")
    chips.push({ label: vendors.find((v) => v.slug === filters.vendor)?.name ?? filters.vendor, clear: () => set("vendor", "ALL") });
  if (filters.size !== "ALL") chips.push({ label: `Size ${filters.size}`, clear: () => set("size", "ALL") });
  if (filters.color !== "ALL") chips.push({ label: filters.color, clear: () => set("color", "ALL") });
  if (filters.maxRent) chips.push({ label: `Rent under ${formatINR(filters.maxRent)}`, clear: () => set("maxRent", null) });
  if (filters.maxBuy) chips.push({ label: `Buy under ${formatINR(filters.maxBuy)}`, clear: () => set("maxBuy", null) });
  if (filters.inStockOnly) chips.push({ label: "In stock", clear: () => set("inStockOnly", false) });
  if (filters.q.trim()) chips.push({ label: `“${filters.q.trim()}”`, clear: () => set("q", "") });

  const pill = (active: boolean) =>
    cn(
      "border px-3.5 py-2 text-[0.62rem] uppercase tracking-[0.18em] transition-colors cursor-pointer",
      active
        ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D] font-medium"
        : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]"
    );
  const selectCls =
    "w-full border border-[#F6F0E8]/20 bg-[#1B1717] px-3 py-2.5 text-xs text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none";

  const FilterPanel = (
    <div className="space-y-5 text-xs">
      {/* Category tree */}
      {!lockedSub && (
        <Section title={lockedDepartment ? "Category" : "Department"}>
          <div className="space-y-1">
            {!lockedDepartment && (
              <button
                type="button"
                onClick={() => setFilters((p) => ({ ...p, department: "ALL", subcategory: "ALL" }))}
                className={cn("block w-full py-1 text-left cursor-pointer", filters.department === "ALL" ? "text-[#C6A36A]" : "text-[#BFB5A7] hover:text-[#F6F0E8]")}
              >
                Everything
              </button>
            )}
            {categories
              .filter((c) => !lockedDepartment || c.slug === baseFilters.department)
              .map((c) => (
                <div key={c.slug}>
                  {!lockedDepartment && (
                    <button
                      type="button"
                      onClick={() => setFilters((p) => ({ ...p, department: c.slug, subcategory: "ALL" }))}
                      className={cn(
                        "block w-full py-1 text-left cursor-pointer",
                        filters.department === c.slug && filters.subcategory === "ALL" ? "text-[#C6A36A]" : "text-[#F6F0E8] hover:text-[#C6A36A]"
                      )}
                    >
                      {c.name}
                    </button>
                  )}
                  {(lockedDepartment || filters.department === c.slug) && (
                    <div className={cn("space-y-0.5", !lockedDepartment && "ml-3 border-l border-[#C6A36A]/25 pl-3")}>
                      {lockedDepartment && (
                        <button
                          type="button"
                          onClick={() => set("subcategory", "ALL")}
                          className={cn("block w-full py-1 text-left cursor-pointer", filters.subcategory === "ALL" ? "text-[#C6A36A]" : "text-[#BFB5A7] hover:text-[#F6F0E8]")}
                        >
                          All {c.name}
                        </button>
                      )}
                      {c.subcategories.map((s) => (
                        <button
                          key={s.slug}
                          type="button"
                          onClick={() => setFilters((p) => ({ ...p, department: c.slug, subcategory: s.slug }))}
                          className={cn("block w-full py-1 text-left cursor-pointer", filters.subcategory === s.slug ? "text-[#C6A36A]" : "text-[#BFB5A7] hover:text-[#F6F0E8]")}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
          </div>
        </Section>
      )}

      <Section title="Shopping For">
        <div className="flex flex-wrap gap-2">
          {(["ALL", "BRIDE", "GROOM", "GUEST"] as const).map((a) => (
            <button key={a} type="button" onClick={() => set("audience", a)} className={pill(filters.audience === a)}>
              {a === "ALL" ? "All" : AUDIENCE_LABELS[a]}
              <span className="ml-1.5 font-numeral opacity-60">{audienceCounts[a]}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Occasion">
        <select aria-label="Occasion" value={filters.occasion} onChange={(e) => set("occasion", e.target.value)} className={selectCls}>
          <option value="ALL">All Occasions</option>
          {facets.occasions.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </Section>

      {facets.cities.length > 1 && (
        <Section title="Location">
          <select aria-label="Location" value={filters.city} onChange={(e) => set("city", e.target.value)} className={selectCls}>
            <option value="ALL">All Locations</option>
            {facets.cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Section>
      )}

      {!lockedVendor && facets.vendors.length > 1 && (
        <Section title="Designer / Brand">
          <select aria-label="Designer or brand" value={filters.vendor} onChange={(e) => set("vendor", e.target.value)} className={selectCls}>
            <option value="ALL">All Designers</option>
            {facets.vendors.map((v) => (
              <option key={v.id} value={v.slug}>{v.name}</option>
            ))}
          </select>
        </Section>
      )}

      <Section title="Size">
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => set("size", "ALL")} className={cn(pill(filters.size === "ALL"), "px-3 py-1.5")}>All</button>
          {facets.sizes.map((sz) => (
            <button key={sz} type="button" onClick={() => set("size", sz)} className={cn(pill(filters.size === sz), "px-3 py-1.5 normal-case tracking-normal")}>
              {sz}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Colour" open={false}>
        <select aria-label="Colour" value={filters.color} onChange={(e) => set("color", e.target.value)} className={selectCls}>
          <option value="ALL">All Colours</option>
          {facets.colors.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Section>

      {filters.mode !== "BUY" && facets.rentMax > 0 && (
        <Section title="Rental Price (3 days)">
          <div className="flex items-center justify-between pb-2 text-[#BFB5A7]">
            <span>Up to</span>
            <span className="font-numeral text-[#F6F0E8]">{formatINR(filters.maxRent ?? facets.rentMax)}</span>
          </div>
          <input
            type="range"
            aria-label="Maximum rental price"
            min={1000}
            max={facets.rentMax}
            step={500}
            value={filters.maxRent ?? facets.rentMax}
            onChange={(e) => {
              const v = Number(e.target.value);
              set("maxRent", v >= facets.rentMax ? null : v);
            }}
            className="w-full accent-[#C6A36A]"
          />
        </Section>
      )}

      {filters.mode !== "RENT" && facets.buyMax > 0 && (
        <Section title="Purchase Price">
          <div className="flex items-center justify-between pb-2 text-[#BFB5A7]">
            <span>Up to</span>
            <span className="font-numeral text-[#F6F0E8]">{formatINR(filters.maxBuy ?? facets.buyMax)}</span>
          </div>
          <input
            type="range"
            aria-label="Maximum purchase price"
            min={1000}
            max={facets.buyMax}
            step={500}
            value={filters.maxBuy ?? facets.buyMax}
            onChange={(e) => {
              const v = Number(e.target.value);
              set("maxBuy", v >= facets.buyMax ? null : v);
            }}
            className="w-full accent-[#C6A36A]"
          />
        </Section>
      )}

      <Section title="Availability">
        <label className="flex cursor-pointer items-center gap-3 text-[#BFB5A7]">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={(e) => set("inStockOnly", e.target.checked)}
            className="h-4 w-4 accent-[#C6A36A]"
          />
          Show only pieces in stock
        </label>
      </Section>

      {chips.length > 0 && (
        <button
          type="button"
          onClick={resetFilters}
          className="w-full border border-[#C6A36A]/45 py-2.5 text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors cursor-pointer"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        {/* Editorial page header */}
        <header className="pb-10 border-b border-[#C6A36A]/20 mb-8">
          <p className="eyebrow text-[#C6A36A] mb-3">{eyebrow}</p>
          <h1 className="font-editorial text-[clamp(2.6rem,5.5vw,4.8rem)] font-light leading-[1.03]">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm md:text-base font-light leading-relaxed text-[#BFB5A7]">{description}</p>
          {headerExtra}
        </header>

        {/* Personalised discovery (optional, never forced) */}
        {showDiscovery && !bannerHidden && (
          <div className="mb-8 flex flex-col gap-4 border border-[#C6A36A]/30 bg-[#171313] p-5 md:flex-row md:items-center md:justify-between md:p-6">
            <div className="flex items-start gap-4">
              <Sparkles className="mt-1 h-5 w-5 shrink-0 text-[#C6A36A]" />
              <div>
                <p className="font-editorial text-2xl leading-tight">Shopping for a wedding?</p>
                <p className="mt-1 text-xs font-light text-[#BFB5A7]">
                  Tell us who it is for, where and when. We will bring the right pieces forward.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-3">
              <button
                type="button"
                onClick={() => setDiscoveryOpen(true)}
                className="bg-[#C6A36A] px-5 py-3 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] hover:bg-[#DEC292] cursor-pointer"
              >
                Personalise
              </button>
              <button
                type="button"
                onClick={hideBanner}
                className="border border-[#F6F0E8]/20 px-5 py-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#BFB5A7] hover:border-[#C6A36A] hover:text-[#F6F0E8] cursor-pointer"
              >
                Browse Everything
              </button>
            </div>
          </div>
        )}

        {/* Rent / Buy switch + department shortcuts */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="inline-grid w-full grid-cols-3 border border-[#F6F0E8]/15 sm:w-auto" role="tablist" aria-label="Rent or buy">
            {(["ALL", "RENT", "BUY"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={filters.mode === m}
                onClick={() => setFilters((p) => ({ ...p, mode: m, maxRent: m === "BUY" ? null : p.maxRent, maxBuy: m === "RENT" ? null : p.maxBuy }))}
                className={cn(
                  "px-6 py-3 text-[0.62rem] uppercase tracking-[0.24em] transition-colors cursor-pointer",
                  filters.mode === m ? "bg-[#C6A36A] text-[#100D0D] font-medium" : "text-[#BFB5A7] hover:text-[#F6F0E8]"
                )}
              >
                {m === "ALL" ? "Rent & Buy" : m === "RENT" ? "Rent" : "Buy"}
                <span className="ml-2 font-numeral normal-case tracking-normal opacity-60">{modeCounts[m]}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            {filters.mode !== "BUY" && <EventDateChip />}
            {showDiscovery && bannerHidden && (
              <button
                type="button"
                onClick={() => setDiscoveryOpen(true)}
                className="inline-flex items-center gap-2 self-start text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:text-[#DEC292] cursor-pointer md:self-auto"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Personalise my edit
              </button>
            )}
          </div>
        </div>

        {/* Search, count, sort */}
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C6A36A]" />
            <input
              type="search"
              aria-label="Search the marketplace"
              value={filters.q}
              onChange={(e) => set("q", e.target.value)}
              placeholder="Search lehenga, jhumka, designer, city..."
              className="w-full border border-[#F6F0E8]/20 bg-[#1B1717] pl-10 pr-4 py-3 text-xs text-[#F6F0E8] placeholder:text-[#BFB5A7]/55 focus:border-[#C6A36A] focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center gap-2 border border-[#C6A36A]/40 px-4 py-3 text-[0.65rem] uppercase tracking-[0.2em] text-[#C6A36A] cursor-pointer"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters {chips.length > 0 ? `(${chips.length})` : ""}
            </button>
            <span className="hidden sm:inline text-xs text-[#BFB5A7]">
              <span className="font-numeral text-[#F6F0E8]">{results.length}</span> {results.length === 1 ? "piece" : "pieces"}
            </span>
            <select
              value={filters.sort}
              onChange={(e) => set("sort", e.target.value as MarketSort)}
              aria-label="Sort products"
              className="border border-[#F6F0E8]/20 bg-[#1B1717] px-4 py-3 text-xs text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active refinements */}
        {chips.length > 0 && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={c.clear}
                className="inline-flex items-center gap-1.5 border border-[#C6A36A]/35 bg-[#C6A36A]/10 px-3 py-1.5 text-[0.65rem] tracking-wide text-[#DEC292] hover:border-[#C6A36A] cursor-pointer"
              >
                {c.label}
                <X className="h-3 w-3" />
              </button>
            ))}
            <button type="button" onClick={resetFilters} className="px-2 text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
              Clear all
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#F6F0E8]/10">
            <div className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pr-2 no-scrollbar">{FilterPanel}</div>
          </aside>

          <div className="lg:col-span-9">
            {results.length === 0 ? (
              <div className="border border-[#C6A36A]/25 bg-[#171313] p-12 text-center space-y-4">
                {chips.length > 0 ? (
                  <>
                    <p className="font-editorial text-3xl text-[#F6F0E8]">Nothing matches just yet</p>
                    <p className="text-sm text-[#BFB5A7] font-light max-w-md mx-auto">
                      Try widening your price, removing a filter, or switching between Rent and Buy.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-2 bg-[#C6A36A] px-6 py-3 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] cursor-pointer"
                    >
                      Clear All Filters
                    </button>
                  </>
                ) : (
                  <>
                    <p className="font-editorial text-3xl text-[#F6F0E8]">Nothing listed here yet</p>
                    <p className="text-sm text-[#BFB5A7] font-light max-w-md mx-auto">
                      Pieces in this category will appear here as partners list them.
                    </p>
                    <Link
                      href={lockedDepartment && !lockedVendor ? `/shop/${baseFilters.department}` : "/shop"}
                      className="mt-2 inline-block bg-[#C6A36A] px-6 py-3 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-[#100D0D]"
                    >
                      {lockedDepartment && department ? `Browse all ${department.name}` : "Browse the marketplace"}
                    </Link>
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12">
                  {visible.map((product, idx) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      tone="dark"
                      index={idx % PAGE_SIZE}
                      onQuickView={setQuickProduct}
                      vendor={product.vendorId ? vendorsById[product.vendorId] : undefined}
                      view={filters.mode}
                    />
                  ))}
                </div>

                <div className="mt-14 flex flex-col items-center gap-4">
                  <p className="text-xs text-[#BFB5A7]">
                    Showing <span className="font-numeral text-[#F6F0E8]">{visible.length}</span> of{" "}
                    <span className="font-numeral text-[#F6F0E8]">{results.length}</span>
                  </p>
                  <div className="h-px w-48 bg-[#F6F0E8]/10">
                    <div className="h-px bg-[#C6A36A]" style={{ width: `${(visible.length / results.length) * 100}%` }} />
                  </div>
                  {visible.length < results.length && (
                    <button
                      type="button"
                      onClick={() => setPaging({ key: filterKey, count: visibleCount + PAGE_SIZE })}
                      className="mt-2 border border-[#C6A36A] px-8 py-3.5 text-[0.65rem] uppercase tracking-[0.24em] text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors cursor-pointer"
                    >
                      Load More
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <RecentlyViewed className="mt-20" />
      </div>

      {/* Mobile filter drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] flex lg:hidden">
          <div onClick={() => setMobileFiltersOpen(false)} className="absolute inset-0 bg-[#100D0D]/75 backdrop-blur-sm" />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-[#100D0D] border-l border-[#C6A36A]/25">
            <div className="flex items-center justify-between px-6 py-5 border-b border-[#F6F0E8]/10">
              <p className="eyebrow text-[#C6A36A]">Refine</p>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} className="text-[#F6F0E8] cursor-pointer" aria-label="Close filters">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">{FilterPanel}</div>
            <div className="border-t border-[#F6F0E8]/10 p-4 safe-pb">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="w-full bg-[#C6A36A] py-3.5 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] cursor-pointer"
              >
                Show {results.length} {results.length === 1 ? "piece" : "pieces"}
              </button>
            </div>
          </div>
        </div>
      )}

      <QuickViewModal product={quickProduct} onClose={() => setQuickProduct(null)} />

      {showDiscovery && (
        <DiscoveryModal
          open={discoveryOpen}
          onClose={() => setDiscoveryOpen(false)}
          cities={facets.cities}
          occasions={facets.occasions}
          onApply={(next) => {
            setFilters((p) => ({ ...p, ...next }));
            setDiscoveryOpen(false);
            hideBanner();
          }}
        />
      )}
    </div>
  );
}

/** Small link row used under department headers */
export function SubcategoryLinks({
  department,
  active,
  counts,
}: {
  department: CategoryNode;
  active?: string;
  counts: Record<string, number>;
}) {
  return (
    <nav aria-label={`${department.name} categories`} className="mt-8 -mx-6 flex gap-2 overflow-x-auto px-6 no-scrollbar md:mx-0 md:flex-wrap md:px-0">
      <Link
        href={`/shop/${department.slug}`}
        className={cn(
          "shrink-0 border px-4 py-2 text-[0.62rem] uppercase tracking-[0.2em] transition-colors",
          !active ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A] hover:text-[#F6F0E8]"
        )}
      >
        All {department.name}
      </Link>
      {department.subcategories.map((s) => (
        <Link
          key={s.slug}
          href={`/shop/${department.slug}/${s.slug}`}
          className={cn(
            "shrink-0 border px-4 py-2 text-[0.62rem] uppercase tracking-[0.2em] transition-colors",
            active === s.slug ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A] hover:text-[#F6F0E8]"
          )}
        >
          {s.name}
          <span className="ml-1.5 font-numeral opacity-60">{counts[s.slug] ?? 0}</span>
        </Link>
      ))}
    </nav>
  );
}

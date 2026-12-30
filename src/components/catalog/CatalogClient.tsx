"use client";

import React, { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, Search, X, Calendar } from "lucide-react";
import { Product } from "@/lib/types";
import { ALL_CATEGORIES, MEN_CATEGORIES, OCCASIONS, SIZES, WOMEN_CATEGORIES } from "@/lib/constants";
import { getMinSelectableEventDate } from "@/lib/format";
import { CatalogMode } from "@/lib/catalog-mode";
import { canBuy, canRent } from "@/lib/marketplace";
import { ProductCard } from "./ProductCard";
import { QuickViewModal } from "./QuickViewModal";

interface CatalogClientProps {
  initialProducts: Product[];
  title: string;
  eyebrow: string;
  description: string;
  presetGender?: "ALL" | "WOMEN" | "MEN";
  presetCollection?: string;
  presetOccasion?: string;
  presetCategory?: string;
  presetQuery?: string;
  presetSort?: string;
  /** Rent or Buy view, from ?mode= on the page */
  presetMode?: CatalogMode;
  hideGenderFilter?: boolean;
}

const MODES: { value: CatalogMode; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "RENT", label: "Rent" },
  { value: "BUY", label: "Buy" },
];

export function CatalogClient({
  initialProducts,
  title,
  eyebrow,
  description,
  presetGender = "ALL",
  presetCollection = "ALL",
  presetOccasion = "ALL",
  presetCategory = "ALL",
  presetQuery = "",
  presetSort = "featured",
  presetMode,
  hideGenderFilter = false,
}: CatalogClientProps) {
  // First paint already matches the Rent/Buy view from the link, so the grid doesn't flash every outfit
  const [products, setProducts] = useState<Product[]>(() =>
    presetMode === "BUY" ? initialProducts.filter(canBuy) : presetMode === "RENT" ? initialProducts.filter(canRent) : initialProducts
  );
  const [loading, setLoading] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);

  const [gender, setGender] = useState(presetGender);
  const [category, setCategory] = useState(presetCategory);
  const [occasion, setOccasion] = useState(presetOccasion);
  const [collection, setCollection] = useState(presetCollection);
  const [size, setSize] = useState("ALL");
  const [color, setColor] = useState("ALL");
  const [maxPrice, setMaxPrice] = useState(30000);
  const [eventDate, setEventDate] = useState("");
  const [searchQuery, setSearchQuery] = useState(presetQuery);
  const [sort, setSort] = useState(presetSort);
  const [mode, setModeState] = useState<CatalogMode>(presetMode ?? "ALL");
  /** Highest purchase price among outfits that can be bought, for the Buy slider */
  const buyCeiling = useMemo(() => {
    const prices = initialProducts.map((p) => p.purchasePrice ?? 0).filter((v) => v > 0);
    return prices.length ? Math.ceil(Math.max(...prices) / 5000) * 5000 : 100000;
  }, [initialProducts]);
  const [maxBuy, setMaxBuy] = useState(buyCeiling);

  const setMode = (m: CatalogMode) => {
    setModeState(m);
    if (m === "BUY") setEventDate("");
    // Keep the choice in the address so it survives a refresh or a shared link
    try {
      const url = new URL(window.location.href);
      if (m === "ALL") url.searchParams.delete("mode");
      else url.searchParams.set("mode", m.toLowerCase());
      window.history.replaceState(window.history.state, "", url.toString());
    } catch {
      /* address bar update is optional */
    }
  };

  const availableColors = useMemo(() => {
    return Array.from(new Set(initialProducts.map((p) => p.color)));
  }, [initialProducts]);

  const categoryOptions = useMemo(() => {
    if (gender === "WOMEN") return [...WOMEN_CATEGORIES];
    if (gender === "MEN") return [...MEN_CATEGORIES];
    return [...ALL_CATEGORIES];
  }, [gender]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchFiltered = async () => {
      setLoading(true);
      const params = new URLSearchParams();
      // The original collection pages show outfits only; jewellery lives in /shop
      params.set("department", "apparel");
      if (gender !== "ALL") params.set("gender", gender);
      if (category !== "ALL") params.set("category", category);
      if (occasion !== "ALL") params.set("occasion", occasion);
      if (collection !== "ALL") params.set("collection", collection);
      if (size !== "ALL") params.set("size", size);
      if (color !== "ALL") params.set("color", color);
      if (mode !== "ALL") params.set("mode", mode);
      if (mode !== "BUY" && maxPrice < 30000) params.set("maxPrice", String(maxPrice));
      if (mode === "BUY" && maxBuy < buyCeiling) params.set("maxBuy", String(maxBuy));
      if (mode !== "BUY" && eventDate) params.set("eventDate", eventDate);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());
      params.set("sort", sort);

      try {
        const res = await fetch(`/api/products?${params.toString()}`, {
          signal: controller.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products);
        }
      } catch {
        // Ignore abort
      } finally {
        setLoading(false);
      }
    };

    const t = setTimeout(fetchFiltered, 180);
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [gender, category, occasion, collection, size, color, maxPrice, maxBuy, buyCeiling, mode, eventDate, searchQuery, sort]);

  const clearAllFilters = () => {
    setGender(presetGender);
    setCategory("ALL");
    setOccasion(presetOccasion);
    setCollection(presetCollection);
    setSize("ALL");
    setColor("ALL");
    setMaxPrice(30000);
    setMaxBuy(buyCeiling);
    setEventDate("");
    setSearchQuery("");
    setSort("featured");
  };

  const activeFilterCount =
    (category !== "ALL" ? 1 : 0) +
    (occasion !== "ALL" ? 1 : 0) +
    (size !== "ALL" ? 1 : 0) +
    (color !== "ALL" ? 1 : 0) +
    (mode !== "BUY" && maxPrice < 30000 ? 1 : 0) +
    (mode === "BUY" && maxBuy < buyCeiling ? 1 : 0) +
    (mode !== "BUY" && eventDate ? 1 : 0);

  const modeToggle = (className = "") => (
    <div className={className}>
      <div role="tablist" aria-label="Rent or buy" className="grid grid-cols-3 border border-[#F6F0E8]/15" data-testid="catalog-mode">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            role="tab"
            aria-selected={mode === m.value}
            onClick={() => setMode(m.value)}
            className={`px-3 py-2.5 text-[0.62rem] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
              mode === m.value ? "bg-[#C6A36A] text-[#100D0D] font-medium" : "text-[#BFB5A7] hover:text-[#F6F0E8]"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="mt-2 text-[0.66rem] leading-relaxed text-[#BFB5A7]">
        {mode === "RENT" ? "Pieces you can rent for your dates." : mode === "BUY" ? "Pieces you can buy to keep." : "Everything you can rent or buy."}
      </p>
    </div>
  );

  const FilterPanel = (
    <div className="space-y-8 text-xs">
      {/* Event Date Availability (rentals only) */}
      {mode !== "BUY" && (
      <div className="space-y-2.5 border-b border-[#F6F0E8]/10 pb-6">
        <label className="flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
          <Calendar className="h-3.5 w-3.5" />
          Check Event Date Availability
        </label>
        <input
          type="date"
          min={getMinSelectableEventDate(3)}
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          className="w-full border border-[#F6F0E8]/20 bg-[#1B1717] px-3 py-2.5 text-xs text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none [color-scheme:dark]"
        />
        {eventDate && (
          <button
            type="button"
            onClick={() => setEventDate("")}
            className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
          >
            Clear Date
          </button>
        )}
      </div>
      )}

      {/* Gender */}
      {!hideGenderFilter && (
        <div className="space-y-3 border-b border-[#F6F0E8]/10 pb-6">
          <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
            Department
          </p>
          <div className="flex flex-wrap gap-2">
            {(["ALL", "WOMEN", "MEN"] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGender(g);
                  setCategory("ALL");
                }}
                className={`border px-3.5 py-2 text-[0.62rem] uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                  gender === g
                    ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D] font-medium"
                    : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]"
                }`}
              >
                {g === "ALL" ? "All" : g}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Category */}
      <div className="space-y-3 border-b border-[#F6F0E8]/10 pb-6">
        <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
          Category
        </p>
        <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => setCategory("ALL")}
            className={`block w-full text-left py-1 transition-colors cursor-pointer ${
              category === "ALL" ? "text-[#C6A36A]" : "text-[#BFB5A7] hover:text-[#F6F0E8]"
            }`}
          >
            All Categories
          </button>
          {categoryOptions.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`block w-full text-left py-1 transition-colors cursor-pointer ${
                category === cat ? "text-[#C6A36A]" : "text-[#BFB5A7] hover:text-[#F6F0E8]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Occasion */}
      <div className="space-y-3 border-b border-[#F6F0E8]/10 pb-6">
        <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
          Occasion
        </p>
        <select
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
          className="w-full border border-[#F6F0E8]/20 bg-[#1B1717] px-3 py-2.5 text-xs text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
        >
          <option value="ALL">All Occasions</option>
          {OCCASIONS.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {/* Size */}
      <div className="space-y-3 border-b border-[#F6F0E8]/10 pb-6">
        <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
          Size
        </p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSize("ALL")}
            className={`border px-3 py-1.5 text-[0.62rem] uppercase cursor-pointer ${
              size === "ALL"
                ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]"
                : "border-[#F6F0E8]/15 text-[#BFB5A7]"
            }`}
          >
            All
          </button>
          {SIZES.map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setSize(sz)}
              className={`border px-3 py-1.5 text-[0.62rem] uppercase cursor-pointer ${
                size === sz
                  ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]"
                  : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]"
              }`}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      {/* Color */}
      <div className="space-y-3 border-b border-[#F6F0E8]/10 pb-6">
        <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
          Palette
        </p>
        <select
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="w-full border border-[#F6F0E8]/20 bg-[#1B1717] px-3 py-2.5 text-xs text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
        >
          <option value="ALL">All Colours</option>
          {availableColors.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Max price: rental price, or purchase price in Buy */}
      {mode === "BUY" ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">Max Purchase Price</p>
            <span className="text-[#F6F0E8]">₹{maxBuy.toLocaleString("en-IN")}</span>
          </div>
          <input
            type="range"
            min={5000}
            max={buyCeiling}
            step={1000}
            value={maxBuy}
            aria-label="Maximum purchase price"
            onChange={(e) => setMaxBuy(Number(e.target.value))}
            className="w-full accent-[#C6A36A]"
          />
        </div>
      ) : (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[0.62rem] uppercase tracking-[0.24em] text-[#C6A36A]">
            Max 3-Day Rental
          </p>
          <span className="text-[#F6F0E8]">₹{maxPrice.toLocaleString("en-IN")}</span>
        </div>
        <input
          type="range"
          min={5000}
          max={30000}
          step={1000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#C6A36A]"
        />
      </div>
      )}

      {activeFilterCount > 0 && (
        <button
          type="button"
          onClick={clearAllFilters}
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
        {/* Editorial Page Header */}
        <header className="pb-12 border-b border-[#C6A36A]/20 mb-10">
          <p className="eyebrow text-[#C6A36A] mb-3">{eyebrow}</p>
          <h1 className="font-editorial text-[clamp(2.6rem,5.5vw,4.8rem)] font-light leading-[1.03]">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm md:text-base font-light leading-relaxed text-[#BFB5A7]">
            {description}
          </p>
        </header>

        {/* Rent or Buy, above the search and filters on every screen size */}
        {modeToggle("mb-6 max-w-md")}

        {/* Search + Sort + Mobile Filter Bar */}
        <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between mb-10">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C6A36A]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lehenga, sherwani, designer, occasion..."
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
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
            </button>

            <span className="hidden sm:inline text-xs text-[#BFB5A7]">
              {products.length} {products.length === 1 ? "look" : "looks"}
            </span>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort outfits"
              className="border border-[#F6F0E8]/20 bg-[#1B1717] px-4 py-3 text-xs text-[#F6F0E8] focus:border-[#C6A36A] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest Arrivals</option>
              <option value="price_asc">{mode === "BUY" ? "Price" : "Rental"}: Low to High</option>
              <option value="price_desc">{mode === "BUY" ? "Price" : "Rental"}: High to Low</option>
            </select>
          </div>
        </div>

        {/* Main Grid with Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#F6F0E8]/10">
            <div className="sticky top-28">{FilterPanel}</div>
          </aside>

          <div className="lg:col-span-9">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="space-y-3 animate-pulse">
                    <div className="aspect-[3/4] bg-[#1F1A1A]" />
                    <div className="h-3 w-24 bg-[#1F1A1A]" />
                    <div className="h-5 w-48 bg-[#1F1A1A]" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="border border-[#C6A36A]/25 bg-[#171313] p-12 text-center space-y-4">
                <p className="font-editorial text-3xl text-[#F6F0E8]">
                  No ensembles match these criteria
                </p>
                <p className="text-sm text-[#BFB5A7] font-light max-w-md mx-auto">
                  {mode === "BUY"
                    ? "Fewer outfits are available to buy than to rent. Try Rent & Buy, widen the price, or clear a filter."
                    : "Try widening your price window, choosing a different celebration date, or clearing one of your active filters."}
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-2 bg-[#C6A36A] px-6 py-3 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-[#100D0D] cursor-pointer"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-7 gap-y-12">
                {products.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    tone="dark"
                    index={idx}
                    view={mode}
                    onQuickView={setQuickProduct}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-[100] flex lg:hidden">
          <div
            onClick={() => setMobileFiltersOpen(false)}
            className="absolute inset-0 bg-[#100D0D]/75 backdrop-blur-sm"
          />
          <div className="relative ml-auto flex h-full w-full max-w-xs flex-col bg-[#100D0D] border-l border-[#C6A36A]/25 p-6 overflow-y-auto">
            <div className="flex items-center justify-between pb-5 border-b border-[#F6F0E8]/10 mb-6">
              <p className="eyebrow text-[#C6A36A]">Refine Archive</p>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="text-[#F6F0E8]"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}

      <QuickViewModal
        product={quickProduct}
        onClose={() => setQuickProduct(null)}
      />
    </div>
  );
}

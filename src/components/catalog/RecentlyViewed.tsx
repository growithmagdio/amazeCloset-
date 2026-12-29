"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/lib/types";
import { cn, formatINR } from "@/lib/format";
import { canBuy, canRent } from "@/lib/marketplace";
import { useRecentlyViewed } from "@/lib/recently-viewed";

let catalogue: Promise<Product[]> | null = null;
/** Listed pieces with current prices, fetched once per visit */
function loadCatalogue() {
  if (!catalogue) {
    catalogue = fetch("/api/products")
      .then((r) => (r.ok ? r.json() : { products: [] }))
      .then((d) => (d.products ?? []) as Product[])
      .catch(() => {
        catalogue = null;
        return [];
      });
  }
  return catalogue;
}

/**
 * "Recently viewed" row for Shop and the bag. Shows current prices and
 * skips pieces that are no longer listed. Hidden when there is nothing to show.
 */
export function RecentlyViewed({ excludeIds = [], className }: { excludeIds?: string[]; className?: string }) {
  const { ids, clear } = useRecentlyViewed();
  const [products, setProducts] = useState<Product[] | null>(null);

  useEffect(() => {
    if (ids.length === 0) return;
    let live = true;
    loadCatalogue().then((list) => live && setProducts(list));
    return () => {
      live = false;
    };
  }, [ids.length]);

  const items = useMemo(() => {
    if (!products) return [];
    const byId = new Map(products.map((p) => [p.id, p]));
    const skip = new Set(excludeIds);
    return ids.filter((id) => !skip.has(id)).map((id) => byId.get(id)).filter(Boolean).slice(0, 8) as Product[];
  }, [ids, products, excludeIds]);

  if (ids.length === 0 || items.length === 0) return null;

  return (
    <section className={cn("border-t border-[#C6A36A]/20 pt-10", className)} aria-labelledby="recently-viewed" data-testid="recently-viewed">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-[#C6A36A] mb-1.5">Pick up where you left off</p>
          <h2 id="recently-viewed" className="font-editorial text-3xl md:text-4xl font-light">
            Recently <span className="italic text-[#DEC292]">viewed</span>
          </h2>
        </div>
        <button type="button" onClick={clear} className="text-[0.6rem] uppercase tracking-[0.2em] text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer">
          Clear
        </button>
      </div>
      <ul className="-mx-6 flex snap-x gap-5 overflow-x-auto px-6 pb-2 no-scrollbar md:mx-0 md:px-0">
        {items.map((p) => (
          <li key={p.id} className="w-[44vw] max-w-[220px] shrink-0 snap-start sm:w-[200px]">
            <Link href={`/products/${p.slug}`} className="group block">
              <span className="relative block aspect-[3/4] overflow-hidden bg-[#1C1818]">
                <Image src={p.images[0]} alt={p.name} fill sizes="220px" className="object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
              </span>
              <span className="mt-3 block truncate text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">{p.designer}</span>
              <span className="mt-1 block font-editorial text-lg leading-tight text-[#F6F0E8] group-hover:text-[#DEC292]">{p.name}</span>
              <span className="mt-1 block text-[0.72rem] text-[#BFB5A7]">
                {canRent(p) ? `Rent ${formatINR(p.rentalPrice3Day)} / 3 days` : ""}
                {canRent(p) && canBuy(p) ? " · " : ""}
                {canBuy(p) && p.purchasePrice ? `Buy ${formatINR(p.purchasePrice)}` : ""}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

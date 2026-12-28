import React from "react";
import type { Metadata } from "next";
import { MarketplaceClient } from "@/components/marketplace/MarketplaceClient";
import { filtersFromParams } from "@/lib/marketplace";
import { getMarketplaceData } from "@/lib/marketplace/server";
import { ShopDepartmentTiles } from "@/components/marketplace/ShopDepartmentTiles";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop All",
  description:
    "Rent or buy bridal lehengas, sherwanis, sarees, temple jewellery and occasion accessories from AmazeCloset's partner designers and boutiques.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const { products, vendors, categories } = getMarketplaceData();
  const initial = filtersFromParams(sp);
  const dept = typeof sp.dept === "string" ? sp.dept : undefined;
  if (dept && categories.some((c) => c.slug === dept)) initial.department = dept;

  return (
    <MarketplaceClient
      key={JSON.stringify(sp)}
      products={products}
      vendors={vendors}
      categories={categories}
      initial={initial}
      showDiscovery
      eyebrow="The AmazeCloset Marketplace"
      title={
        <>
          Shop <span className="italic text-[#DEC292]">All</span>
        </>
      }
      description="Couture to rent for the day, heirlooms to keep for a lifetime. Every piece is listed by a partner designer, boutique or jeweller and chosen by AmazeCloset."
      headerExtra={<ShopDepartmentTiles categories={categories} products={products} />}
    />
  );
}

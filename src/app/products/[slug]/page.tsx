import React from "react";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db/store";
import { ProductDetailClient } from "@/components/catalog/ProductDetailClient";
import { completeLookFor } from "@/lib/lookbook";
import {
  APPAREL_DEPARTMENTS,
  departmentOf,
  publicProducts,
  subcategoryOf,
  vendorMap,
} from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const product = db.products.find((p) => p.slug === slug);
  if (!product) return { title: "Outfit Not Found" };
  return {
    title: product.name,
    description: product.description,
  };
}

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const db = readDb();
  const listed = publicProducts(db);
  const product = listed.find((p) => p.slug === slug || p.id === slug);

  if (!product) notFound();

  const vendorsById = vendorMap(db.vendors);
  const vendor = product.vendorId ? vendorsById[product.vendorId] : undefined;
  const dept = departmentOf(product);
  const sub = subcategoryOf(product);
  const isApparel = APPAREL_DEPARTMENTS.includes(dept);

  // Outfits keep their original pairing rule; marketplace pieces pair within their department
  const similar = (
    isApparel
      ? listed.filter(
          (p) =>
            p.id !== product.id &&
            APPAREL_DEPARTMENTS.includes(departmentOf(p)) &&
            (p.gender === product.gender || p.category === product.category)
        )
      : listed
          .filter((p) => p.id !== product.id && departmentOf(p) === dept)
          .sort((a, b) => Number(subcategoryOf(b) === sub) - Number(subcategoryOf(a) === sub))
  ).slice(0, 4);

  const shown = new Set([product.id, ...similar.map((p) => p.id)]);
  const moreFromVendor = vendor
    ? listed.filter((p) => p.vendorId === vendor.id && !shown.has(p.id)).slice(0, 4)
    : [];

  const category = db.categories.find((c) => c.slug === dept);
  const subName = category?.subcategories.find((x) => x.slug === sub)?.name;
  const crumbs =
    !isApparel && category
      ? [
          { label: "Shop", href: "/shop" },
          { label: category.name, href: `/shop/${category.slug}` },
          ...(subName ? [{ label: subName, href: `/shop/${category.slug}/${sub}` }] : []),
        ]
      : undefined;

  const reservedDates = db.bookings
    .filter(
      (b) =>
        b.productId === product.id &&
        b.bookingStatus !== "CANCELLED" &&
        b.bookingStatus !== "COMPLETED"
    )
    .map((b) => ({
      size: b.size,
      startDate: b.rentalStartDate,
      endDate: b.rentalEndDate,
      type: "booking" as const,
    }));

  const blockedDates = db.availabilityBlocks
    .filter((blk) => blk.productId === product.id)
    .map((blk) => ({
      size: blk.size,
      startDate: blk.startDate,
      endDate: blk.endDate,
      reason: blk.reason,
      type: "block" as const,
    }));

  return (
    <ProductDetailClient
      key={product.id}
      product={product}
      similar={similar}
      unavailableRanges={[...reservedDates, ...blockedDates]}
      vendor={vendor}
      moreFromVendor={moreFromVendor}
      vendorsById={vendorsById}
      crumbs={crumbs}
      initialMode={sp.mode === "buy" ? "BUY" : undefined}
      completeLook={completeLookFor(product, listed)}
    />
  );
}

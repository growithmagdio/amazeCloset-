import React from "react";
import { notFound } from "next/navigation";
import { readDb } from "@/lib/db/store";
import { ProductDetailClient } from "@/components/catalog/ProductDetailClient";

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
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const product = db.products.find((p) => p.slug === slug || p.id === slug);

  if (!product) notFound();

  const similar = db.products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.gender === product.gender || p.category === product.category)
    )
    .slice(0, 4);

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
      product={product}
      similar={similar}
      unavailableRanges={[...reservedDates, ...blockedDates]}
    />
  );
}

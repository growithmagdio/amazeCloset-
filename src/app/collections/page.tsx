import React from "react";
import { readDb } from "@/lib/db/store";
import { apparelOnly } from "@/lib/marketplace";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { parseCatalogMode } from "@/lib/catalog-mode";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Rental Collection",
  description: "Explore curated designer bridal lehengas, sarees, royal sherwanis, gowns, and tuxedos available for rent.",
};

export default async function CollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    occasion?: string;
    collection?: string;
    gender?: string;
    category?: string;
    q?: string;
    sort?: string;
    mode?: string;
  }>;
}) {
  const params = await searchParams;
  const db = readDb();

  const presetGender =
    params.gender?.toUpperCase() === "WOMEN"
      ? "WOMEN"
      : params.gender?.toUpperCase() === "MEN"
      ? "MEN"
      : "ALL";

  return (
    <CatalogClient
      key={JSON.stringify(params)}
      initialProducts={apparelOnly(db.products)}
      presetMode={parseCatalogMode(params.mode)}
      eyebrow="The AmazeCloset Archive"
      title="Curated Couture Rentals"
      description="Filter by occasion, silhouette, size, palette, or live event-date availability. Every piece arrives restored, steamed, and ready for your celebration."
      presetGender={presetGender}
      presetCollection={params.collection ?? "ALL"}
      presetOccasion={params.occasion ?? "ALL"}
      presetCategory={params.category ?? "ALL"}
      presetQuery={params.q ?? ""}
      presetSort={params.sort ?? "featured"}
    />
  );
}

import React from "react";
import { readDb } from "@/lib/db/store";
import { apparelOnly } from "@/lib/marketplace";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { parseCatalogMode } from "@/lib/catalog-mode";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Women Collection",
  description: "Rent designer bridal lehengas, Banarasi silk sarees, wedding gowns, reception dresses, and Anarkali suits.",
};

export default async function WomenCollectionPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;
  const db = readDb();
  const women = apparelOnly(db.products).filter((p) => p.gender === "WOMEN");

  return (
    <CatalogClient
      presetMode={parseCatalogMode(mode)}
      initialProducts={women}
      eyebrow="Womenswear Edit"
      title="The Women Collection"
      description="Bridal lehengas, heirloom Banarasi sarees, sculpted couture gowns, emerald Anarkalis, and contemporary Indo-Western drapes curated for unforgettable entrances."
      presetGender="WOMEN"
      hideGenderFilter
    />
  );
}

import React from "react";
import { readDb } from "@/lib/db/store";
import { apparelOnly } from "@/lib/marketplace";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { parseCatalogMode } from "@/lib/catalog-mode";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Bridal Collection",
  description: "Opulent designer bridal lehengas and couture wedding gowns available for luxury rental.",
};

export default async function BridalCollectionPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;
  const db = readDb();
  const bridal = apparelOnly(db.products).filter(
    (p) => p.collectionTag === "The Bride" || p.category === "Bridal Lehengas" || p.category === "Wedding Gowns"
  );

  return (
    <CatalogClient
      presetMode={parseCatalogMode(mode)}
      initialProducts={bridal}
      eyebrow="The Bride"
      title="Bridal Couture Archive"
      description="Hand-embroidered burgundy velvet lehengas, luminous ivory champagne ensembles, and cathedral-train reception gowns crafted to turn vows into timeless cinema."
      presetGender="WOMEN"
      presetCollection="The Bride"
      hideGenderFilter
    />
  );
}

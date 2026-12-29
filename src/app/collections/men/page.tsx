import React from "react";
import { readDb } from "@/lib/db/store";
import { apparelOnly } from "@/lib/marketplace";
import { CatalogClient } from "@/components/catalog/CatalogClient";
import { parseCatalogMode } from "@/lib/catalog-mode";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Men Collection",
  description: "Rent royal designer sherwanis, velvet tuxedos, Jodhpuri bandhgalas, wedding suits, and kurta sets.",
};

export default async function MenCollectionPage({ searchParams }: { searchParams: Promise<{ mode?: string }> }) {
  const { mode } = await searchParams;
  const db = readDb();
  const men = apparelOnly(db.products).filter((p) => p.gender === "MEN");

  return (
    <CatalogClient
      presetMode={parseCatalogMode(mode)}
      initialProducts={men}
      eyebrow="Menswear Atelier"
      title="The Men Collection"
      description="Sharp tailoring meets regal heritage — ivory mulberry silk sherwanis, deep burgundy Jodhpuri bandhgalas, midnight velvet tuxedos, and festive kurta edits."
      presetGender="MEN"
      hideGenderFilter
    />
  );
}

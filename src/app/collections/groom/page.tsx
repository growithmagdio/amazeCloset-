import React from "react";
import { readDb } from "@/lib/db/store";
import { apparelOnly } from "@/lib/marketplace";
import { CatalogClient } from "@/components/catalog/CatalogClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Groom Collection",
  description: "Royal sherwanis, Jodhpuri sets, and black-tie tuxedos for the modern groom.",
};

export default function GroomCollectionPage() {
  const db = readDb();
  const groom = apparelOnly(db.products).filter((p) => p.collectionTag === "The Groom" || p.gender === "MEN");

  return (
    <CatalogClient
      initialProducts={groom}
      eyebrow="The Groom"
      title="The Groom Edit"
      description="Architectural silhouettes sculpted in mulberry raw silk, deep wine velvet, and Italian cotton velvet — tailored for poised ceremony and black-tie portraits."
      presetGender="MEN"
      presetCollection="The Groom"
      hideGenderFilter
    />
  );
}

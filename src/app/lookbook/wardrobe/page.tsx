import React from "react";
import type { Metadata } from "next";
import { getLookbookCatalogue } from "@/lib/lookbook/server";
import { WardrobeClient } from "@/components/lookbook/WardrobeClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Wardrobe",
  description: "Pieces you already own, ready to style with the AmazeCloset marketplace.",
};

export default function WardrobePage() {
  const { categories } = getLookbookCatalogue();
  return <WardrobeClient categories={categories} />;
}

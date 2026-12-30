import React from "react";
import type { Metadata } from "next";
import { getLookbookCatalogue } from "@/lib/lookbook/server";
import { SavedLooksClient } from "@/components/lookbook/SavedLooksClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Saved Looks",
  description: "Every look you saved, ready to compare and book.",
};

export default function SavedLooksPage() {
  const { products, categories } = getLookbookCatalogue();
  return <SavedLooksClient products={products} categories={categories} />;
}

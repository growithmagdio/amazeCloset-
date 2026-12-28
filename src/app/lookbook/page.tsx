import React from "react";
import type { Metadata } from "next";
import { getLookbookCatalogue } from "@/lib/lookbook/server";
import { LookbookIndexClient } from "@/components/lookbook/LookbookIndexClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Lookbooks",
  description: "Combine couture, jewellery and accessories into complete looks, compare them and add your favourite to the bag.",
};

export default function LookbookPage() {
  const { products, categories } = getLookbookCatalogue();
  return <LookbookIndexClient products={products} categories={categories} />;
}

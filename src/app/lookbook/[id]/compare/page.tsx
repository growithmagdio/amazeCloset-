import React from "react";
import type { Metadata } from "next";
import { getLookbookCatalogue } from "@/lib/lookbook/server";
import { LookbookCompareClient } from "@/components/lookbook/LookbookCompareClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Looks",
  description: "Compare complete looks side by side: rental, purchase, refundable deposits and availability.",
};

export default async function LookbookComparePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { products, categories } = getLookbookCatalogue();
  return <LookbookCompareClient lookbookId={id} products={products} categories={categories} />;
}

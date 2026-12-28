import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getLookbookCatalogue } from "@/lib/lookbook/server";
import { LookbookBuilderClient } from "@/components/lookbook/LookbookBuilderClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Lookbook Builder",
  description: "Build complete looks from AmazeCloset's partner designers, jewellers and your own wardrobe.",
};

export default async function LookbookBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { products, categories } = getLookbookCatalogue();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#100D0D]" />}>
      <LookbookBuilderClient lookbookId={id} products={products} categories={categories} />
    </Suspense>
  );
}

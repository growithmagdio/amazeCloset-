import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getLookbookCatalogue } from "@/lib/lookbook/server";
import { SelectLookClient } from "@/components/lookbook/SelectLookClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your Selected Look",
  description: "Choose rental dates and sizes for your selected look, then continue to checkout.",
};

export default async function SelectLookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { products, categories } = getLookbookCatalogue();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#100D0D]" />}>
      <SelectLookClient lookbookId={id} products={products} categories={categories} />
    </Suspense>
  );
}

import React, { Suspense } from "react";
import type { Metadata } from "next";
import { getLookbookCatalogue } from "@/lib/lookbook/server";
import { SharedLookClient } from "@/components/lookbook/SharedLookClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shared Look",
  description: "A look shared from AmazeCloset's Lookbook Builder.",
  robots: { index: false },
};

export default function SharedLookPage() {
  const { products, categories } = getLookbookCatalogue();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#100D0D]" />}>
      <SharedLookClient products={products} categories={categories} />
    </Suspense>
  );
}

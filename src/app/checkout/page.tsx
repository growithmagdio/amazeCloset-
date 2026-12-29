import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "./CheckoutClient";
import { getMarketplaceData } from "@/lib/marketplace/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your rentals and purchases and send your AmazeCloset order request.",
};

export default function CheckoutPage() {
  const { vendors } = getMarketplaceData();
  // Only what the delivery estimate needs; no partner contact details
  const dispatchByVendor = Object.fromEntries(vendors.map((v) => [v.id, { name: v.name, dispatchDays: v.dispatchDays ?? 3 }]));
  return <CheckoutClient dispatchByVendor={dispatchByVendor} />;
}

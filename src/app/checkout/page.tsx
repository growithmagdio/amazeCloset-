import React from "react";
import type { Metadata } from "next";
import { CheckoutClient } from "./CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your rentals and purchases and send your AmazeCloset order request.",
};

export default function CheckoutPage() {
  return <CheckoutClient />;
}

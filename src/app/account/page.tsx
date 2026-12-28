import React, { Suspense } from "react";
import type { Metadata } from "next";
import { AccountDashboard } from "./AccountDashboard";

export const metadata: Metadata = {
  title: "My Account",
  description: "Your AmazeCloset orders, rentals, wishlist, addresses and measurements.",
};

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#100D0D]" />}>
      <AccountDashboard />
    </Suspense>
  );
}

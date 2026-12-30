import React from "react";
import type { Metadata } from "next";
import { PayClient } from "./PayClient";

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
};

export default async function PayPage({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  return <PayClient orderRef={decodeURIComponent(ref)} />;
}

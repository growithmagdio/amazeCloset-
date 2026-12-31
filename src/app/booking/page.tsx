import React from "react";
import { readDb } from "@/lib/db/store";
import { canRent } from "@/lib/marketplace";
import { BookingWizard } from "@/components/booking/BookingWizard";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Reserve Your Look",
  description: "Check live availability and reserve designer wedding and occasion outfits with transparent refundable deposits.",
};

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{
    product?: string;
    size?: string;
    date?: string;
    duration?: string;
    fit?: string;
  }>;
}) {
  const params = await searchParams;
  const db = readDb();

  return (
    <BookingWizard
      products={db.products.filter(canRent)}
      initialSlug={params.product}
      initialSize={params.size}
      initialDate={params.date}
      initialDuration={params.duration ? Number(params.duration) : 3}
      initialFit={params.fit}
    />
  );
}

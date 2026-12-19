import React from "react";
import { readDb } from "@/lib/db/store";
import { B2BClient } from "@/components/b2b/B2BClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "B2B Partnerships",
  description: "Bulk wedding and occasion wear rental partnerships for wedding planners, boutiques, studios, and event companies.",
};

export default function B2BPage() {
  const db = readDb();
  return <B2BClient products={db.products} initialEnquiries={db.b2bEnquiries} />;
}

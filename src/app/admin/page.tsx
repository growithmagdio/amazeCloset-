import React from "react";
import { AdminClient } from "@/components/admin/AdminClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Dashboard",
  description: "AmazeCloset atelier operations dashboard for managing outfits, inventory, bookings, inspections, and B2B partnerships.",
};

export default function AdminPage() {
  return <AdminClient />;
}

import React from "react";
import type { Metadata } from "next";
import { RequestsClient } from "@/components/lookbook/RequestsClient";

export const metadata: Metadata = {
  title: "Styling Requests",
  description: "Your optional styling appointment requests for saved looks.",
};

export default function LookRequestsPage() {
  return <RequestsClient />;
}

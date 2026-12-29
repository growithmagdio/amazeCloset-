import React, { Suspense } from "react";
import type { Metadata } from "next";
import { RegisterClient } from "./RegisterClient";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your AmazeCloset account to save looks, book rentals and track your orders.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#100D0D]" />}>
      <RegisterClient />
    </Suspense>
  );
}

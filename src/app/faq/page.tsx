import React from "react";
import { FaqSection } from "@/components/home/FaqSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";

export const metadata = {
  title: "FAQ",
  description: "Answers on AmazeCloset outfit rentals, sizing, alterations, dry cleaning, refundable security deposits, and B2B partnerships.",
};

export default function FaqPage() {
  return (
    <div className="pt-16">
      <FaqSection compact={false} />
      <NewsletterSection />
    </div>
  );
}

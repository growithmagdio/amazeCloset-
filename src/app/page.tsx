import React from "react";
import nextDynamic from "next/dynamic";
import { readDb } from "@/lib/db/store";
import { CinematicHero } from "@/components/home/CinematicHero";
import { BrandIntro } from "@/components/home/BrandIntro";
import { ExploreCollections } from "@/components/home/ExploreCollections";

// Dynamically code-split heavy below-the-fold interactive/animation sections
const ShopByOccasion = nextDynamic(
  () => import("@/components/home/ShopByOccasion").then((m) => m.ShopByOccasion),
  { loading: () => <section className="h-[620px] bg-[#F6F0E8]" aria-hidden="true" /> }
);
const SignatureCollection = nextDynamic(
  () => import("@/components/home/SignatureCollection").then((m) => m.SignatureCollection)
);
const EditorialCampaign = nextDynamic(
  () => import("@/components/home/EditorialCampaign").then((m) => m.EditorialCampaign)
);
const HowRentingWorks = nextDynamic(
  () => import("@/components/home/HowRentingWorks").then((m) => m.HowRentingWorks)
);
const WhyAmazeCloset = nextDynamic(
  () => import("@/components/home/WhyAmazeCloset").then((m) => m.WhyAmazeCloset)
);
const B2BSection = nextDynamic(
  () => import("@/components/home/B2BSection").then((m) => m.B2BSection)
);
const BrandStorySection = nextDynamic(
  () => import("@/components/home/BrandStorySection").then((m) => m.BrandStorySection)
);
const TestimonialsSection = nextDynamic(
  () => import("@/components/home/TestimonialsSection").then((m) => m.TestimonialsSection)
);
const FaqSection = nextDynamic(
  () => import("@/components/home/FaqSection").then((m) => m.FaqSection)
);
const NewsletterSection = nextDynamic(
  () => import("@/components/home/NewsletterSection").then((m) => m.NewsletterSection)
);

export const dynamic = "force-dynamic";

export default function HomePage() {
  const db = readDb();
  const signatureProducts = db.products.filter((p) => p.signature);
  const displaySignature =
    signatureProducts.length >= 6 ? signatureProducts : db.products.slice(0, 6);

  return (
    <>
      <CinematicHero />
      <BrandIntro />
      <ExploreCollections />
      <ShopByOccasion />
      <SignatureCollection products={displaySignature} />
      <EditorialCampaign />
      <HowRentingWorks />
      <WhyAmazeCloset />
      <B2BSection />
      <BrandStorySection />
      <TestimonialsSection />
      <FaqSection compact />
      <NewsletterSection />
    </>
  );
}

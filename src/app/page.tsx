import React from "react";
import nextDynamic from "next/dynamic";
import { readDb } from "@/lib/db/store";
import { CinematicHero } from "@/components/home/CinematicHero";
import { LoadingIntro } from "@/components/intro/LoadingIntro";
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

// Cached at the edge and refreshed every minute: the first byte comes from the CDN instead of a server render on every visit
export const revalidate = 60;

export default function HomePage() {
  const db = readDb();
  // looks per occasion for the Shop by Occasion line-up (outfits only)
  const outfits = db.products.filter((p) => p.department === "women" || p.department === "men");
  const MAIN = ["Wedding", "Reception", "Engagement", "Mehendi", "Sangeet"];
  const occasionCounts: Record<string, number> = Object.fromEntries(
    MAIN.map((o) => [o, outfits.filter((p) => p.occasions.includes(o)).length])
  );
  occasionCounts.Special = outfits.filter((p) => p.occasions.some((o) => !MAIN.includes(o))).length;

  return (
    <>
      <LoadingIntro />
      <CinematicHero />
      <BrandIntro />
      <ExploreCollections />
      <ShopByOccasion counts={occasionCounts} />
      <SignatureCollection products={db.products} />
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

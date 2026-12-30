import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { OCCASIONS } from "@/lib/constants";
import { readDb } from "@/lib/db/store";
import { apparelOnly } from "@/lib/marketplace";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Occasion Collections",
  description: "Discover luxury Indian wedding and celebration outfits curated for every ceremony.",
};

const OCCASION_IMAGES = [
  "/images/bride-colonnade-portrait.jpg",
  "/images/gown-champagne-reception.jpg",
  "/images/jodhpuri-burgundy-royal.jpg",
  "/images/anarkali-emerald-velvet.jpg",
  "/images/tuxedo-midnight-bandhgala.jpg",
  "/images/groom-ivory-sherwani.jpg",
  "/images/bride-twilight-portrait.jpg",
  "/images/bridal-burgundy-lehenga.jpg",
  "/images/saree-banarasi-gold.jpg",
  "/images/royal-couple-portrait.jpg",
  "/images/couture-showroom-portrait.jpg",
];

export default function OccasionCollectionsPage() {
  const db = readDb();

  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <header className="pb-12 border-b border-[#C6A36A]/20 mb-14">
          <p className="eyebrow text-[#C6A36A] mb-3">Ceremony Curations</p>
          <h1 className="font-editorial text-[clamp(2.6rem,5.4vw,4.8rem)] font-light leading-[1.04]">
            Occasion <span className="italic text-[#DEC292]">Collections</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm md:text-base font-light text-[#BFB5A7]">
            From sunlit Haldi mornings and joyful Mehendi courtyards to sacred vows,
            black-tie receptions, and corporate galas — discover ensembles curated for
            every chapter on your calendar.
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {OCCASIONS.map((occ, idx) => {
            const count = apparelOnly(db.products).filter((p) => p.occasions.includes(occ)).length;
            return (
              <Link
                key={occ}
                href={`/collections?occasion=${encodeURIComponent(occ)}`}
                data-cursor="EXPLORE"
                className="group relative aspect-[4/5] overflow-hidden bg-[#1B1717] border border-[#F6F0E8]/10 hover:border-[#C6A36A]/60 editorial-image-zoom transition-colors"
              >
                <img
                  src={OCCASION_IMAGES[idx % OCCASION_IMAGES.length]}
                  alt={`${occ} collection`}
                  className="h-full w-full object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100D0D]/92 via-[#100D0D]/28 to-transparent" />
                <div className="absolute inset-x-6 bottom-6 flex items-end justify-between">
                  <div>
                    <p className="text-[0.6rem] uppercase tracking-[0.26em] text-[#C6A36A]">
                      {count} Curated {count === 1 ? "Look" : "Looks"}
                    </p>
                    <h2 className="font-editorial text-3xl text-[#F6F0E8] group-hover:text-[#DEC292] transition-colors mt-1">
                      {occ}
                    </h2>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#C6A36A]/55 text-[#C6A36A] group-hover:bg-[#C6A36A] group-hover:text-[#100D0D] transition-colors">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

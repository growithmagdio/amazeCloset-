"use client";

import React from "react";
import Image from "next/image";
import { EditorialHeading, Reveal } from "@/components/motion/Reveal";
import { MagneticButton } from "@/components/motion/MagneticButton";

const B2B_AUDIENCES = [
  "Wedding Planners",
  "Event Management Firms",
  "Luxury Boutiques",
  "Fashion Studios",
  "Photographers",
  "Corporate Event Organisers",
];

export function B2BSection() {
  return (
    <section className="relative bg-[#431A28] text-[#F6F0E8] py-24 md:py-32 overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-7">
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-[#C6A36A]" />
                <span className="eyebrow text-[#C6A36A]">B2B Partnership Program</span>
              </div>
            </Reveal>

            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.5rem,5vw,4.5rem)] font-light leading-[1.06]">
                Together, We Dress
                <span className="block italic text-[#DEC292]">
                  Extraordinary Occasions.
                </span>
              </h2>
            </EditorialHeading>

            <Reveal delay={0.14}>
              <p className="max-w-lg text-sm md:text-base font-light leading-relaxed text-[#F6F0E8]/85">
                Partner directly with AmazeCloset for bulk wedding entourage
                capsules, editorial production pulls, boutique consignments, and
                recurring studio access with dedicated account coordination.
              </p>
            </Reveal>

            <Reveal delay={0.22}>
              <div className="flex flex-wrap gap-2.5 pt-2">
                {B2B_AUDIENCES.map((aud) => (
                  <span
                    key={aud}
                    className="border border-[#C6A36A]/40 px-3.5 py-2 text-[0.65rem] uppercase tracking-[0.18em] text-[#F6F0E8]/90"
                  >
                    {aud}
                  </span>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <MagneticButton href="/b2b" variant="gold" size="lg">
                  Become a Partner
                </MagneticButton>
                <MagneticButton href="/b2b#dashboard" variant="outline-ivory" size="lg">
                  Explore B2B Portal
                </MagneticButton>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal clip>
              <div className="relative aspect-[16/11] w-full overflow-hidden border border-[#C6A36A]/35 bg-[#2C1019] editorial-image-zoom">
                <Image
                  src="/images/b2b-couture-showroom.jpg"
                  alt="AmazeCloset private luxury couture showroom salon"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2C1019]/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[0.58rem] uppercase tracking-[0.26em] text-[#C6A36A]">
                      Private Partner Lounge
                    </p>
                    <p className="font-editorial text-2xl italic text-[#F6F0E8]">
                      Bulk capsules &amp; priority date locks.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

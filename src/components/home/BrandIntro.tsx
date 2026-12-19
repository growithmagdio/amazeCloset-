"use client";

import React from "react";
import Image from "next/image";
import { EditorialHeading, Reveal } from "@/components/motion/Reveal";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function BrandIntro() {
  return (
    <section
      id="brand-intro"
      className="relative bg-[#F6F0E8] text-[#100D0D] py-24 md:py-36 overflow-hidden scroll-mt-20"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-14 lg:grid-cols-12 items-center">
          {/* Left Editorial Statement */}
          <div className="lg:col-span-7 space-y-8">
            <Reveal direction="none">
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-[#431A28]" />
                <span className="eyebrow text-[#431A28]">The AmazeCloset Philosophy</span>
              </div>
            </Reveal>

            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.5rem,5.4vw,4.7rem)] font-light leading-[1.06] text-[#100D0D]">
                Beyond Fashion.
                <span className="block italic text-[#431A28]">Beyond Occasions.</span>
              </h2>
            </EditorialHeading>

            <Reveal delay={0.18}>
              <p className="max-w-xl text-base md:text-lg font-light leading-relaxed text-[#3E3834]">
                The most extraordinary garments were never meant to gather dust
                inside dark wardrobes after a single evening. AmazeCloset reimagines
                Indian luxury wedding fashion as a living couture archive — giving
                brides, grooms, guests, and creative partners effortless access to
                heirloom craftsmanship.
              </p>
            </Reveal>

            <Reveal delay={0.28}>
              <div className="grid grid-cols-3 gap-6 max-w-lg border-t border-[#100D0D]/15 pt-8">
                <div>
                  <p className="font-editorial text-3xl md:text-4xl text-[#431A28]">10–15%</p>
                  <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-[#635B55]">
                    Of Retail Value
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-3xl md:text-4xl text-[#431A28]">3–7 Days</p>
                  <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-[#635B55]">
                    Flexible Windows
                  </p>
                </div>
                <div>
                  <p className="font-editorial text-3xl md:text-4xl text-[#431A28]">B2C &amp; B2B</p>
                  <p className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-[#635B55]">
                    Curated Access
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.34}>
              <div className="pt-2">
                <MagneticButton href="/collections" variant="dark">
                  Explore The Archive
                </MagneticButton>
              </div>
            </Reveal>
          </div>

          {/* Right Asymmetrical Editorial Portrait */}
          <div className="lg:col-span-5">
            <Reveal clip className="relative">
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#D9CBBB] editorial-image-zoom">
                <Image
                  src="/images/saree-banarasi-gold.jpg"
                  alt="Champagne gold handwoven Banarasi silk saree editorial"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />
              </div>
              <div className="absolute -bottom-5 -left-5 hidden md:block border border-[#C6A36A] bg-[#100D0D] px-6 py-4 text-[#F6F0E8] max-w-[230px]">
                <p className="text-[0.58rem] uppercase tracking-[0.26em] text-[#C6A36A]">
                  Editorial Archive
                </p>
                <p className="font-editorial mt-1 text-lg italic leading-snug">
                  Handloom heritage, ready for modern celebrations.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

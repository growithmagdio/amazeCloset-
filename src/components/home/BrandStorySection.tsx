"use client";

import React from "react";
import Image from "next/image";
import { EditorialHeading, Reveal } from "@/components/motion/Reveal";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function BrandStorySection() {
  return (
    <section className="relative bg-[#F6F0E8] text-[#100D0D] py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-14 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <Reveal clip>
              <div className="relative aspect-[3/4] overflow-hidden bg-[#D9CBBB] editorial-image-zoom">
                <Image
                  src="/images/atelier-zardozi-craft.jpg"
                  alt="Master artisan hands embroidering antique gold zardozi onto deep burgundy velvet"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-center"
                />
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2 lg:pl-10 space-y-7">
            <Reveal>
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-[#431A28]" />
                <span className="eyebrow text-[#431A28]">Our Brand Story</span>
              </div>
            </Reveal>

            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.4rem,4.8vw,4.3rem)] font-light leading-[1.06]">
                Craftsmanship Worth
                <span className="block italic text-[#431A28]">Celebrating Again.</span>
              </h2>
            </EditorialHeading>

            <Reveal delay={0.14}>
              <p className="max-w-xl text-sm md:text-base font-light leading-relaxed text-[#423C38]">
                Every lehenga, sherwani, and handwoven saree inside AmazeCloset
                represents hundreds of hours of Indian textile artistry — zardozi,
                dabka, kadwa Banarasi silk, and refined modern tailoring. Rather
                than locking these heirlooms away after a single photograph, we
                preserve, restore, and share them with discerning wearers who
                appreciate beauty and conscious luxury.
              </p>
            </Reveal>

            <Reveal delay={0.22}>
              <blockquote className="border-l border-[#C6A36A] pl-6 py-1 max-w-lg">
                <p className="font-editorial text-2xl italic text-[#431A28] leading-snug">
                  &ldquo;True luxury is not measured by how many pieces hang unused
                  in a closet, but by the unforgettable evenings a masterpiece lives
                  through.&rdquo;
                </p>
              </blockquote>
            </Reveal>

            <Reveal delay={0.28}>
              <div className="pt-2">
                <MagneticButton href="/about" variant="outline-dark">
                  Read Our Full Story
                </MagneticButton>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}

import React from "react";
import Image from "next/image";
import { MagneticButton } from "@/components/motion/MagneticButton";

export const metadata = {
  title: "About Us",
  description: "The AmazeCloset philosophy — luxury Indian wedding and occasion wear crafted to be celebrated more than once.",
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8]">
      {/* Hero */}
      <section className="relative pt-36 pb-24 border-b border-[#C6A36A]/20 overflow-hidden">
        <Image
          src="/images/atelier-zardozi-wide.jpg"
          alt="Hand-embroidered zardozi atelier"
          fill
          sizes="100vw"
          quality={60}
          className="object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#100D0D] via-[#100D0D]/80 to-[#100D0D]/85" />
        <div className="relative z-10 mx-auto max-w-4xl px-6 text-center space-y-6">
          <p className="eyebrow text-[#C6A36A]">Our Maison</p>
          <h1 className="font-editorial text-[clamp(2.8rem,6vw,5.4rem)] font-light leading-[1.04]">
            Beyond Fashion.
            <span className="block italic text-[#DEC292]">Beyond Occasions.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-sm md:text-base font-light leading-relaxed text-[#CFC6B8]">
            AmazeCloset exists to liberate heirloom Indian couture from single-evening
            wardrobes — combining luxury curation, architectural preservation, and
            effortless rental access for discerning clients and B2B partners.
          </p>
        </div>
      </section>

      {/* Editorial Narrative */}
      <section className="bg-[#F6F0E8] text-[#100D0D] py-24">
        <div className="mx-auto max-w-[1280px] px-6 md:px-10 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="eyebrow text-[#431A28]">The Archive Ethos</p>
            <h2 className="font-editorial text-4xl md:text-5xl font-light leading-tight">
              Preserving artisan stories for generations of celebration.
            </h2>
            <p className="text-sm md:text-base font-light leading-relaxed text-[#423C38]">
              Every silhouette inside our collection is inspected stitch by stitch for
              fabric drape, hand-zardozi density, authentic silk provenance, and modern
              camera presence. Between celebrations, pieces rest inside climate-aware
              archival covers after specialist dry cleaning and restoration.
            </p>
            <div className="pt-2 flex flex-wrap gap-4">
              <MagneticButton href="/collections" variant="dark">
                Explore Collection
              </MagneticButton>
              <MagneticButton href="/b2b" variant="outline-dark">
                Partner With Us
              </MagneticButton>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-[16/11]">
              <Image
                src="/images/campaign-royal-couple.jpg"
                alt="Royal Indian couple campaign"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

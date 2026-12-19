"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { EditorialHeading, Reveal } from "@/components/motion/Reveal";

const COLLECTIONS = [
  {
    title: "The Bride",
    subtitle: "Bridal Lehengas, Heirloom Veils & Couture Gowns",
    href: "/collections/bridal",
    image: "/images/bridal-burgundy-lehenga.jpg",
    span: "lg:col-span-7 aspect-[4/5] lg:aspect-[16/13]",
    tag: "01",
  },
  {
    title: "The Groom",
    subtitle: "Royal Sherwanis, Jodhpuris & Midnight Tuxedos",
    href: "/collections/groom",
    image: "/images/groom-ivory-sherwani.jpg",
    span: "lg:col-span-5 aspect-[4/5]",
    tag: "02",
  },
  {
    title: "The Wedding Guest",
    subtitle: "Handwoven Banarasi Sarees & Refined Silk Tailoring",
    href: "/collections/women",
    image: "/images/saree-banarasi-gold.jpg",
    span: "lg:col-span-5 aspect-[4/5]",
    tag: "03",
  },
  {
    title: "The Celebration Edit",
    subtitle: "Anarkalis, Indo-Western Drapes & Sangeet Statements",
    href: "/collections?collection=The%20Celebration%20Edit",
    image: "/images/anarkali-emerald-velvet.jpg",
    span: "lg:col-span-7 aspect-[4/5] lg:aspect-[16/13]",
    tag: "04",
  },
];

export function ExploreCollections() {
  return (
    <section className="relative bg-[#100D0D] text-[#F6F0E8] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-[#C6A36A]/20">
          <div>
            <p className="eyebrow text-[#C6A36A] mb-3">Curated Edits</p>
            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-none">
                Explore the <span className="italic text-[#DEC292]">Collections</span>
              </h2>
            </EditorialHeading>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.26em] text-[#C6A36A] hover:text-[#F6F0E8] transition-colors"
          >
            View Complete Catalogue
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8">
          {COLLECTIONS.map((col, idx) => (
            <Reveal key={col.title} delay={idx * 0.08} className={col.span}>
              <Link
                href={col.href}
                data-cursor="EXPLORE"
                className="group relative block h-full w-full overflow-hidden bg-[#1D1818] editorial-image-zoom border border-[#F6F0E8]/10 hover:border-[#C6A36A]/55 transition-colors duration-700"
              >
                <Image
                  src={col.image}
                  alt={col.title}
                  fill
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  className="object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100D0D]/90 via-[#100D0D]/25 to-transparent transition-opacity duration-500 group-hover:opacity-95" />

                <span className="absolute left-6 top-6 font-editorial text-sm tracking-[0.2em] text-[#C6A36A]">
                  {col.tag}
                </span>

                <div className="absolute inset-x-6 bottom-7 md:inset-x-8 md:bottom-9 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="font-editorial text-3xl md:text-5xl font-light text-[#F6F0E8] group-hover:text-[#DEC292] transition-colors">
                      {col.title}
                    </h3>
                    <p className="mt-2 max-w-sm text-xs md:text-sm font-light text-[#F6F0E8]/80">
                      {col.subtitle}
                    </p>
                  </div>
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#C6A36A]/60 text-[#C6A36A] transition-all duration-500 group-hover:bg-[#C6A36A] group-hover:text-[#100D0D]">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

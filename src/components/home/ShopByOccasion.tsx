"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const OCCASION_CARDS = [
  {
    name: "Wedding",
    note: "Heirloom lehengas & royal sherwanis for sacred vows.",
    image: "/images/bride-colonnade-portrait.jpg",
    href: "/collections?occasion=Wedding",
  },
  {
    name: "Reception",
    note: "Sculpted couture gowns & midnight velvet tuxedos.",
    image: "/images/gown-champagne-reception.jpg",
    href: "/collections?occasion=Reception",
  },
  {
    name: "Engagement",
    note: "Luminous ivory weaves & tailored Jodhpuri silhouettes.",
    image: "/images/jodhpuri-burgundy-royal.jpg",
    href: "/collections?occasion=Engagement",
  },
  {
    name: "Mehendi",
    note: "Fluid jewel-toned Anarkalis crafted for effortless movement.",
    image: "/images/anarkali-emerald-velvet.jpg",
    href: "/collections?occasion=Mehendi",
  },
  {
    name: "Sangeet",
    note: "Evening drama built to catch chandelier light.",
    image: "/images/tuxedo-midnight-bandhgala.jpg",
    href: "/collections?occasion=Sangeet",
  },
  {
    name: "Special Occasions",
    note: "Black-tie galas, nikahs, church weddings & anniversaries.",
    image: "/images/bride-twilight-portrait.jpg",
    href: "/collections/occasions",
  },
];

export function ShopByOccasion() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return;

      const getScrollAmount = () =>
        -Math.max(0, track.scrollWidth - window.innerWidth + 112);

      gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(0, track.scrollWidth - window.innerWidth + 220)}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      // Refresh ScrollTrigger once custom fonts & images settle
      const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 400);
      if (typeof document !== "undefined" && "fonts" in document) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }
      return () => clearTimeout(refreshTimer);
    });

    return () => mm.revert();
  }, []);

  // The wrapper stays put while GSAP wraps the pinned section in its spacer,
  // so leaving the page does not try to remove a node that has moved.
  return (
    <div>
    <section
      ref={sectionRef}
      className="relative bg-[#F6F0E8] text-[#100D0D] py-20 lg:pt-28 lg:pb-10 lg:h-[100svh] lg:flex lg:flex-col lg:justify-start overflow-hidden"
    >
      <div className="mx-auto w-full max-w-[1440px] px-6 md:px-10 lg:px-14 mb-7 lg:mb-8 shrink-0 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-[#431A28] mb-2">Dressed for Every Chapter</p>
          <h2 className="font-editorial text-[clamp(2.2rem,4.2vw,3.8rem)] font-light leading-[1.06] text-[#100D0D]">
            Shop by <span className="italic text-[#431A28]">Occasion</span>
          </h2>
        </div>
        <Link
          href="/collections/occasions"
          className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.24em] text-[#431A28] hover:text-[#100D0D] transition-colors"
        >
          All 11 Occasions
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Horizontal storytelling track (pinned on desktop, smooth swipe on mobile/tablet) */}
      <div className="w-full overflow-x-auto lg:overflow-visible no-scrollbar pl-6 md:pl-10 lg:pl-14 pr-6">
        <div
          ref={trackRef}
          className="flex gap-6 md:gap-8 w-max will-change-transform pb-2"
        >
          {OCCASION_CARDS.map((occ, idx) => (
            <Link
              key={occ.name}
              href={occ.href}
              data-cursor="DISCOVER"
              className="group relative flex w-[76vw] sm:w-[320px] lg:w-[320px] xl:w-[360px] shrink-0 flex-col bg-[#EDE5D9] border border-[#100D0D]/10 hover:border-[#431A28]/50 transition-colors"
            >
              <div className="relative aspect-[4/5] lg:aspect-auto lg:h-[min(46svh,400px)] w-full overflow-hidden editorial-image-zoom bg-[#242020]">
                <Image
                  src={occ.image}
                  alt={occ.name}
                  fill
                  sizes="(max-width: 640px) 76vw, (max-width: 1280px) 320px, 360px"
                  className="object-cover object-top"
                />
                <span className="absolute left-4 top-4 bg-[#100D0D]/80 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.26em] text-[#C6A36A]">
                  0{idx + 1}
                </span>
              </div>
              <div className="p-5 lg:p-6 flex items-end justify-between gap-4">
                <div>
                  <h3 className="font-editorial text-2xl md:text-3xl text-[#100D0D] group-hover:text-[#431A28] transition-colors">
                    {occ.name}
                  </h3>
                  <p className="mt-1.5 text-xs font-light leading-relaxed text-[#5B534D]">
                    {occ.note}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#431A28] transition-transform duration-300 group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
    </div>
  );
}

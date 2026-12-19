"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MagneticButton } from "@/components/motion/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

export function EditorialCampaign() {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !sectionRef.current || !imgRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        imgRef.current,
        { scale: 1.0, yPercent: -6 },
        {
          scale: 1.12,
          yPercent: 6,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-[#100D0D] py-24"
    >
      <div ref={imgRef} className="absolute inset-0 h-full w-full will-change-transform">
        <Image
          src="/images/campaign-royal-couple.jpg"
          alt="Indian royal couple in ivory bridal lehenga and midnight velvet sherwani inside a heritage palace arch"
          fill
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>
      <div className="absolute inset-0 bg-[#100D0D]/55" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#100D0D]/90 via-transparent to-[#100D0D]/70" />
      <div className="absolute inset-0 film-grain" />

      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center space-y-7">
        <p className="eyebrow text-[#C6A36A]">Campaign Editorial • 2026</p>
        <h2 className="font-editorial text-[clamp(2.5rem,5.8vw,5.2rem)] font-light leading-[1.06] text-[#F6F0E8]">
          Some Moments Are Too Beautiful
          <span className="block italic text-[#DEC292]">to Wear Just Once.</span>
        </h2>
        <p className="mx-auto max-w-xl text-sm md:text-base font-light leading-relaxed text-[#F6F0E8]/85">
          Experience museum-grade Indian wedding silhouettes crafted for fleeting,
          extraordinary evenings — cared for, steamed, and preserved between every
          celebration.
        </p>
        <div className="pt-3">
          <MagneticButton href="/booking" variant="ivory" size="lg">
            Reserve Your Date
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}

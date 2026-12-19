"use client";

import React from "react";
import { WHY_AMAZECLOSET } from "@/lib/constants";
import { EditorialHeading, Reveal } from "@/components/motion/Reveal";

export function WhyAmazeCloset() {
  return (
    <section className="relative bg-[#181414] text-[#F6F0E8] py-24 md:py-32 border-t border-[#C6A36A]/15">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="eyebrow text-[#C6A36A] mb-3">The Atelier Standard</p>
          <EditorialHeading>
            <h2 className="font-editorial text-[clamp(2.4rem,4.8vw,4.2rem)] font-light leading-tight">
              Why <span className="italic text-[#DEC292]">AmazeCloset</span>
            </h2>
          </EditorialHeading>
          <p className="mt-4 text-sm font-light leading-relaxed text-[#BFB5A7]">
            Built on dependable garment standards, specialist restoration, and
            calm concierge care for every celebration we dress.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-12">
          {WHY_AMAZECLOSET.map((pillar, idx) => (
            <Reveal
              key={pillar.number}
              delay={idx * 0.06}
              className="border-t border-[#C6A36A]/35 pt-6 space-y-3"
            >
              <span className="font-editorial text-xl italic text-[#C6A36A]">
                {pillar.number}.
              </span>
              <h3 className="font-editorial text-2xl md:text-[1.7rem] text-[#F6F0E8]">
                {pillar.title}
              </h3>
              <p className="text-sm font-light leading-relaxed text-[#BFB5A7]">
                {pillar.description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

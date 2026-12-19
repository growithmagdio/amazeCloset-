"use client";

import React from "react";
import { RENTAL_STEPS } from "@/lib/constants";
import { EditorialHeading, Reveal } from "@/components/motion/Reveal";

export function HowRentingWorks() {
  return (
    <section className="relative bg-[#F6F0E8] text-[#100D0D] py-24 md:py-32">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end mb-16 pb-8 border-b border-[#100D0D]/15">
          <div className="lg:col-span-7">
            <p className="eyebrow text-[#431A28] mb-3">The Rental Ritual</p>
            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.4rem,4.8vw,4.2rem)] font-light leading-none">
                How Renting <span className="italic text-[#431A28]">Works</span>
              </h2>
            </EditorialHeading>
          </div>
          <p className="lg:col-span-5 text-sm md:text-[0.95rem] font-light leading-relaxed text-[#4C4540]">
            Six calm, transparent steps from discovering your silhouette to
            effortless post-celebration return — with garment hygiene and
            non-destructive alterations handled inside our atelier.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-l border-[#100D0D]/12">
          {RENTAL_STEPS.map((item, idx) => (
            <Reveal
              key={item.step}
              delay={idx * 0.06}
              className="group relative border-b border-r border-[#100D0D]/12 p-8 md:p-10 transition-colors duration-500 hover:bg-[#EDE5D9]"
            >
              <span className="font-editorial text-4xl md:text-5xl font-light text-[#C6A36A] transition-transform duration-500 inline-block group-hover:-translate-y-1">
                {item.step}
              </span>
              <h3 className="font-editorial mt-5 text-2xl md:text-[1.7rem] text-[#100D0D]">
                {item.title}
              </h3>
              <p className="mt-3 text-sm font-light leading-relaxed text-[#524A44]">
                {item.description}
              </p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { SAMPLE_TESTIMONIALS } from "@/lib/constants";
import { EditorialHeading } from "@/components/motion/Reveal";

export function TestimonialsSection() {
  const [idx, setIdx] = useState(0);
  const current = SAMPLE_TESTIMONIALS[idx];

  const prev = () =>
    setIdx((i) => (i - 1 + SAMPLE_TESTIMONIALS.length) % SAMPLE_TESTIMONIALS.length);
  const next = () => setIdx((i) => (i + 1) % SAMPLE_TESTIMONIALS.length);

  return (
    <section className="relative bg-[#100D0D] text-[#F6F0E8] py-24 md:py-32 border-t border-[#C6A36A]/20">
      <div className="mx-auto max-w-4xl px-6 text-center">
        <p className="eyebrow text-[#C6A36A] mb-3">Voices of the Atelier</p>
        <EditorialHeading>
          <h2 className="font-editorial text-[clamp(2.2rem,4.4vw,3.8rem)] font-light">
            Client <span className="italic text-[#DEC292]">Impressions</span>
          </h2>
        </EditorialHeading>
        <p className="mt-3 text-[0.62rem] uppercase tracking-[0.24em] text-[#BFB5A7]/70">
          Illustrative sample testimonials — replace with verified client reviews
        </p>

        <div className="relative mt-12 min-h-[210px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              <p className="font-editorial text-2xl sm:text-3xl md:text-[2.2rem] italic font-light leading-snug text-[#F6F0E8]">
                &ldquo;{current.quote}&rdquo;
              </p>
              <div className="space-y-1">
                <p className="text-sm uppercase tracking-[0.22em] text-[#C6A36A]">
                  {current.author}
                </p>
                <p className="text-xs text-[#BFB5A7] font-light">{current.occasion}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous testimonial"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A36A]/35 text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-[0.65rem] tracking-[0.3em] text-[#BFB5A7]">
            0{idx + 1} / 0{SAMPLE_TESTIMONIALS.length}
          </span>
          <button
            type="button"
            onClick={next}
            aria-label="Next testimonial"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A36A]/35 text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </section>
  );
}

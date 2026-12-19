"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/constants";
import { EditorialHeading } from "@/components/motion/Reveal";

export function FaqSection({ compact = true }: { compact?: boolean }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const items = compact ? FAQ_ITEMS.slice(0, 5) : FAQ_ITEMS;

  return (
    <section className="relative bg-[#F6F0E8] text-[#100D0D] py-24 md:py-32">
      <div className="mx-auto max-w-4xl px-6 md:px-10">
        <div className="text-center mb-14">
          <p className="eyebrow text-[#431A28] mb-3">Questions &amp; Guidance</p>
          <EditorialHeading>
            <h2 className="font-editorial text-[clamp(2.3rem,4.6vw,4rem)] font-light leading-none">
              Frequently <span className="italic text-[#431A28]">Asked</span>
            </h2>
          </EditorialHeading>
        </div>

        <div className="border-t border-[#100D0D]/15 divide-y divide-[#100D0D]/15">
          {items.map((item, idx) => {
            const open = openIdx === idx;
            return (
              <div key={item.question} className="py-6">
                <button
                  type="button"
                  onClick={() => setOpenIdx(open ? null : idx)}
                  aria-expanded={open}
                  className="flex min-h-[44px] w-full items-center justify-between gap-6 text-left cursor-pointer"
                >
                  <div>
                    <span className="block text-[0.58rem] uppercase tracking-[0.26em] text-[#431A28] mb-1">
                      {item.category}
                    </span>
                    <span className="font-editorial text-xl md:text-2xl text-[#100D0D]">
                      {item.question}
                    </span>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#100D0D]/20 text-[#431A28]">
                    {open ? <Minus className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pt-4 pr-10 text-sm font-light leading-relaxed text-[#4C4540]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {compact && (
          <div className="mt-10 text-center">
            <Link
              href="/faq"
              className="text-[0.68rem] uppercase tracking-[0.26em] text-[#431A28] underline underline-offset-8 hover:text-[#100D0D]"
            >
              View All Rental Questions
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

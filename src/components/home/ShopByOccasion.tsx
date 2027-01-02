"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";

/**
 * Shop by Occasion as a line-up: one look for each occasion stands on the
 * same floor, the chosen one in front and the rest stepping back in scale.
 * Swipe, tap a figure, use the list or the arrows to bring a look forward.
 */

type Occ = {
  key: string;
  name: string;
  note: string;
  img: string;
  ratio: number;
  href: string;
};

const OCCASIONS: Occ[] = [
  { key: "Wedding", name: "Wedding", note: "Heirloom lehengas and royal sherwanis for sacred vows.", img: "wedding", ratio: 0.519, href: "/collections?occasion=Wedding" },
  { key: "Reception", name: "Reception", note: "Sculpted couture gowns and midnight velvet tuxedos.", img: "reception", ratio: 0.845, href: "/collections?occasion=Reception" },
  { key: "Engagement", name: "Engagement", note: "Luminous weaves and tailored jodhpuri silhouettes.", img: "engagement", ratio: 0.277, href: "/collections?occasion=Engagement" },
  { key: "Mehendi", name: "Mehendi", note: "Fluid jewel-toned anarkalis made for effortless movement.", img: "mehendi", ratio: 0.448, href: "/collections?occasion=Mehendi" },
  { key: "Sangeet", name: "Sangeet", note: "Evening drama built to catch the chandelier light.", img: "sangeet", ratio: 0.259, href: "/collections?occasion=Sangeet" },
  { key: "Special", name: "Special Occasions", note: "Black-tie galas, nikahs, church weddings and anniversaries.", img: "special", ratio: 0.449, href: "/collections/occasions" },
];

/** Where each figure stands by its place in the line (0 = front) */
const SLOTS = [
  { x: 42, s: 1, o: 1 },
  { x: 63, s: 0.74, o: 1 },
  { x: 76, s: 0.58, o: 0.95 },
  { x: 87, s: 0.47, o: 0.9 },
  { x: 97, s: 0.38, o: 0 },
];
const MOBILE_SLOTS = [
  { x: 34, s: 1, o: 1 },
  { x: 72, s: 0.66, o: 1 },
  { x: 92, s: 0.5, o: 0.9 },
  { x: 106, s: 0.4, o: 0 },
  { x: 110, s: 0.35, o: 0 },
];

export function ShopByOccasion({ counts = {}, total = 11 }: { counts?: Record<string, number>; total?: number }) {
  const [active, setActive] = useState(0);
  const n = OCCASIONS.length;
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const go = (i: number) => setActive(((i % n) + n) % n);
  const cur = OCCASIONS[active];
  const count = counts[cur.key];

  return (
    <section className="relative overflow-hidden bg-[#F6F0E8] text-[#100D0D] py-20 md:py-24" data-testid="shop-by-occasion">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_45%_55%,rgba(222,194,146,0.35),transparent_70%)]" />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-3 text-[#431A28]">Dressed for every chapter</p>
            <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-none">
              Shop by <span className="italic text-[#431A28]">Occasion</span>
            </h2>
            <p className="mt-3 text-sm text-[#5E534C]">Swipe, or tap a look to bring it forward.</p>
          </div>
          <Link
            href="/collections/occasions"
            className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.26em] text-[#431A28] transition-colors hover:text-[#C6A36A]"
          >
            All {total} Occasions <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative mt-6 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* the line-up */}
          <div className="relative">
          <div
            className="ac-occ-stage relative h-[440px] touch-pan-y select-none sm:h-[520px] lg:h-[580px]"
            onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
            onPointerUp={(e) => {
              const d = drag.current;
              drag.current = null;
              if (!d) return;
              const dx = e.clientX - d.x;
              if (Math.abs(dx) > 45) go(active + (dx < 0 ? 1 : -1));
            }}
            data-testid="occasion-stage"
          >
            {/* the brand, large and faint, behind the figures */}
            <p
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[14%] -translate-x-1/2 whitespace-nowrap font-editorial text-[clamp(4.5rem,12vw,11rem)] italic leading-none text-[#C6A36A]/[0.18]"
            >
              AmazeCloset
            </p>
            <div aria-hidden="true" className="absolute inset-x-0 bottom-[3%] h-px bg-gradient-to-r from-transparent via-[#C6A36A]/40 to-transparent" />

            {OCCASIONS.map((o, i) => {
              const r = (i - active + n) % n;
              const visible = r < SLOTS.length - 1;
              const slot = SLOTS[Math.min(r, SLOTS.length - 1)];
              const mslot = MOBILE_SLOTS[Math.min(r, MOBILE_SLOTS.length - 1)];
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => {
                    if (r !== 0) go(i);
                  }}
                  tabIndex={visible && r > 0 ? 0 : -1}
                  aria-label={r === 0 ? `${o.name}, in front` : `Bring ${o.name} forward`}
                  className="ac-occ-figure absolute bottom-[3%] h-[86%] cursor-pointer focus-visible:outline-none"
                  style={
                    {
                      "--x": slot.x,
                      "--mx": mslot.x,
                      "--s": slot.s,
                      "--ms": mslot.s,
                      "--o": slot.o,
                      "--mo": mslot.o,
                      zIndex: 40 - r,
                      aspectRatio: `${o.ratio}`,
                      pointerEvents: visible && r > 0 ? "auto" : "none",
                    } as React.CSSProperties
                  }
                  data-testid={r === 0 ? "occasion-front" : "occasion-figure"}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`/images/occasion/${o.img}.webp`}
                    alt={r === 0 ? `${o.name} look` : ""}
                    draggable={false}
                    loading={r < 3 ? "eager" : "lazy"}
                    className="pointer-events-none h-full w-auto max-w-none select-none [filter:drop-shadow(0_22px_18px_rgba(67,26,40,0.18))]"
                  />
                  <span aria-hidden="true" className="absolute -bottom-1 left-1/2 h-3 w-[70%] -translate-x-1/2 rounded-[50%] bg-[#431A28]/15 blur-md" />
                </button>
              );
            })}

          </div>

            {/* name and action, over the floor on the left */}
            <div className="pointer-events-none relative z-50 mt-4 lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:max-w-[19rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={cur.key}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-auto pb-1"
                >
                  <h3 className="font-editorial text-[clamp(2.6rem,6vw,4.6rem)] font-light leading-[0.95] text-[#431A28]" data-testid="occasion-name">
                    {cur.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#5E534C]">{cur.note}</p>
                  <div className="mt-4 flex items-center gap-5">
                    <Link
                      href={cur.href}
                      className="inline-flex items-center gap-2 rounded-full bg-[#431A28] px-5 py-3 text-[0.65rem] uppercase tracking-[0.2em] text-[#F6F0E8] transition-colors hover:bg-[#5A2437]"
                      data-testid="occasion-shop"
                    >
                      Shop {cur.name} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {typeof count === "number" && (
                      <span className="text-xs text-[#5E534C]">
                        {count} {count === 1 ? "look" : "looks"}
                      </span>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* the list */}
          <div className="flex flex-col justify-center gap-5">
            <ul className="no-scrollbar flex gap-3 overflow-x-auto lg:flex-col lg:overflow-visible" role="tablist" aria-label="Occasions">
              {OCCASIONS.map((o, i) => {
                const on = i === active;
                return (
                  <li key={o.key} className="shrink-0">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => go(i)}
                      className={`flex w-[220px] items-center gap-3 rounded-xl border bg-white/70 p-2.5 pr-3 text-left transition-all lg:w-full cursor-pointer ${
                        on ? "border-[#C6A36A] shadow-[0_10px_24px_rgba(67,26,40,0.12)]" : "border-[#431A28]/10 hover:border-[#C6A36A]/60"
                      }`}
                    >
                      <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-[#EDE3D6]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={`/images/occasion/${o.img}.webp`} alt="" className="absolute left-1/2 top-0 h-[190%] w-auto max-w-none -translate-x-1/2" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-editorial text-lg leading-tight">{o.name}</span>
                        <span className="text-[0.68rem] text-[#5E534C]">
                          {typeof counts[o.key] === "number" ? `${counts[o.key]} looks` : "Explore"}
                        </span>
                      </span>
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${
                          on ? "bg-[#431A28] text-[#F6F0E8]" : "bg-[#C6A36A]/20 text-[#431A28]"
                        }`}
                        aria-hidden="true"
                      >
                        <Plus className="h-4 w-4" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => go(active - 1)}
                aria-label="Previous occasion"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#431A28]/20 bg-white/70 text-[#431A28] transition-colors hover:bg-[#431A28] hover:text-[#F6F0E8] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div className="relative h-[2px] flex-1 overflow-hidden rounded-full bg-[#431A28]/10" aria-hidden="true">
                <div
                  className="absolute inset-y-0 rounded-full bg-[#C6A36A] transition-all duration-500"
                  style={{ left: `${(active / n) * 100}%`, width: `${100 / n}%` }}
                />
              </div>
              <button
                type="button"
                onClick={() => go(active + 1)}
                aria-label="Next occasion"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#431A28]/20 bg-white/70 text-[#431A28] transition-colors hover:bg-[#431A28] hover:text-[#F6F0E8] cursor-pointer"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

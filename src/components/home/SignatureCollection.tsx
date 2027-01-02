"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, Layers } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Product } from "@/lib/types";
import { canBuy, canRent } from "@/lib/marketplace";
import { formatINR } from "@/lib/format";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { QuickAddToLookbook } from "@/components/lookbook/QuickAddToLookbook";
import { EditorialHeading } from "@/components/motion/Reveal";

/**
 * The Signature Rail: the garments themselves hang from a brass rail on walnut
 * hangers, as in the atelier. Pick one and it comes off the rail into the
 * light on the right, with its name, prices and what you can do next.
 */

/** Garment cut-outs (no model), the product they belong to, and their width ÷ height */
const RAIL: { id: string; img: string; ratio: number }[] = [
  { id: "prod-zohra-lehenga", img: "zohra", ratio: 0.573 },
  { id: "prod-raghav-sherwani", img: "raghav", ratio: 0.523 },
  { id: "prod-banarasi-saree", img: "noor", ratio: 0.343 },
  { id: "prod-aria-gown", img: "aria", ratio: 0.804 },
  { id: "prod-emerald-anarkali", img: "meher", ratio: 0.55 },
  { id: "prod-midnight-tuxedo", img: "devraj", ratio: 0.43 },
  { id: "prod-burgundy-jodhpuri", img: "veer", ratio: 0.359 },
  { id: "prod-ivory-twilight-lehenga", img: "alisha", ratio: 0.547 },
  { id: "prod-obsidian-couple-sherwani", img: "kabir", ratio: 0.578 },
  { id: "prod-heritage-bridal-colonnade", img: "maharani", ratio: 0.508 },
];

const src = (img: string) => `/images/rail/${img}.webp`;

export function SignatureCollection({ products }: { products: Product[] }) {
  const items = useMemo(
    () =>
      RAIL.map((r) => ({ ...r, product: products.find((p) => p.id === r.id) })).filter(
        (r): r is (typeof RAIL)[number] & { product: Product } => Boolean(r.product)
      ),
    [products]
  );
  const [active, setActive] = useState(0);
  const [quick, setQuick] = useState<Product | null>(null);
  const [adding, setAdding] = useState<Product | null>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  // the rail swings gently when it first comes into view
  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (items.length === 0) return null;
  const cur = items[Math.min(active, items.length - 1)];
  const p = cur.product;
  const rent = canRent(p) && p.rentalPrice3Day > 0;
  const buy = canBuy(p);

  const pick = (i: number) => {
    setActive(i);
    const el = railRef.current?.querySelector<HTMLElement>(`[data-rail-index="${i}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  return (
    <section className="relative overflow-hidden bg-[#100D0D] text-[#F6F0E8] py-24 md:py-28" data-testid="signature-rail">
      {/* boutique light over the rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[14%] h-[80%] bg-[radial-gradient(ellipse_60%_60%_at_40%_0%,rgba(198,163,106,0.14),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-12 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-3 text-[#C6A36A]">Handpicked Icons</p>
            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-none">
                Signature <span className="italic text-[#DEC292]">Collection</span>
              </h2>
            </EditorialHeading>
          </div>
          <div className="flex items-center gap-6">
            <p className="hidden text-xs text-[#BFB5A7] md:block">Fresh from the atelier rail. Pick a piece to open it.</p>
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.26em] text-[#C6A36A] transition-colors hover:text-[#F6F0E8]"
            >
              Browse All Outfits
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="relative">
        {/* the brass rail, edge to edge */}
        <div aria-hidden="true" className="ac-rail absolute inset-x-0 top-[10px] z-[1] h-[8px]" />

        <div className="relative mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_400px] xl:grid-cols-[minmax(0,1fr)_440px]">
          {/* garments on the rail */}
          <div
            ref={railRef}
            role="listbox"
            aria-label="Signature pieces on the rail. Pick one to open it."
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") {
                e.preventDefault();
                pick((active + 1) % items.length);
              }
              if (e.key === "ArrowLeft") {
                e.preventDefault();
                pick((active - 1 + items.length) % items.length);
              }
            }}
            className="no-scrollbar relative flex overflow-x-auto overflow-y-visible px-6 pb-10 pt-[2px] md:px-10 lg:pl-14 focus-visible:outline-none"
            data-lenis-prevent-wheel
          >
            {items.map((it, i) => {
              const on = i === active;
              return (
                <button
                  key={it.id}
                  type="button"
                  role="option"
                  aria-selected={on}
                  data-rail-index={i}
                  data-testid="rail-garment"
                  onClick={() => pick(i)}
                  aria-label={`${it.product.name}${on ? ", open" : ""}`}
                  className={`ac-garment group relative shrink-0 cursor-pointer focus-visible:outline-none ${seen ? "ac-garment-in" : ""}`}
                  style={
                    {
                      "--gh": "var(--rail-h)",
                      width: `calc(var(--rail-h) * ${it.ratio} * 0.84)`,
                      "--d": `${(i % 5) * 0.35}s`,
                      "--delay": `${i * 70}ms`,
                      zIndex: on ? 30 : 10 + (i % 2),
                    } as React.CSSProperties
                  }
                >
                  <span className="ac-garment-swing block" style={{ height: "var(--rail-h)" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src(it.img)}
                      alt=""
                      loading="lazy"
                      draggable={false}
                      className={`pointer-events-none absolute left-1/2 top-0 h-full max-w-none -translate-x-1/2 select-none transition-[filter,opacity] duration-500 ${
                        on ? "opacity-100 [filter:drop-shadow(0_18px_28px_rgba(0,0,0,0.6))_brightness(1.08)]" : "opacity-80 [filter:drop-shadow(0_14px_20px_rgba(0,0,0,0.55))_brightness(0.82)] group-hover:opacity-100 group-hover:[filter:drop-shadow(0_16px_24px_rgba(0,0,0,0.6))_brightness(1)]"
                      }`}
                      style={{ width: `calc(var(--rail-h) * ${it.ratio})` }}
                    />
                    {/* woven label tag */}
                    <span
                      className={`absolute left-1/2 top-[30%] -translate-x-1/2 whitespace-nowrap border border-[#C6A36A]/60 bg-[#100D0D]/85 px-2.5 py-1 text-[0.55rem] uppercase tracking-[0.22em] text-[#DEC292] backdrop-blur transition-all duration-300 ${
                        on ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
                      }`}
                    >
                      {it.product.name.split(" ")[0]}
                    </span>
                  </span>
                  {on && <span aria-hidden="true" className="absolute -bottom-5 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-[#C6A36A]" />}
                </button>
              );
            })}
          </div>

          {/* the piece taken off the rail */}
          <div className="relative px-6 md:px-10 lg:pl-0 lg:pr-14" aria-live="polite">
            <AnimatePresence mode="wait">
              <motion.div
                key={cur.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.16, 0.8, 0.24, 1] }}
                className="relative flex gap-5 border border-[#C6A36A]/30 bg-[#161212]/90 p-5 md:p-6 lg:mt-12"
                data-testid="rail-card"
              >
                <div className="relative hidden w-[38%] shrink-0 sm:block">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src(cur.img)} alt={p.name} className="mx-auto max-h-[300px] w-auto object-contain [filter:drop-shadow(0_16px_20px_rgba(0,0,0,0.5))]" />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <p className="eyebrow text-[#C6A36A]">{p.category}</p>
                  <h3 className="font-editorial text-[1.9rem] font-light leading-[1.08]">{p.name}</h3>
                  <p className="text-[0.7rem] uppercase tracking-[0.18em] text-[#BFB5A7]">{p.designer}</p>
                  <dl className="space-y-1.5 border-y border-[#F6F0E8]/10 py-3 text-sm">
                    {rent && (
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Rent</dt>
                        <dd className="font-numeral text-[#F6F0E8]">
                          {formatINR(p.rentalPrice3Day)} <span className="text-xs text-[#BFB5A7]">/ 3 days</span>
                        </dd>
                      </div>
                    )}
                    {buy && (
                      <div className="flex items-baseline justify-between gap-3">
                        <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Buy</dt>
                        <dd className="font-numeral text-[#F6F0E8]">{formatINR(p.purchasePrice ?? 0)}</dd>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between gap-3">
                      <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Sizes</dt>
                      <dd className="text-xs text-[#CFC6B8]">{p.sizes.map((s) => s.size).join(" · ")}</dd>
                    </div>
                  </dl>
                  <div className="flex flex-col gap-2 pt-1">
                    <Link
                      href={`/products/${p.slug}`}
                      className="inline-flex items-center justify-center gap-2 bg-[#C6A36A] px-5 py-3 text-[0.65rem] uppercase tracking-[0.22em] text-[#100D0D] transition-colors hover:bg-[#DEC292]"
                      data-testid="rail-view"
                    >
                      View this piece <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setAdding(p)}
                        className="inline-flex items-center justify-center gap-1.5 border border-[#C6A36A]/50 px-3 py-2.5 text-[0.6rem] uppercase tracking-[0.18em] text-[#DEC292] transition-colors hover:bg-[#C6A36A]/10 cursor-pointer"
                      >
                        <Layers className="h-3.5 w-3.5" /> Add to Lookbook
                      </button>
                      <button
                        type="button"
                        onClick={() => setQuick(p)}
                        className="inline-flex items-center justify-center gap-1.5 border border-[#F6F0E8]/20 px-3 py-2.5 text-[0.6rem] uppercase tracking-[0.18em] text-[#F6F0E8] transition-colors hover:border-[#C6A36A] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" /> Quick view
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-5 flex items-center justify-between gap-4">
              <p className="font-numeral text-xs text-[#BFB5A7]">
                {String(active + 1).padStart(2, "0")} <span className="text-[#F6F0E8]/30">/ {String(items.length).padStart(2, "0")}</span>
              </p>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => pick((active - 1 + items.length) % items.length)}
                  aria-label="Previous piece"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A36A]/40 text-[#C6A36A] transition-colors hover:bg-[#C6A36A] hover:text-[#100D0D] cursor-pointer"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => pick((active + 1) % items.length)}
                  aria-label="Next piece"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A36A]/40 text-[#C6A36A] transition-colors hover:bg-[#C6A36A] hover:text-[#100D0D] cursor-pointer"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <QuickViewModal product={quick} onClose={() => setQuick(null)} />
      {adding && <QuickAddToLookbook product={adding} onClose={() => setAdding(null)} />}
    </section>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Product } from "@/lib/types";
import { ProductCard } from "@/components/catalog/ProductCard";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { EditorialHeading } from "@/components/motion/Reveal";

/**
 * The Rail — Signature pieces hang from a polished brass rail on walnut hangers.
 * The hangers sway with the speed of the rail, and the whole rail glides in
 * from the right when the section first comes into view.
 */

function Hanger() {
  return (
    <svg
      viewBox="0 0 240 74"
      aria-hidden="true"
      className="relative z-10 mx-auto block w-[74%] overflow-visible pointer-events-none"
    >
      <defs>
        <linearGradient id="ac-hook" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4E2B4" />
          <stop offset="0.45" stopColor="#C6A36A" />
          <stop offset="1" stopColor="#8A6A36" />
        </linearGradient>
        <linearGradient id="ac-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6B4528" />
          <stop offset="0.55" stopColor="#4A2D1A" />
          <stop offset="1" stopColor="#2E1B10" />
        </linearGradient>
      </defs>
      {/* Hook, wrapped round the rail */}
      <path
        d="M120 44 V31 C120 25 131.5 23 131.5 13.5 A11.5 11.5 0 1 0 109 10"
        fill="none"
        stroke="url(#ac-hook)"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Walnut shoulders */}
      <path
        d="M120 41 C95 48 46 57 17 63 C9 65 9 71 17 71 H223 C231 71 231 65 223 63 C194 57 145 48 120 41 Z"
        fill="url(#ac-wood)"
      />
      <path
        d="M120 42.5 C96 49.5 48 58 19 64"
        fill="none"
        stroke="#C6A36A"
        strokeOpacity="0.55"
        strokeWidth="1"
      />
      <path
        d="M120 42.5 C144 49.5 192 58 221 64"
        fill="none"
        stroke="#C6A36A"
        strokeOpacity="0.3"
        strokeWidth="1"
      />
      {/* Brass collar where the hook meets the wood */}
      <rect x="115.5" y="38" width="9" height="6" rx="1.5" fill="url(#ac-hook)" />
    </svg>
  );
}

export function SignatureCollection({ products }: { products: Product[] }) {
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const swing = useRef({ angle: 0, vel: 0, last: 0, push: 0, running: false });
  const drag = useRef<{ x: number; left: number; moved: number } | null>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const calm = () =>
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Spring that turns the rail's speed into a sway of the hangers
  const kick = useCallback(() => {
    const track = trackRef.current;
    const s = swing.current;
    if (s.running || calm() || !track) return;
    s.running = true;
    s.last = track.scrollLeft;
    const step = () => {
      const v = track.scrollLeft - s.last + s.push;
      s.last = track.scrollLeft;
      s.push *= 0.9;
      const want = Math.max(-7, Math.min(7, v * 0.2));
      s.vel += (want - s.angle) * 0.07;
      s.vel *= 0.9;
      s.angle += s.vel;
      track.style.setProperty("--sway", `${s.angle.toFixed(3)}deg`);
      if (Math.abs(s.angle) + Math.abs(s.vel) + Math.abs(v) > 0.02) {
        requestAnimationFrame(step);
      } else {
        s.running = false;
        track.style.setProperty("--sway", "0deg");
      }
    };
    requestAnimationFrame(step);
  }, []);

  const updateEnds = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    setAtStart(t.scrollLeft < 8);
    setAtEnd(t.scrollLeft + t.clientWidth > t.scrollWidth - 8);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      kick();
      updateEnds();
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateEnds);
    updateEnds();

    // The rail glides in from the right the first time it is seen
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        if (calm()) return;
        Array.from(track.children).forEach((child, i) => {
          (child as HTMLElement).animate(
            [{ translate: "62vw 0" }, { translate: "0 0" }],
            { duration: 1250 + i * 70, easing: "cubic-bezier(.16,.8,.24,1)" }
          );
        });
        swing.current.push = 30;
        kick();
      },
      { threshold: 0.2 }
    );
    io.observe(track);

    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateEnds);
      io.disconnect();
    };
  }, [kick, updateEnds]);

  // Mouse drag to slide the rail (touch scrolls natively)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const d = drag.current;
      const track = trackRef.current;
      if (!d || !track) return;
      d.moved = Math.max(d.moved, Math.abs(e.clientX - d.x));
      if (d.moved > 5) {
        track.dataset.dragging = "true";
        track.scrollLeft = d.left - (e.clientX - d.x);
      }
    };
    const up = () => {
      const track = trackRef.current;
      setTimeout(() => {
        drag.current = null;
        if (track) delete track.dataset.dragging;
      });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  const nudge = (dir: 1 | -1) => {
    const t = trackRef.current;
    if (!t) return;
    const item = t.firstElementChild as HTMLElement | null;
    const step = item ? item.offsetWidth + 32 : t.clientWidth * 0.6;
    t.scrollBy({ left: dir * step, behavior: calm() ? "auto" : "smooth" });
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#100D0D] text-[#F6F0E8] py-24 md:py-32"
    >
      {/* Boutique spotlight over the rail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[18%] h-[70%] bg-[radial-gradient(ellipse_55%_60%_at_50%_0%,rgba(198,163,106,0.13),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 md:mb-14 pb-8 border-b border-[#F6F0E8]/10">
          <div>
            <p className="eyebrow text-[#C6A36A] mb-3">Handpicked Icons</p>
            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-none">
                Signature <span className="italic text-[#DEC292]">Collection</span>
              </h2>
            </EditorialHeading>
            <p className="mt-4 max-w-md text-sm font-light leading-relaxed text-[#BFB5A7]">
              Fresh from the atelier rail. Slide along to browse each piece,
              steamed, inspected and ready for your date.
            </p>
          </div>
          <div className="flex items-center gap-6">
            <Link
              href="/collections"
              className="inline-flex items-center gap-2 text-[0.68rem] uppercase tracking-[0.26em] text-[#C6A36A] hover:text-[#F6F0E8] transition-colors"
            >
              Browse All Outfits
              <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="hidden sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => nudge(-1)}
                disabled={atStart}
                aria-label="Slide the rail left"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A36A]/40 text-[#C6A36A] transition-colors hover:bg-[#C6A36A] hover:text-[#100D0D] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#C6A36A] cursor-pointer disabled:cursor-default"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => nudge(1)}
                disabled={atEnd}
                aria-label="Slide the rail right"
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C6A36A]/40 text-[#C6A36A] transition-colors hover:bg-[#C6A36A] hover:text-[#100D0D] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#C6A36A] cursor-pointer disabled:cursor-default"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* The brass rail, edge to edge */}
      <div className="relative">
        <div aria-hidden="true" className="ac-rail absolute inset-x-0 top-[9px] h-[7px]" />

        <div
          ref={trackRef}
          role="list"
          aria-label="Signature pieces on the rail"
          tabIndex={0}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse" || e.button !== 0 || !trackRef.current) return;
            drag.current = { x: e.clientX, left: trackRef.current.scrollLeft, moved: 0 };
          }}
          onClickCapture={(e) => {
            if (drag.current && drag.current.moved > 5) {
              e.preventDefault();
              e.stopPropagation();
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              nudge(1);
            }
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              nudge(-1);
            }
          }}
          className="ac-track relative flex gap-8 md:gap-10 overflow-x-auto overflow-y-hidden no-scrollbar px-6 md:px-10 lg:px-[max(3.5rem,calc((100vw-1440px)/2+3.5rem))] pb-6 snap-x snap-proximity sm:snap-none cursor-grab data-[dragging=true]:cursor-grabbing data-[dragging=true]:select-none focus-visible:outline-none"
        >
          {products.map((product, idx) => (
            <div
              key={product.id}
              role="listitem"
              className="ac-hang w-[74vw] sm:w-[300px] lg:w-[min(23vw,330px)] shrink-0 snap-center"
              style={{ "--k": (0.75 + ((idx * 37) % 10) / 16).toFixed(2) } as React.CSSProperties}
            >
              <Hanger />
              <div className="relative -mt-[7px]">
                <ProductCard
                  product={product}
                  tone="dark"
                  index={idx}
                  reveal={false}
                  onQuickView={setQuickProduct}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <QuickViewModal
        product={quickProduct}
        onClose={() => setQuickProduct(null)}
      />
    </section>
  );
}

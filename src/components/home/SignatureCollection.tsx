"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, Layers, X } from "lucide-react";
import { AnimatePresence, animate, motion } from "framer-motion";
import { Product } from "@/lib/types";
import { canBuy, canRent } from "@/lib/marketplace";
import { formatINR } from "@/lib/format";
import { QuickViewModal } from "@/components/catalog/QuickViewModal";
import { QuickAddToLookbook } from "@/components/lookbook/QuickAddToLookbook";
import { EditorialHeading } from "@/components/motion/Reveal";

/**
 * The Rack: every signature piece hangs close together on walnut hangers along
 * a brass rail, as in the atelier. Point at a piece and its neighbours slide
 * apart so it stands out; pick it and it lifts off the rail into the light,
 * large, with its name, prices and sizes, while the rack falls soft behind it.
 * Step through the rail from there, or close it and it goes back to its place.
 */

/** Garment cut-outs (no model), the product they belong to, and their width ÷ height */
const RACK: { id: string; img: string; ratio: number }[] = [
  { id: "prod-zohra-lehenga", img: "zohra", ratio: 0.573 },
  { id: "prod-raghav-sherwani", img: "raghav", ratio: 0.523 },
  { id: "prod-banarasi-saree", img: "noor", ratio: 0.343 },
  { id: "prod-midnight-tuxedo", img: "devraj", ratio: 0.43 },
  { id: "prod-aria-gown", img: "aria", ratio: 0.804 },
  { id: "prod-burgundy-jodhpuri", img: "veer", ratio: 0.359 },
  { id: "prod-emerald-anarkali", img: "meher", ratio: 0.55 },
  { id: "prod-festive-kurta-ensemble", img: "aarav", ratio: 0.45 },
  { id: "prod-ivory-twilight-lehenga", img: "alisha", ratio: 0.547 },
  { id: "prod-obsidian-couple-sherwani", img: "kabir", ratio: 0.578 },
  { id: "prod-royal-velvet-reception-dress", img: "ira", ratio: 0.405 },
  { id: "prod-heritage-bridal-colonnade", img: "maharani", ratio: 0.508 },
];

const FILTERS: { key: string; label: string }[] = [
  { key: "ALL", label: "All pieces" },
  { key: "The Bride", label: "The Bride" },
  { key: "The Groom", label: "The Groom" },
  { key: "The Wedding Guest", label: "Wedding Guest" },
  { key: "The Celebration Edit", label: "Celebration" },
];

const src = (img: string) => `/images/rail/${img}.webp`;
/** How much of each garment's width it takes on the rail; the rest tucks behind its neighbour */
const PACK = 0.5;
const EASE = [0.22, 1, 0.36, 1] as const;

type Item = (typeof RACK)[number] & { product: Product };

export function SignatureCollection({ products }: { products: Product[] }) {
  const items = useMemo(
    () =>
      RACK.map((r) => ({ ...r, product: products.find((p) => p.id === r.id) })).filter(
        (r): r is Item => Boolean(r.product)
      ),
    [products]
  );
  const [filter, setFilter] = useState("ALL");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  // while a piece is open the rack holds still behind it (nothing moves under the blur)
  const hover = hoverId;
  const setHover = (id: string | null) => {
    if (!open) setHoverId(id);
  };
  const [origin, setOrigin] = useState<DOMRect | null>(null);
  const [quick, setQuick] = useState<Product | null>(null);
  const [adding, setAdding] = useState<Product | null>(null);
  const [seen, setSeen] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const sectionRef = useRef<HTMLElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });

  const visible = useMemo(
    () => (filter === "ALL" ? items : items.filter((i) => i.product.collectionTag === filter)),
    [items, filter]
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = { ALL: items.length };
    for (const i of items) c[i.product.collectionTag] = (c[i.product.collectionTag] ?? 0) + 1;
    return c;
  }, [items]);

  // the garments slide along the rail when the rack first comes into view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // whether the rack can scroll further either way (drives the arrows)
  const measure = useCallback(() => {
    const s = scrollerRef.current;
    if (!s) return;
    setEdges({ start: s.scrollLeft < 8, end: s.scrollLeft + s.clientWidth > s.scrollWidth - 8 });
  }, []);
  useEffect(() => {
    measure();
    const s = scrollerRef.current;
    window.addEventListener("resize", measure);
    s?.addEventListener("scroll", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      s?.removeEventListener("scroll", measure);
    };
  }, [measure, visible.length]);

  const rackImg = (id: string) => scrollerRef.current?.querySelector<HTMLImageElement>(`[data-rack-img="${id}"]`) ?? null;

  const openPiece = (id: string) => {
    if (drag.current.moved) return;
    const el = rackImg(id);
    setOrigin(el ? el.getBoundingClientRect() : null);
    setOpen(id);
  };

  /** keep the rack lined up behind the open piece, so closing flies back to the right spot */
  const centreOnRack = (id: string) => {
    const s = scrollerRef.current;
    const el = s?.querySelector<HTMLElement>(`[data-rack-slot="${id}"]`);
    if (!s || !el) return;
    s.scrollLeft = el.offsetLeft - s.clientWidth / 2 + el.offsetWidth / 2;
  };

  const nudge = (dir: 1 | -1) => {
    const s = scrollerRef.current;
    s?.scrollBy({ left: dir * s.clientWidth * 0.6, behavior: "smooth" });
  };

  const openIndex = open ? visible.findIndex((v) => v.id === open) : -1;

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#100D0D] py-24 text-[#F6F0E8] md:py-28"
      data-testid="signature-rail"
    >
      {/* boutique light over the rack */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[18%] h-[75%] bg-[radial-gradient(ellipse_55%_55%_at_50%_0%,rgba(198,163,106,0.13),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow mb-3 text-[#C6A36A]">Handpicked Icons</p>
            <EditorialHeading>
              <h2 className="font-editorial text-[clamp(2.4rem,5vw,4.3rem)] font-light leading-none">
                Signature <span className="italic text-[#DEC292]">Collection</span>
              </h2>
            </EditorialHeading>
            <p className="mt-4 text-sm text-[#BFB5A7]">Every piece, on the rail. Point at one, pick it to open it.</p>
          </div>
          <Link
            href="/collections"
            className="inline-flex items-center gap-2 self-start text-[0.68rem] uppercase tracking-[0.26em] text-[#C6A36A] transition-colors hover:text-[#F6F0E8] md:self-auto"
          >
            Browse All Outfits
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* what hangs on the rail */}
        <div className="no-scrollbar -mx-6 mb-10 flex gap-2 overflow-x-auto px-6 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Show on the rail">
          {FILTERS.filter((f) => counts[f.key]).map((f) => {
            const on = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setFilter(f.key);
                  scrollerRef.current?.scrollTo({ left: 0, behavior: "smooth" });
                }}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[0.62rem] uppercase tracking-[0.2em] transition-colors duration-300 ${
                  on ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/15 text-[#CFC6B8] hover:border-[#C6A36A]/60"
                }`}
                data-testid="rack-filter"
              >
                {f.label}
                <span className={`font-numeral text-[0.6rem] ${on ? "text-[#100D0D]/70" : "text-[#C6A36A]"}`}>{counts[f.key]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ---- the rack ---- (it holds still while a piece is open) */}
      <div className={`ac-rack relative ${open ? "ac-rack-soft" : ""}`}>
        {/* brass rail with its end brackets, edge to edge */}
        <div aria-hidden="true" className="ac-rail absolute inset-x-0 top-[calc(var(--rack-h)*0.03)] z-[1] h-[7px]" />

        <div
          ref={scrollerRef}
          className="no-scrollbar relative overflow-x-auto overflow-y-hidden"
          data-lenis-prevent-wheel
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") return;
            const s = scrollerRef.current;
            drag.current = { down: true, x: e.clientX, left: s?.scrollLeft ?? 0, moved: false };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d.down) return;
            const dx = e.clientX - d.x;
            if (Math.abs(dx) > 6) d.moved = true;
            if (d.moved && scrollerRef.current) scrollerRef.current.scrollLeft = d.left - dx;
          }}
          onPointerUp={() => {
            drag.current.down = false;
            // let the click that ends a drag be ignored, then reset
            setTimeout(() => (drag.current.moved = false), 0);
          }}
          onPointerLeave={() => {
            drag.current.down = false;
            setHover(null);
          }}
        >
          <motion.ul
            layout
            className="relative mx-auto flex w-max min-w-full justify-center px-[8vw] pb-[84px] pt-0"
            aria-label="Signature pieces on the rail"
          >
            <AnimatePresence initial={false} mode="popLayout">
              {visible.map((it, i) => {
                const hovered = hover === it.id;
                const hIdx = hover ? visible.findIndex((v) => v.id === hover) : -1;
                const side = hIdx < 0 ? 0 : i < hIdx ? -1 : i > hIdx ? 1 : 0;
                const away = hIdx >= 0 ? Math.max(0, 3 - Math.abs(i - hIdx)) : 0; // nearest neighbours move most
                const push =
                  hIdx < 0
                    ? "none"
                    : side === 0
                      ? "translateY(-4px) scale(1.035)"
                      : `translateX(calc(var(--rack-h) * ${side * (0.05 + away * 0.028)})) rotate(${side * (0.6 + away * 0.35)}deg)`;
                const isOpen = open === it.id;
                return (
                  <motion.li
                    key={it.id}
                    layout="position"
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{ duration: 0.55, ease: EASE }}
                    className="relative shrink-0"
                    style={{ width: `calc(var(--rack-h) * ${it.ratio * PACK})`, zIndex: hovered ? 60 : 10 + i }}
                    data-rack-slot={it.id}
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setHover(it.id)}
                      onFocus={() => setHover(it.id)}
                      onBlur={() => setHover(null)}
                      onClick={() => openPiece(it.id)}
                      aria-label={`${it.product.name}. Open it`}
                      className={`ac-rack-item group relative block h-[var(--rack-h)] w-full cursor-pointer focus-visible:outline-none ${seen ? "ac-rack-in" : ""}`}
                      style={{ "--delay": `${i * 60}ms` } as React.CSSProperties}
                      data-testid="rail-garment"
                    >
                      <span className="ac-rack-push absolute inset-0 block" style={{ transform: push }}>
                        <span className="ac-rack-sway absolute inset-0 block" style={{ animationDelay: `${-(i % 5) * 1.3}s` }}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src(it.img)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            draggable={false}
                            data-rack-img={it.id}
                            className="pointer-events-none absolute left-1/2 top-0 h-full max-w-none -translate-x-1/2 select-none [filter:drop-shadow(0_16px_18px_rgba(0,0,0,0.55))]"
                            style={{
                              width: `calc(var(--rack-h) * ${it.ratio})`,
                              opacity: isOpen ? 0 : hIdx >= 0 && !hovered ? 0.62 : 1,
                              transition: isOpen ? "none" : "opacity 0.45s ease",
                            }}
                          />
                        </span>
                      </span>
                    </button>
                    {/* name and price under the piece you point at */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute left-1/2 top-[calc(var(--rack-h)+18px)] w-max -translate-x-1/2 text-center transition-all duration-400 ${
                        hovered ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
                      }`}
                    >
                      <p className="text-[0.6rem] uppercase tracking-[0.24em] text-[#F6F0E8]">{it.product.name}</p>
                      <p className="mt-1 font-numeral text-[0.7rem] text-[#C6A36A]">
                        {canRent(it.product) ? `${formatINR(it.product.rentalPrice3Day)} / 3 days` : formatINR(it.product.purchasePrice ?? 0)}
                      </p>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </motion.ul>
        </div>

        {/* arrows along the rail */}
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Along the rail, left"
          className={`absolute left-3 top-[calc(var(--rack-h)*0.5)] z-[70] hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C6A36A]/40 bg-[#100D0D]/70 text-[#C6A36A] backdrop-blur transition-all hover:bg-[#C6A36A] hover:text-[#100D0D] md:flex ${
            edges.start ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Along the rail, right"
          className={`absolute right-3 top-[calc(var(--rack-h)*0.5)] z-[70] hidden h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C6A36A]/40 bg-[#100D0D]/70 text-[#C6A36A] backdrop-blur transition-all hover:bg-[#C6A36A] hover:text-[#100D0D] md:flex ${
            edges.end ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <ArrowRight className="h-4 w-4" />
        </button>
        <p className="mt-1 text-center text-[0.58rem] uppercase tracking-[0.3em] text-[#BFB5A7]/70">
          <span className="md:hidden">Swipe along the rail</span>
          <span className="hidden md:inline">Drag along the rail</span> · {visible.length} pieces
        </p>
      </div>

      <AnimatePresence>
        {open && openIndex >= 0 && (
          <RackFocus
            key="focus"
            items={visible}
            index={openIndex}
            origin={origin}
            onNav={(i) => {
              const id = visible[i].id;
              setOpen(id);
              centreOnRack(id);
            }}
            backRect={(id) => rackImg(id)?.getBoundingClientRect() ?? null}
            onClosed={() => {
              setOpen(null);
              setOrigin(null);
              setHoverId(null);
            }}
            onQuick={(p) => {
              setOpen(null);
              setQuick(p);
            }}
            onAdd={(p) => {
              setOpen(null);
              setAdding(p);
            }}
          />
        )}
      </AnimatePresence>

      <QuickViewModal product={quick} onClose={() => setQuick(null)} />
      {adding && <QuickAddToLookbook product={adding} onClose={() => setAdding(null)} />}
    </section>
  );
}

/* ------------------------------------------------------------------------- */

function RackFocus({
  items,
  index,
  origin,
  onNav,
  backRect,
  onClosed,
  onQuick,
  onAdd,
}: {
  items: Item[];
  index: number;
  origin: DOMRect | null;
  onNav: (i: number) => void;
  backRect: (id: string) => DOMRect | null;
  onClosed: () => void;
  onQuick: (p: Product) => void;
  onAdd: (p: Product) => void;
}) {
  const it = items[index];
  const p = it.product;
  const [dir, setDir] = useState<1 | -1>(1);
  const [closing, setClosing] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const flyRef = useRef<HTMLDivElement>(null);
  const opening = useRef(true);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const rent = canRent(p) && p.rentalPrice3Day > 0;
  const buy = canBuy(p);

  // the piece lifts off the rail: fly it from its spot on the rack to the light
  useLayoutEffect(() => {
    const el = flyRef.current;
    const img = imgRef.current;
    if (!el || !img || !opening.current) return;
    opening.current = false;
    if (!origin || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = img.getBoundingClientRect();
    if (!t.height) return;
    const s = origin.height / t.height;
    const dx = origin.left + origin.width / 2 - (t.left + t.width / 2);
    const dy = origin.top - t.top;
    el.style.transformOrigin = "50% 0%";
    animate(el, { x: [dx, 0], y: [dy, 0], scale: [s, 1] }, { type: "spring", stiffness: 140, damping: 22, mass: 1 });
    // the hanger settles with a small swing once it arrives
    animate(img, { rotate: [0, -2.2, 1.2, -0.5, 0] }, { duration: 1.5, ease: "easeOut", delay: 0.35 });
  }, [origin]);

  const close = useCallback(() => {
    if (closing) return;
    setClosing(true);
    const el = flyRef.current;
    const img = imgRef.current;
    const back = backRect(it.id);
    if (!el || !img || !back || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onClosed();
      return;
    }
    const t = img.getBoundingClientRect();
    const s = back.height / (t.height || 1);
    const dx = back.left + back.width / 2 - (t.left + t.width / 2);
    const dy = back.top - t.top;
    el.style.transformOrigin = "50% 0%";
    animate(el, { x: dx, y: dy, scale: s }, { type: "spring", stiffness: 170, damping: 26 }).then(onClosed);
  }, [closing, backRect, it.id, onClosed]);

  const go = useCallback(
    (d: 1 | -1) => {
      if (closing) return;
      setDir(d);
      onNav((index + d + items.length) % items.length);
    },
    [closing, index, items.length, onNav]
  );

  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true });
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      html.style.overflow = prev;
    };
  }, [close, go]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex overflow-y-auto overscroll-contain"
      role="dialog"
      aria-modal="true"
      aria-label={p.name}
      data-lenis-prevent
      data-testid="rack-focus"
      initial={{ opacity: 0 }}
      animate={{ opacity: closing ? 0 : 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: closing ? 0.35 : 0.4, ease: "easeOut" }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const t0 = touch.current;
        touch.current = null;
        if (!t0) return;
        const dx = e.changedTouches[0].clientX - t0.x;
        const dy = e.changedTouches[0].clientY - t0.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
      }}
    >
      {/* the rack falls soft behind the open piece */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-[#100D0D]/[0.88]" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_45%_55%_at_40%_40%,rgba(198,163,106,0.16),transparent_70%)]"
      />

      <button
        ref={closeBtn}
        type="button"
        onClick={close}
        className="fixed right-5 top-5 z-10 inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F6F0E8]/20 bg-[#100D0D]/60 px-4 py-2 text-[0.6rem] uppercase tracking-[0.24em] text-[#F6F0E8] transition-colors hover:border-[#C6A36A] hover:text-[#C6A36A]"
        data-testid="rack-close"
      >
        Close <X className="h-3.5 w-3.5" />
      </button>

      <div className="relative z-[1] m-auto grid w-full max-w-6xl grid-cols-1 items-center gap-6 px-6 pb-12 pt-20 md:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-10 md:px-12">
        {/* the piece, large */}
        <div className="relative flex items-start justify-center [--fh:min(42vh,380px)] md:[--fh:min(62vh,600px)]">
          {/* a short length of rail for it to hang from */}
          <motion.div
            aria-hidden="true"
            className="ac-rail absolute left-[10%] right-[10%] top-[calc(var(--fh)*0.03)] h-[6px]"
            initial={{ opacity: 0, scaleX: 0.6 }}
            animate={{ opacity: closing ? 0 : 0.85, scaleX: 1 }}
            transition={{ duration: 0.5, ease: EASE }}
          />
          <div ref={flyRef} className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[calc(var(--fh)*0.96)] h-[calc(var(--fh)*0.1)] w-[calc(var(--fh)*0.55)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.55),transparent)]"
            />
          <AnimatePresence mode="popLayout" initial={false} custom={dir}>
            <motion.div
              key={it.id}
              custom={dir}
              variants={{
                enter: (d: number) => ({ x: d * 90, opacity: 0 }),
                centre: { x: 0, opacity: 1 },
                leave: (d: number) => ({ x: d * -90, opacity: 0 }),
              }}
              initial="enter"
              animate="centre"
              exit="leave"
              transition={{ duration: 0.5, ease: EASE }}
              className="relative"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={imgRef}
                src={src(it.img)}
                alt={p.name}
                draggable={false}
                className="relative block h-[var(--fh)] w-auto max-w-none origin-top select-none"
                data-testid="rack-focus-img"
              />
            </motion.div>
          </AnimatePresence>
          </div>
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous piece"
            className="absolute left-0 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C6A36A]/40 bg-[#100D0D]/60 text-[#C6A36A] transition-colors hover:bg-[#C6A36A] hover:text-[#100D0D]"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next piece"
            className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C6A36A]/40 bg-[#100D0D]/60 text-[#C6A36A] transition-colors hover:bg-[#C6A36A] hover:text-[#100D0D]"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {/* what it is and what you can do next */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={it.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: closing ? 0 : 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4, ease: EASE, delay: 0.08 }}
            className="space-y-4 text-center md:text-left"
            data-testid="rail-card"
            aria-live="polite"
          >
            <p className="font-numeral text-xs text-[#BFB5A7]">
              {String(index + 1).padStart(2, "0")} <span className="text-[#F6F0E8]/30">/ {String(items.length).padStart(2, "0")}</span>
            </p>
            <p className="eyebrow text-[#C6A36A]">{p.category}</p>
            <h3 className="font-editorial text-[clamp(1.9rem,3.4vw,2.8rem)] font-light leading-[1.05]">{p.name}</h3>
            <p className="text-[0.7rem] uppercase tracking-[0.2em] text-[#BFB5A7]">{p.designer}</p>
            <dl className="mx-auto max-w-sm space-y-2 border-y border-[#F6F0E8]/10 py-4 text-sm md:mx-0">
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
              <div className="flex items-center justify-between gap-3">
                <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-[#BFB5A7]">Sizes</dt>
                <dd className="flex flex-wrap justify-end gap-1.5">
                  {p.sizes.map((s) => (
                    <span key={s.size} className="rounded-full border border-[#F6F0E8]/15 px-2.5 py-0.5 text-[0.62rem] text-[#CFC6B8]">
                      {s.size}
                    </span>
                  ))}
                  <span className="rounded-full border border-[#C6A36A]/40 px-2.5 py-0.5 text-[0.62rem] text-[#DEC292]">Custom</span>
                </dd>
              </div>
            </dl>
            <div className="mx-auto flex max-w-sm flex-col gap-2 md:mx-0">
              <Link
                href={`/products/${p.slug}`}
                className="inline-flex items-center justify-center gap-2 bg-[#C6A36A] px-5 py-3.5 text-[0.65rem] uppercase tracking-[0.22em] text-[#100D0D] transition-colors hover:bg-[#DEC292]"
                data-testid="rail-view"
              >
                View this piece <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onAdd(p)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[#C6A36A]/50 px-3 py-2.5 text-[0.6rem] uppercase tracking-[0.18em] text-[#DEC292] transition-colors hover:bg-[#C6A36A]/10"
                >
                  <Layers className="h-3.5 w-3.5" /> Add to Lookbook
                </button>
                <button
                  type="button"
                  onClick={() => onQuick(p)}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 border border-[#F6F0E8]/20 px-3 py-2.5 text-[0.6rem] uppercase tracking-[0.18em] text-[#F6F0E8] transition-colors hover:border-[#C6A36A]"
                >
                  <Eye className="h-3.5 w-3.5" /> Quick view
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

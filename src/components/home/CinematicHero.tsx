"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";

gsap.registerPlugin(ScrollTrigger);

const FILM_FRAMES = [
  {
    src: "/images/hero-bride-colonnade.jpg",
    alt: "Indian bride wearing a deep burgundy velvet bridal lehenga inside a heritage sandstone palace colonnade",
    anim: "animate-ken-burns",
  },
  {
    src: "/images/hero-bride-twilight.jpg",
    alt: "Regal Indian bride in ivory and champagne gold couture silk lehenga on a reflective marble balcony at twilight",
    anim: "animate-ken-burns-alt",
  },
];

export function CinematicHero() {
  const heroRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);
  const overlayTextRef = useRef<HTMLDivElement>(null);
  const [activeFrame, setActiveFrame] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  const heroVideoUrl = process.env.NEXT_PUBLIC_HERO_VIDEO_URL || "";

  // Cycle bespoke campaign film frames seamlessly when video isn't supplied/available
  useEffect(() => {
    if (heroVideoUrl && !videoFailed) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = setInterval(() => {
      setActiveFrame((prev) => (prev + 1) % FILM_FRAMES.length);
    }, 7500);
    return () => clearInterval(timer);
  }, [heroVideoUrl, videoFailed]);

  // GSAP ScrollTrigger cinematic hero scale & parallax fade
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(mediaWrapRef.current, {
        scale: 1.12,
        yPercent: 10,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });

      gsap.to(overlayTextRef.current, {
        yPercent: -18,
        opacity: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "80% top",
          scrub: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#100D0D]"
    >
      {/* Full-Screen Cinematic Video or Multi-Frame Fashion Film Reel */}
      <div
        ref={mediaWrapRef}
        className="absolute inset-0 h-full w-full will-change-transform"
      >
        {heroVideoUrl && !videoFailed ? (
          <video
            autoPlay
            muted
            loop
            playsInline
            poster="/images/hero-bride-colonnade.jpg"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-center"
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>
        ) : (
          FILM_FRAMES.map((frame, idx) => (
            <img
              key={frame.src}
              src={frame.src}
              alt={frame.alt}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[2200ms] ease-in-out ${
                idx === activeFrame ? "opacity-100" : "opacity-0"
              } ${frame.anim}`}
            />
          ))
        )}

        {/* Cinematic Lighting & Mood Grading */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#100D0D]/70 via-[#100D0D]/28 to-[#100D0D]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(16,13,13,0.72)_100%)]" />
        <div className="absolute inset-0 cinematic-noise" />
        <div className="absolute inset-0 film-grain" />
      </div>

      {/* Subtle Framing Hairline Border */}
      <div className="pointer-events-none absolute inset-4 md:inset-8 border border-[#C6A36A]/20" />

      {/* Center Campaign Content */}
      <div
        ref={overlayTextRef}
        className="relative z-10 mx-auto max-w-5xl px-6 text-center pt-20 pb-24 will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          className="mb-6 flex items-center justify-center gap-4"
        >
          <span className="h-px w-8 md:w-12 bg-[#C6A36A]/70" />
          <span className="eyebrow text-[#C6A36A]">
            Couture Wedding &amp; Occasion Rental House
          </span>
          <span className="h-px w-8 md:w-12 bg-[#C6A36A]/70" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.42em" }}
          animate={{ opacity: 1, letterSpacing: "0.28em" }}
          transition={{ duration: 1.15, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial text-lg sm:text-xl md:text-2xl uppercase text-[#F6F0E8]/90 mb-3"
        >
          Amaze<span className="italic text-[#C6A36A]">Closet</span>
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.15, delay: 0.38, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial text-[clamp(2.8rem,7vw,6.2rem)] font-light leading-[1.02] tracking-[-0.01em] text-[#F6F0E8]"
        >
          Every Occasion Deserves
          <span className="block italic font-normal text-[#DEC292]">
            a Masterpiece.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.58, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-7 max-w-xl text-sm md:text-[0.98rem] font-light leading-relaxed tracking-wide text-[#F6F0E8]/85"
        >
          Discover extraordinary designer outfits for life&apos;s most unforgettable
          moments — thoughtfully curated for private celebrations and bespoke B2B
          partnerships.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <MagneticButton href="/collections" variant="gold" size="lg">
            Explore Collection
          </MagneticButton>
          <MagneticButton href="/about" variant="outline-ivory" size="lg">
            Discover Our Story
          </MagneticButton>
        </motion.div>
      </div>

      {/* Film Reel Indicators (left) */}
      {(!heroVideoUrl || videoFailed) && (
        <div className="absolute bottom-9 left-8 md:left-14 z-10 hidden sm:flex items-center gap-2.5">
          {FILM_FRAMES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveFrame(idx)}
              aria-label={`View campaign scene ${idx + 1}`}
              className="group py-2 cursor-pointer"
            >
              <span
                className={`block h-px transition-all duration-700 ${
                  idx === activeFrame
                    ? "w-10 bg-[#C6A36A]"
                    : "w-5 bg-[#F6F0E8]/35 group-hover:bg-[#F6F0E8]/70"
                }`}
              />
            </button>
          ))}
          <span className="ml-2 text-[0.58rem] uppercase tracking-[0.26em] text-[#F6F0E8]/60">
            Campaign Film 0{activeFrame + 1}
          </span>
        </div>
      )}

      {/* Scroll Indicator */}
      <a
        href="#brand-intro"
        aria-label="Scroll to brand introduction"
        className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 text-[#F6F0E8]/75 hover:text-[#C6A36A] transition-colors"
      >
        <span className="text-[0.55rem] uppercase tracking-[0.32em]">Scroll</span>
        <div className="relative h-10 w-px overflow-hidden bg-[#F6F0E8]/20">
          <div className="h-full w-full bg-[#C6A36A] animate-scroll-line" />
        </div>
        <ArrowDown className="h-3 w-3 text-[#C6A36A] -mt-1" />
      </a>

      {/* Right bottom subtle cue */}
      <div className="absolute bottom-9 right-8 md:right-14 z-10 hidden md:block text-right">
        <p className="text-[0.58rem] uppercase tracking-[0.24em] text-[#C6A36A]">
          Bridal • Groom • Occasions
        </p>
        <p className="mt-1 text-[0.68rem] font-light text-[#F6F0E8]/60">
          B2C Rentals &amp; B2B Partnerships
        </p>
      </div>
    </section>
  );
}

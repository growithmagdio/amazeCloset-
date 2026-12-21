"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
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
  const [isMobile, setIsMobile] = useState(false);

  const heroVideoDesktop = process.env.NEXT_PUBLIC_HERO_VIDEO_URL || "";
  const heroVideoMobile = process.env.NEXT_PUBLIC_HERO_VIDEO_MOBILE_URL || "";
  const heroVideoUrl = isMobile && heroVideoMobile ? heroVideoMobile : heroVideoDesktop;

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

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

  // GSAP ScrollTrigger cinematic hero scale & parallax fade (desktop-first for mobile FPS)
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    if (prefersReduced || !isDesktop || !heroRef.current) return;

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
        yPercent: -16,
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
      {/* Full-Screen Cinematic Video or Optimized Multi-Frame Fashion Film Reel */}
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
            preload="metadata"
            poster="/images/hero-bride-colonnade.jpg"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover object-center"
          >
            <source src={heroVideoUrl} type="video/mp4" />
          </video>
        ) : (
          FILM_FRAMES.map((frame, idx) => (
            <Image
              key={frame.src}
              src={frame.src}
              alt={frame.alt}
              fill
              sizes="100vw"
              quality={85}
              priority={idx === 0}
              fetchPriority={idx === 0 ? "high" : "low"}
              className={`object-cover object-center transition-opacity duration-[2200ms] ease-in-out ${
                idx === activeFrame ? "opacity-100" : "opacity-0"
              } ${frame.anim}`}
            />
          ))
        )}

        {/* Cinematic Lighting & Mood Grading */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#100D0D]/72 via-[#100D0D]/28 to-[#100D0D]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(16,13,13,0.72)_100%)]" />
        <div className="absolute inset-0 cinematic-noise" />
        <div className="absolute inset-0 film-grain" />
      </div>

      {/* Subtle Framing Hairline Border */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 top-[124px] sm:inset-x-5 sm:bottom-5 md:inset-x-8 md:bottom-8 lg:top-[150px] border border-[#C6A36A]/20" />

      {/* Center Campaign Content */}
      <div
        ref={overlayTextRef}
        className="relative z-10 mx-auto max-w-5xl px-5 sm:px-8 text-center pt-36 pb-28 sm:pb-24 lg:pt-44 will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="mb-5 sm:mb-6 flex items-center justify-center gap-3 sm:gap-4"
        >
          <span className="h-px w-6 sm:w-12 bg-[#C6A36A]/70 shrink-0" />
          <span className="text-[0.58rem] sm:text-[0.68rem] font-medium uppercase tracking-[0.22em] sm:tracking-[0.28em] text-[#C6A36A]">
            Couture Wedding &amp; Occasion Rental
          </span>
          <span className="h-px w-6 sm:w-12 bg-[#C6A36A]/70 shrink-0" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.05, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial text-[clamp(2.35rem,7.2vw,6.2rem)] font-light leading-[1.04] tracking-[-0.01em] text-[#F6F0E8]"
        >
          Every Occasion Deserves
          <span className="block italic font-normal text-[#DEC292]">
            a Masterpiece.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="mx-auto mt-5 sm:mt-7 max-w-xl text-[0.875rem] sm:text-[0.98rem] font-light leading-relaxed tracking-wide text-[#F6F0E8]/85"
        >
          Discover extraordinary designer outfits for life&apos;s most unforgettable
          moments — thoughtfully curated for private celebrations and bespoke B2B
          partnerships.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.68, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 sm:gap-4 max-w-xs sm:max-w-none mx-auto"
        >
          <MagneticButton href="/collections" variant="gold" size="lg" className="w-full sm:w-auto min-h-[48px]">
            Explore Collection
          </MagneticButton>
          <MagneticButton href="/about" variant="outline-ivory" size="lg" className="w-full sm:w-auto min-h-[48px]">
            Discover Our Story
          </MagneticButton>
        </motion.div>
      </div>

      {/* Film Reel Indicators (left) */}
      {(!heroVideoUrl || videoFailed) && (
        <div className="absolute bottom-8 left-6 md:left-14 z-10 hidden sm:flex items-center gap-2">
          {FILM_FRAMES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveFrame(idx)}
              aria-label={`View campaign scene ${idx + 1}`}
              className="group min-h-[44px] flex items-center py-2 cursor-pointer"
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
        className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 min-w-[44px] min-h-[44px] text-[#F6F0E8]/75 hover:text-[#C6A36A] transition-colors safe-pb"
      >
        <span className="text-[0.55rem] uppercase tracking-[0.32em]">Scroll</span>
        <div className="relative h-8 sm:h-10 w-px overflow-hidden bg-[#F6F0E8]/20">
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

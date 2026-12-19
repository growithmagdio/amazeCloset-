"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useApp } from "@/components/providers/AppProvider";
import { cn } from "@/lib/format";

const NAV_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Women", href: "/collections/women" },
  { label: "Men", href: "/collections/men" },
  { label: "Occasions", href: "/collections/occasions" },
  { label: "B2B Partners", href: "/b2b" },
];

const DRAWER_SECONDARY = [
  { label: "Bridal Couture", href: "/collections/bridal" },
  { label: "The Groom Edit", href: "/collections/groom" },
  { label: "My Bookings", href: "/bookings" },
  { label: "About the Atelier", href: "/about" },
  { label: "Concierge & Contact", href: "/contact" },
  { label: "Rental FAQ", href: "/faq" },
  { label: "Admin Panel", href: "/admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { cart, wishlist, openCart } = useApp();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const solidHeader = scrolled || !isHome;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-700 ease-out safe-pt",
          solidHeader
            ? "bg-[#100D0D]/95 backdrop-blur-md border-b border-[#C6A36A]/20 py-2.5 sm:py-3"
            : "bg-gradient-to-b from-[#100D0D]/80 via-[#100D0D]/35 to-transparent py-3.5 sm:py-5"
        )}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-6 md:px-10 lg:px-14">
          {/* Left: Menu trigger + Desktop primary links */}
          <div className="flex items-center gap-4 lg:gap-7">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center sm:justify-start gap-2.5 text-[#F6F0E8] hover:text-[#C6A36A] transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5 stroke-[1.4]" />
              <span className="hidden sm:inline text-[0.62rem] uppercase tracking-[0.26em]">
                Menu
              </span>
            </button>

            <nav className="hidden xl:flex items-center gap-7">
              {NAV_LINKS.slice(0, 3).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-[0.65rem] uppercase tracking-[0.24em] transition-colors relative py-1",
                    pathname === link.href
                      ? "text-[#C6A36A]"
                      : "text-[#F6F0E8]/85 hover:text-[#C6A36A]"
                  )}
                >
                  {link.label}
                  {pathname === link.href && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-px bg-[#C6A36A]" />
                  )}
                </Link>
              ))}
            </nav>
          </div>

          {/* Center: Official Brand Logo */}
          <Link href="/" className="shrink-0 flex items-center" aria-label="AmazeCloset Home">
            <Logo tone="light" size="nav" compact={scrolled} />
          </Link>

          {/* Right: Secondary links + Icons */}
          <div className="flex items-center gap-0.5 sm:gap-2 md:gap-4">
            <nav className="hidden xl:flex items-center gap-7 mr-2">
              {NAV_LINKS.slice(3).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "text-[0.65rem] uppercase tracking-[0.24em] transition-colors",
                    pathname === link.href
                      ? "text-[#C6A36A]"
                      : "text-[#F6F0E8]/85 hover:text-[#C6A36A]"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[#F6F0E8]/90 hover:text-[#C6A36A] transition-colors"
            >
              <Heart className="h-[18px] w-[18px] stroke-[1.4]" />
              {wishlist.length > 0 && (
                <span className="absolute right-1.5 top-2 flex h-4 min-w-4 items-center justify-center bg-[#C6A36A] px-1 text-[0.55rem] font-semibold text-[#100D0D]">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <Link
              href="/account"
              aria-label="Account"
              className="hidden sm:inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[#F6F0E8]/90 hover:text-[#C6A36A] transition-colors"
            >
              <User className="h-[18px] w-[18px] stroke-[1.4]" />
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label="Open rental bag"
              className="relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[#F6F0E8]/90 hover:text-[#C6A36A] transition-colors cursor-pointer"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.4]" />
              {cart.length > 0 && (
                <span className="absolute right-1.5 top-2 flex h-4 min-w-4 items-center justify-center bg-[#C6A36A] px-1 text-[0.55rem] font-semibold text-[#100D0D]">
                  {cart.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Luxury Editorial Menu Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[90] flex bg-[#100D0D] text-[#F6F0E8]"
          >
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-full w-full flex-col lg:flex-row overflow-y-auto"
            >
              {/* Left editorial navigation column */}
              <div className="flex flex-1 flex-col justify-between px-8 py-8 md:px-14 lg:px-20 border-r border-[#C6A36A]/15">
                <div className="flex items-center justify-between">
                  <Logo tone="light" size="footer" showTagline />
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    aria-label="Close menu"
                    className="flex items-center gap-2 border border-[#C6A36A]/35 px-4 py-2 text-[0.65rem] uppercase tracking-[0.24em] text-[#F6F0E8] hover:border-[#C6A36A] hover:text-[#C6A36A] transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                    Close
                  </button>
                </div>

                <div className="my-12 grid gap-10 md:grid-cols-2 md:items-end">
                  <div className="space-y-4">
                    <p className="eyebrow text-[#C6A36A]">Curated Wardrobe</p>
                    <ul className="space-y-3">
                      {NAV_LINKS.map((item, idx) => (
                        <motion.li
                          key={item.href}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.12 + idx * 0.06, duration: 0.6 }}
                        >
                          <Link
                            href={item.href}
                            className="font-editorial text-4xl md:text-5xl font-light tracking-tight text-[#F6F0E8] hover:text-[#C6A36A] hover:italic transition-all"
                          >
                            {item.label}
                          </Link>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-4 border-t border-[#F6F0E8]/10 pt-8 md:border-t-0 md:pt-0">
                    <p className="eyebrow text-[#BFB5A7]">Atelier & Services</p>
                    <ul className="space-y-2.5">
                      {DRAWER_SECONDARY.map((item) => (
                        <li key={item.href}>
                          <Link
                            href={item.href}
                            className="text-sm font-light tracking-wide text-[#F6F0E8]/80 hover:text-[#C6A36A] transition-colors"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#C6A36A]/20 pt-6 text-[0.7rem] text-[#BFB5A7]">
                  <span>B2C Private Rentals &amp; B2B Event Partnerships</span>
                  <div className="flex gap-5 uppercase tracking-[0.2em]">
                    <Link href="/policies/rental" className="hover:text-[#C6A36A]">
                      Rental Policy
                    </Link>
                    <Link href="/booking" className="text-[#C6A36A] hover:underline">
                      Book a Look
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right campaign imagery preview */}
              <div className="relative hidden w-[36%] xl:w-[40%] lg:block overflow-hidden bg-[#1A1315]">
                <img
                  src="/images/bridal-burgundy-lehenga.jpg"
                  alt="AmazeCloset Couture Bridal Lehenga"
                  className="h-full w-full object-cover object-top opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#100D0D] via-transparent to-[#100D0D]/40" />
                <div className="absolute bottom-12 left-10 right-10">
                  <p className="eyebrow text-[#C6A36A]">Campaign Archive</p>
                  <p className="font-editorial mt-2 text-2xl italic text-[#F6F0E8]">
                    &ldquo;Some moments are too beautiful to wear just once.&rdquo;
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

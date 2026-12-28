"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { useApp } from "@/components/providers/AppProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn } from "@/lib/format";
import { MEN_CATEGORIES, OCCASIONS, WOMEN_CATEGORIES } from "@/lib/constants";
import { CategoryNode } from "@/lib/types";

type MenuColumn = { title: string; links: { label: string; href: string }[] };
type MenuFeature = { image: string; title: string; note: string; href: string };
type MenuItem = {
  label: string;
  href: string;
  columns?: MenuColumn[];
  features?: MenuFeature[];
};

const q = (params: Record<string, string>) =>
  `/collections?${new URLSearchParams(params).toString()}`;

/** Category menu shown along the top of every page */
const CATEGORY_MENU: MenuItem[] = [
  { label: "New In", href: q({ sort: "newest" }) },
  {
    label: "Bridal",
    href: "/collections/bridal",
    columns: [
      {
        title: "The Bride",
        links: [
          { label: "Bridal Lehengas", href: q({ category: "Bridal Lehengas" }) },
          { label: "Wedding Gowns", href: q({ category: "Wedding Gowns" }) },
          { label: "Designer Sarees", href: q({ category: "Designer Sarees" }) },
          { label: "Reception Dresses", href: q({ category: "Reception Dresses" }) },
          { label: "View all bridal", href: "/collections/bridal" },
        ],
      },
    ],
    features: [
      {
        image: "/images/bridal-burgundy-lehenga.jpg",
        title: "Bridal Couture Archive",
        note: "Zardozi lehengas for the vows",
        href: "/collections/bridal",
      },
      {
        image: "/images/hero-bride-twilight.jpg",
        title: "Reserve a fitting",
        note: "Private trials at the atelier",
        href: "/booking",
      },
    ],
  },
  {
    label: "Groom",
    href: "/collections/groom",
    columns: [
      {
        title: "The Groom",
        links: [
          { label: "Designer Sherwanis", href: q({ category: "Designer Sherwanis" }) },
          { label: "Jodhpuri Sets", href: q({ category: "Jodhpuri Sets" }) },
          { label: "Tuxedos", href: q({ category: "Tuxedos" }) },
          { label: "Wedding Suits", href: q({ category: "Wedding Suits" }) },
          { label: "View all groom", href: "/collections/groom" },
        ],
      },
    ],
    features: [
      {
        image: "/images/groom-ivory-sherwani.jpg",
        title: "The Groom Edit",
        note: "Raw silk sherwanis and bandhgalas",
        href: "/collections/groom",
      },
      {
        image: "/images/tuxedo-midnight-bandhgala.jpg",
        title: "Midnight velvet",
        note: "For the reception and the last dance",
        href: q({ category: "Tuxedos" }),
      },
    ],
  },
  {
    label: "Womenswear",
    href: "/collections/women",
    columns: [
      {
        title: "Shop by category",
        links: [
          ...WOMEN_CATEGORIES.map((c) => ({ label: c, href: q({ gender: "women", category: c }) })),
          { label: "View all womenswear", href: "/collections/women" },
        ],
      },
    ],
    features: [
      {
        image: "/images/saree-banarasi-gold.jpg",
        title: "Banarasi silk",
        note: "Handwoven sarees for wedding guests",
        href: q({ category: "Designer Sarees" }),
      },
      {
        image: "/images/anarkali-emerald-velvet.jpg",
        title: "The Celebration Edit",
        note: "Anarkalis for mehendi and sangeet",
        href: q({ collection: "The Celebration Edit" }),
      },
    ],
  },
  {
    label: "Menswear",
    href: "/collections/men",
    columns: [
      {
        title: "Shop by category",
        links: [
          ...MEN_CATEGORIES.map((c) => ({ label: c, href: q({ gender: "men", category: c }) })),
          { label: "View all menswear", href: "/collections/men" },
        ],
      },
    ],
    features: [
      {
        image: "/images/jodhpuri-burgundy-royal.jpg",
        title: "Royal Jodhpuris",
        note: "Tailored for engagements",
        href: q({ category: "Jodhpuri Sets" }),
      },
      {
        image: "/images/tuxedo-midnight-bandhgala.jpg",
        title: "Black tie",
        note: "Tuxedos and velvet bandhgalas",
        href: q({ category: "Tuxedos" }),
      },
    ],
  },
  {
    label: "Occasions",
    href: "/collections/occasions",
    columns: [
      {
        title: "Ceremonies",
        links: OCCASIONS.slice(0, 6).map((o) => ({ label: o, href: q({ occasion: o }) })),
      },
      {
        title: "Celebrations",
        links: [
          ...OCCASIONS.slice(6).map((o) => ({ label: o, href: q({ occasion: o }) })),
          { label: "All occasions", href: "/collections/occasions" },
        ],
      },
    ],
    features: [
      {
        image: "/images/gown-champagne-reception.jpg",
        title: "Reception",
        note: "Couture gowns and evening drama",
        href: q({ occasion: "Reception" }),
      },
    ],
  },
  { label: "B2B Partners", href: "/b2b" },
  { label: "Our Story", href: "/about" },
];

/** The marketplace "Shop" panel, built from the managed category tree */
function buildShopItem(categories: CategoryNode[]): MenuItem {
  const linksFor = (slug: string, viewAll: string) => {
    const c = categories.find((x) => x.slug === slug);
    if (!c) return [];
    return [
      ...c.subcategories.map((s) => ({ label: s.name, href: `/shop/${c.slug}/${s.slug}` })),
      { label: viewAll, href: `/shop/${c.slug}` },
    ];
  };
  return {
    label: "Shop",
    href: "/shop",
    columns: [
      {
        title: "The Marketplace",
        links: [
          { label: "Shop All", href: "/shop" },
          { label: "Latest Collections", href: "/shop?sort=newest" },
          { label: "Trending Products", href: "/shop?sort=popular" },
          { label: "Designer Collections", href: "/designers" },
          { label: "Pieces to Rent", href: "/shop?mode=rent" },
          { label: "Pieces to Buy", href: "/shop?mode=buy" },
          { label: "Lookbook Builder", href: "/lookbook" },
        ],
      },
      { title: "Jewellery", links: linksFor("jewellery", "View all jewellery") },
      { title: "Accessories", links: linksFor("accessories", "View all accessories") },
    ].filter((col) => col.links.length > 0),
    features: [
      {
        image: "/images/jewellery-temple-bridal-set.jpg",
        title: "The Jewellery Edit",
        note: "Kundan and temple jewellery to rent or keep",
        href: "/shop/jewellery",
      },
    ],
  };
}

const DRAWER_SECONDARY = [
  { label: "Designer Collections", href: "/designers" },
  { label: "Bridal Couture", href: "/collections/bridal" },
  { label: "The Groom Edit", href: "/collections/groom" },
  { label: "My Account", href: "/account" },
  { label: "My Lookbooks", href: "/lookbook" },
  { label: "My Bookings", href: "/bookings" },
  { label: "About the Atelier", href: "/about" },
  { label: "Concierge & Contact", href: "/contact" },
  { label: "Rental FAQ", href: "/faq" },
  { label: "Admin Panel", href: "/admin" },
];

/** Links used by the fullscreen drawer */
const NAV_LINKS = [
  { label: "Collections", href: "/collections" },
  { label: "Shop All", href: "/shop" },
  { label: "Women", href: "/collections/women" },
  { label: "Men", href: "/collections/men" },
  { label: "Occasions", href: "/collections/occasions" },
  { label: "B2B Partners", href: "/b2b" },
];

const iconBtn =
  "relative inline-flex min-h-[44px] min-w-[44px] items-center justify-center text-[#F6F0E8]/90 hover:text-[#C6A36A] transition-colors cursor-pointer";

export function Navbar({ categories = [] }: { categories?: CategoryNode[] }) {
  const menu = useMemo(
    () => [CATEGORY_MENU[0], buildShopItem(categories), ...CATEGORY_MENU.slice(1)],
    [categories]
  );
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openPanel, setOpenPanel] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [term, setTerm] = useState("");
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const { cart, wishlist, openCart } = useApp();
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus when the page changes
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
    setOpenPanel(null);
    setSearchOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenPanel(null);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Keep the active category in view on the mobile strip
  useEffect(() => {
    const active = stripRef.current?.querySelector<HTMLElement>("[data-active='true']");
    active?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  const openSoon = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenPanel(label);
  };
  const closeSoon = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenPanel(null), 140);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const value = term.trim();
    router.push(value ? q({ q: value }) : "/collections");
    setSearchOpen(false);
  };

  const isActive = (href: string) => {
    const path = href.split("?")[0];
    return path !== "/collections" && (pathname === path || pathname.startsWith(`${path}/`));
  };

  const panel = menu.find((m) => m.label === openPanel && m.columns);
  const solidHeader = scrolled || !isHome || !!panel || searchOpen;

  return (
    <>
      <header
        onMouseLeave={closeSoon}
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-700 ease-out safe-pt",
          solidHeader
            ? "bg-[#100D0D]/95 backdrop-blur-md border-b border-[#C6A36A]/20"
            : "bg-gradient-to-b from-[#100D0D]/85 via-[#100D0D]/45 to-transparent border-b border-transparent"
        )}
      >
        {/* Row 1: menu and search · logo · account, wishlist, bag */}
        <div
          className={cn(
            "mx-auto grid max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center gap-2 px-3 sm:px-6 md:px-10 lg:px-14 transition-[padding] duration-500",
            scrolled ? "py-1 lg:py-1.5" : "py-1.5 lg:py-3"
          )}
        >
          <div className="flex items-center gap-2 lg:gap-6">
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

            <form
              onSubmit={submitSearch}
              role="search"
              className="hidden lg:flex items-center gap-2.5 border-b border-[#F6F0E8]/25 focus-within:border-[#C6A36A] transition-colors w-[min(17rem,22vw)]"
            >
              <Search className="h-4 w-4 shrink-0 stroke-[1.5] text-[#F6F0E8]/70" aria-hidden="true" />
              <label htmlFor="nav-search" className="sr-only">
                Search the collection
              </label>
              <input
                id="nav-search"
                type="search"
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Search lehengas, sherwanis, gowns"
                className="min-h-[40px] w-full bg-transparent text-[0.8rem] font-light text-[#F6F0E8] placeholder:text-[#F6F0E8]/50 focus:outline-none"
              />
            </form>
          </div>

          <Link href="/" className="flex shrink-0 items-center justify-center" aria-label="AmazeCloset Home">
            <Logo tone="light" size="nav" compact={scrolled} />
          </Link>

          <div className="flex items-center justify-end gap-0.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={searchOpen ? "Close search" : "Search"}
              aria-expanded={searchOpen}
              className={cn(iconBtn, "lg:hidden")}
            >
              {searchOpen ? <X className="h-[18px] w-[18px] stroke-[1.4]" /> : <Search className="h-[18px] w-[18px] stroke-[1.4]" />}
            </button>

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? `My account (${user.name})` : "Sign in"}
              title={user ? `Signed in as ${user.name}` : "Sign in"}
              className={cn(iconBtn, "hidden sm:inline-flex")}
            >
              <User className="h-[18px] w-[18px] stroke-[1.4]" />
              {user && <span aria-hidden="true" className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#C6A36A]" />}
            </Link>

            <Link href="/wishlist" aria-label="Wishlist" className={iconBtn}>
              <Heart className="h-[18px] w-[18px] stroke-[1.4]" />
              {wishlist.length > 0 && (
                <span className="font-numeral absolute right-1.5 top-2 flex h-4 min-w-4 items-center justify-center bg-[#C6A36A] px-1 text-[0.55rem] font-semibold text-[#100D0D]">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button type="button" onClick={openCart} aria-label="Open rental bag" className={iconBtn}>
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.4]" />
              {cart.length > 0 && (
                <span className="font-numeral absolute right-1.5 top-2 flex h-4 min-w-4 items-center justify-center bg-[#C6A36A] px-1 text-[0.55rem] font-semibold text-[#100D0D]">
                  {cart.length}
                </span>
              )}
            </button>

            <Link
              href="/booking"
              className="ml-3 hidden xl:inline-flex min-h-[40px] items-center border border-[#C6A36A]/60 px-4 text-[0.62rem] font-medium uppercase tracking-[0.22em] text-[#DEC292] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors"
            >
              Book a Fitting
            </Link>
          </div>
        </div>

        {/* Mobile search row */}
        <AnimatePresence>
          {searchOpen && (
            <motion.form
              onSubmit={submitSearch}
              role="search"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden lg:hidden"
            >
              <div className="mx-3 sm:mx-6 md:mx-10 mb-2 flex items-center gap-2.5 border-b border-[#C6A36A]/60">
                <Search className="h-4 w-4 shrink-0 text-[#C6A36A]" aria-hidden="true" />
                <label htmlFor="nav-search-m" className="sr-only">
                  Search the collection
                </label>
                <input
                  id="nav-search-m"
                  type="search"
                  autoFocus
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  placeholder="Search lehengas, sherwanis, gowns"
                  className="min-h-[44px] w-full bg-transparent text-base font-light text-[#F6F0E8] placeholder:text-[#F6F0E8]/50 focus:outline-none"
                />
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Row 2: category menu */}
        <nav aria-label="Categories" className="border-t border-[#F6F0E8]/10">
          {/* Desktop: centred, with dropdown panels */}
          <ul className="mx-auto hidden max-w-[1440px] items-center justify-center gap-x-4 px-6 lg:flex xl:gap-x-[clamp(1.25rem,2.6vw,2.75rem)] xl:px-14">
            {menu.map((item) => {
              const active = isActive(item.href);
              const hasPanel = !!item.columns;
              const expanded = openPanel === item.label && hasPanel;
              return (
                <li
                  key={item.label}
                  onMouseEnter={() => (hasPanel ? openSoon(item.label) : closeSoon())}
                  className="relative"
                >
                  <Link
                    href={item.href}
                    onFocus={() => (hasPanel ? openSoon(item.label) : setOpenPanel(null))}
                    aria-expanded={hasPanel ? expanded : undefined}
                    aria-haspopup={hasPanel ? "true" : undefined}
                    className={cn(
                      "group relative flex min-h-[44px] items-center gap-1 whitespace-nowrap text-[0.72rem] font-medium uppercase tracking-[0.14em] transition-colors xl:tracking-[0.2em]",
                      active || expanded ? "text-[#DEC292]" : "text-[#F6F0E8]/90 hover:text-[#DEC292]"
                    )}
                  >
                    {item.label}
                    {hasPanel && (
                      <ChevronDown
                        aria-hidden="true"
                        className={cn("h-3 w-3 stroke-[1.6] opacity-70 transition-transform duration-300", expanded && "rotate-180")}
                      />
                    )}
                    <span
                      className={cn(
                        "absolute inset-x-0 bottom-[9px] h-px origin-left bg-[#C6A36A] transition-transform duration-500",
                        active || expanded ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      )}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Mobile and tablet: a strip that slides sideways */}
          <div
            ref={stripRef}
            className="no-scrollbar flex gap-6 overflow-x-auto px-4 sm:px-6 md:px-10 lg:hidden [mask-image:linear-gradient(90deg,transparent,#000_16px,#000_calc(100%-28px),transparent)]"
          >
            {menu.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  data-active={active}
                  className={cn(
                    "relative flex min-h-[42px] shrink-0 items-center text-[0.66rem] font-medium uppercase tracking-[0.18em] transition-colors",
                    active ? "text-[#DEC292]" : "text-[#F6F0E8]/85"
                  )}
                >
                  {item.label}
                  {active && <span className="absolute inset-x-0 bottom-2 h-px bg-[#C6A36A]" />}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Dropdown panel */}
        <AnimatePresence>
          {panel && (
            <motion.div
              key={panel.label}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              onMouseEnter={() => openSoon(panel.label)}
              onMouseLeave={closeSoon}
              className="absolute inset-x-0 top-full hidden lg:block border-t border-[#C6A36A]/40 bg-[#F6F0E8] text-[#100D0D] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)]"
            >
              <div className="mx-auto grid max-w-[1440px] grid-cols-12 gap-10 px-14 py-10">
                <div
                  className={cn(
                    "grid gap-10",
                    panel.columns!.length > 2
                      ? "col-span-8 grid-cols-3"
                      : panel.columns!.length > 1
                      ? "col-span-5 grid-cols-2"
                      : "col-span-4"
                  )}
                >
                  {panel.columns!.map((col) => (
                    <div key={col.title}>
                      <p className="eyebrow text-[#431A28]">{col.title}</p>
                      <ul className="mt-5 space-y-1">
                        {col.links.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              onClick={() => setOpenPanel(null)}
                              className={cn(
                                "group inline-flex min-h-[34px] items-center gap-2 text-[0.95rem] transition-colors hover:text-[#431A28]",
                                link.label.startsWith("View all") || link.label === "All occasions"
                                  ? "mt-2 text-[0.68rem] font-medium uppercase tracking-[0.2em] text-[#431A28] underline underline-offset-[6px] decoration-[#C6A36A]"
                                  : "font-light text-[#2A2321]"
                              )}
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div
                  className={cn(
                    "grid gap-6",
                    panel.columns!.length > 2
                      ? "col-span-4 grid-cols-1"
                      : panel.columns!.length > 1
                      ? "col-span-7 grid-cols-2"
                      : "col-span-8 grid-cols-2"
                  )}
                >
                  {panel.features!.map((f, i) => (
                    <Link
                      key={f.title}
                      href={f.href}
                      onClick={() => setOpenPanel(null)}
                      className={cn(
                        "group relative block overflow-hidden bg-[#D9CBBB] editorial-image-zoom",
                        panel.columns!.length > 2
                          ? "aspect-[4/3]"
                          : panel.features!.length === 1
                          ? "col-span-2 aspect-[16/7]"
                          : "aspect-[5/4]",
                        i === 1 && "hidden xl:block"
                      )}
                    >
                      <Image src={f.image} alt="" fill sizes="(min-width: 1280px) 30vw, 40vw" className="object-cover object-[50%_22%]" />
                      <span className="absolute inset-0 bg-gradient-to-t from-[#100D0D]/80 via-[#100D0D]/10 to-transparent" />
                      <span className="absolute inset-x-5 bottom-5 text-[#F6F0E8]">
                        <span className="font-editorial block text-2xl leading-tight">{f.title}</span>
                        <span className="mt-1 block text-xs font-light text-[#F6F0E8]/80">{f.note}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Inner pages start below the taller header */}
      {!isHome && <div aria-hidden="true" className="h-[43px] lg:h-[45px]" />}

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

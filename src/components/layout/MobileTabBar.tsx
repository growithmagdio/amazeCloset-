"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Home, Layers, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";

/**
 * Phone bottom bar for the shopping pages. It is kept off the approved
 * homepage and collections, and off pages that already have their own
 * bottom action bar (product pages, the lookbook builder, checkout).
 */
const SHOW_ON = [/^\/shop(\/|$)/, /^\/designers(\/|$)/, /^\/lookbook\/?$/, /^\/lookbook\/(wardrobe|requests)\/?$/, /^\/wishlist\/?$/, /^\/cart\/?$/, /^\/account(\/|$)/];

export function MobileTabBar() {
  const pathname = usePathname() ?? "/";
  const { cart } = useApp();
  if (!SHOW_ON.some((r) => r.test(pathname))) return null;
  const tabs = [
    { href: "/", label: "Home", icon: Home, on: false },
    { href: "/shop", label: "Discover", icon: Compass, on: pathname.startsWith("/shop") || pathname.startsWith("/designers") },
    { href: "/lookbook", label: "Lookbook", icon: Layers, on: pathname.startsWith("/lookbook") },
    { href: "/cart", label: "Bag", icon: ShoppingBag, on: pathname.startsWith("/cart"), badge: cart.length },
    { href: "/account", label: "Account", icon: User, on: pathname.startsWith("/account") || pathname.startsWith("/wishlist") },
  ];
  return (
    <>
      <div className="h-16 lg:hidden" aria-hidden />
      <nav aria-label="Quick links" className="fixed inset-x-0 bottom-0 z-[80] border-t border-[#C6A36A]/20 bg-[#100D0D]/95 backdrop-blur-md safe-pb lg:hidden" data-testid="mobile-tab-bar">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {tabs.map((t) => (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={t.on ? "page" : undefined}
                className={cn("relative flex flex-col items-center gap-1 py-2.5 text-[0.55rem] uppercase tracking-[0.16em]", t.on ? "text-[#C6A36A]" : "text-[#BFB5A7]")}
              >
                <t.icon className="h-[18px] w-[18px]" aria-hidden />
                {t.label}
                {!!t.badge && (
                  <span className="absolute right-[calc(50%-18px)] top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C6A36A] px-1 font-numeral text-[0.55rem] text-[#100D0D]">{t.badge}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

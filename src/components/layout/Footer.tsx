import React from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="relative bg-[#100D0D] text-[#F6F0E8] border-t border-[#C6A36A]/25">
      <div className="mx-auto max-w-[1440px] px-6 md:px-10 lg:px-14 pt-20 pb-12">
        <div className="grid gap-14 md:grid-cols-2 lg:grid-cols-12 pb-16 border-b border-[#F6F0E8]/10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-6">
            <Logo tone="light" size="footer" showTagline />
            <p className="max-w-sm text-sm leading-relaxed text-[#BFB5A7] font-light">
              A contemporary luxury wedding and occasion wear rental house.
              Curating heirloom Indian bridal couture, royal menswear, and
              editorial ensembles for unforgettable moments and B2B partners.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center border border-[#C6A36A]/30 text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <Link
                href="/contact"
                aria-label="Email Concierge"
                className="flex h-10 w-10 items-center justify-center border border-[#C6A36A]/30 text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] transition-colors"
              >
                <Mail className="h-4 w-4" />
              </Link>
              <Link
                href="/b2b"
                className="text-[0.62rem] uppercase tracking-[0.26em] text-[#C6A36A] hover:text-[#F6F0E8] transition-colors ml-2"
              >
                Partner Portal →
              </Link>
            </div>
          </div>

          {/* Collections */}
          <div className="lg:col-span-2 space-y-5">
            <h3 className="eyebrow text-[#C6A36A]">Collections</h3>
            <ul className="space-y-3 text-sm font-light text-[#BFB5A7]">
              <li><Link href="/collections/women" className="hover:text-[#F6F0E8] transition-colors">Women Edit</Link></li>
              <li><Link href="/collections/men" className="hover:text-[#F6F0E8] transition-colors">Men Edit</Link></li>
              <li><Link href="/collections/bridal" className="hover:text-[#F6F0E8] transition-colors">The Bride</Link></li>
              <li><Link href="/collections/groom" className="hover:text-[#F6F0E8] transition-colors">The Groom</Link></li>
              <li><Link href="/collections/occasions" className="hover:text-[#F6F0E8] transition-colors">By Occasion</Link></li>
              <li><Link href="/collections" className="hover:text-[#F6F0E8] transition-colors">Full Archive</Link></li>
            </ul>
          </div>

          {/* Experience */}
          <div className="lg:col-span-3 space-y-5">
            <h3 className="eyebrow text-[#C6A36A]">Client Services</h3>
            <ul className="space-y-3 text-sm font-light text-[#BFB5A7]">
              <li><Link href="/booking" className="hover:text-[#F6F0E8] transition-colors">Reserve a Look</Link></li>
              <li><Link href="/bookings" className="hover:text-[#F6F0E8] transition-colors">My Bookings</Link></li>
              <li><Link href="/b2b" className="hover:text-[#F6F0E8] transition-colors">B2B Bulk &amp; Partnerships</Link></li>
              <li><Link href="/about" className="hover:text-[#F6F0E8] transition-colors">Our Brand Story</Link></li>
              <li><Link href="/faq" className="hover:text-[#F6F0E8] transition-colors">Rental FAQ</Link></li>
              <li><Link href="/admin" className="hover:text-[#F6F0E8] transition-colors">Atelier Admin Console</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-5">
            <h3 className="eyebrow text-[#C6A36A]">Private Concierge</h3>
            <ul className="space-y-4 text-sm font-light text-[#BFB5A7]">
              <li className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C6A36A] shrink-0 mt-0.5" />
                <span>Flagship Atelier — Configure studio address in deployment settings</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-[#C6A36A] shrink-0" />
                <span>+91 00000 00000 (Placeholder)</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-[#C6A36A] shrink-0" />
                <span>concierge@amazecloset.in</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pt-8 text-xs text-[#BFB5A7]/75 font-light">
          <p>© {new Date().getFullYear()} AmazeCloset. Crafted for extraordinary celebrations.</p>
          <div className="flex flex-wrap gap-6 uppercase tracking-[0.2em] text-[0.62rem]">
            <Link href="/policies/rental" className="hover:text-[#C6A36A] transition-colors">
              Rental Policy
            </Link>
            <Link href="/policies/privacy" className="hover:text-[#C6A36A] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/policies/terms" className="hover:text-[#C6A36A] transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/providers/AppProvider";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Navbar } from "@/components/layout/Navbar";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { readDb } from "@/lib/db/store";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#100D0D",
};

export const metadata: Metadata = {
  title: {
    default: "AmazeCloset — Luxury Wedding & Occasion Wear Rentals",
    template: "%s | AmazeCloset",
  },
  description:
    "Discover extraordinary designer bridal lehengas, heirloom sarees, royal sherwanis, and couture occasion wear available for curated B2C and B2B rental across India.",
  keywords: [
    "luxury wedding outfit rental",
    "designer lehenga rental",
    "sherwani rental India",
    "bridal wear rental",
    "B2B wedding wardrobe partner",
    "AmazeCloset",
  ],
};

const EARLY_INTRO = `try{var d=document.documentElement;if(location.pathname==="/"&&!sessionStorage.getItem("ac_intro_seen")){d.dataset.intro="play";[["/images/intro/deer-sheet.avif","image/avif"],["/images/intro/wordmark.webp","image/webp"]].forEach(function(a){var l=document.createElement("link");l.rel="preload";l.as="image";l.href=a[0];l.type=a[1];l.fetchPriority="high";document.head.appendChild(l)});setTimeout(function(){if(d.dataset.intro==="play"&&!document.querySelector(".ac-intro canvas"))d.dataset.intro="done"},12000)}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The header's Shop panel is built from the managed category tree
  const categories = [...readDb().categories].sort((a, b) => a.order - b.order);
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#100D0D] text-[#F6F0E8] font-sans selection:bg-[#C6A36A] selection:text-[#100D0D]">
        {/* Cover the home page from the first paint when its opening film will play */}
        <script dangerouslySetInnerHTML={{ __html: EARLY_INTRO }} suppressHydrationWarning />
        <AppProvider>
          <SmoothScroll>
            <Navbar categories={categories} />
            <CartDrawer />
            <main className="relative min-h-screen">{children}</main>
            <Footer />
            <MobileTabBar />
          </SmoothScroll>
        </AppProvider>
      </body>
    </html>
  );
}

"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarHeart,
  ChevronRight,
  Heart,
  Layers,
  LayoutGrid,
  LogOut,
  MapPin,
  Package,
  Pencil,
  Plus,
  Ruler,
  Settings,
  Shirt,
  Trash2,
  User,
} from "lucide-react";
import { Booking, CustomerOrder, Product } from "@/lib/types";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { CITIES } from "@/lib/constants";
import { listOrders } from "@/lib/demo-store";
import { useApp } from "@/components/providers/AppProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { exploreHref } from "@/app/register/RegisterClient";
import { ProductCard } from "@/components/catalog/ProductCard";
import { AddressForm, emptyAddress, formatAddress } from "@/components/account/AddressForm";
import { RentalLineCard, StatusBadge } from "@/components/account/OrderView";
import { Field, inputCls, panelCls, primaryBtn, secondaryBtn } from "@/components/account/ui";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "rentals", label: "My Rentals", icon: CalendarHeart },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "lookbooks", label: "Lookbooks", icon: Layers },
  { id: "addresses", label: "Addresses", icon: MapPin },
  { id: "profile", label: "Profile", icon: User },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function AccountDashboard() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, ready, logout } = useAuth();
  const { wishlist } = useApp();
  const tabParam = params.get("tab") as TabId | null;
  const tab: TabId = TABS.some((t) => t.id === tabParam) ? (tabParam as TabId) : "overview";

  const [products, setProducts] = useState<Product[]>([]);
  const [deskBookings, setDeskBookings] = useState<Booking[]>([]);

  // Guests are sent to sign in, then brought back here
  useEffect(() => {
    if (ready && !user) router.replace(`/login?next=${encodeURIComponent(`/account${tab !== "overview" ? `?tab=${tab}` : ""}`)}`);
  }, [ready, user, router, tab]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => setProducts(d.products ?? []))
      .catch(() => undefined);
  }, []);

  // Reservations made through the existing booking desk, matched by email
  useEffect(() => {
    if (!user) return;
    fetch(`/api/bookings?email=${encodeURIComponent(user.email)}`)
      .then((r) => r.json())
      .then((d) => setDeskBookings(d.bookings ?? []))
      .catch(() => undefined);
  }, [user]);

  const orders = useMemo<CustomerOrder[]>(() => (user ? listOrders(user.id) : []), [user]);

  if (!ready || !user) {
    return (
      <Frame>
        <div className={cn(panelCls, "h-72 animate-pulse")} />
      </Frame>
    );
  }

  const rentalLines = orders.flatMap((o) => o.rentals.map((r) => ({ ...r, orderRef: o.orderRef })));
  const activeRentals = rentalLines.filter((r) => !["COMPLETED", "CANCELLED"].includes(r.status)).length +
    deskBookings.filter((b) => !["COMPLETED", "CANCELLED"].includes(b.bookingStatus)).length;
  const openOrders = orders.filter((o) => !o.cancelledAt).length;
  const savedProducts = products.filter((p) => wishlist.includes(p.id));
  const setTab = (t: TabId) => router.push(t === "overview" ? "/account" : `/account?tab=${t}`, { scroll: false });

  return (
    <Frame
      action={
        <button
          type="button"
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="inline-flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.24em] text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      }
      name={user.name}
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Tabs: sidebar on desktop, sliding strip on mobile */}
        <nav aria-label="Account sections" className={cn("lg:col-span-3", tab === "overview" && "hidden lg:block")}>
          <ul className="-mx-6 flex gap-2 overflow-x-auto px-6 no-scrollbar md:mx-0 md:px-0 lg:sticky lg:top-32 lg:flex-col lg:gap-1">
            {TABS.map((t) => (
              <li key={t.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setTab(t.id)}
                  aria-current={tab === t.id ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 border px-4 py-3 text-left text-[0.65rem] uppercase tracking-[0.2em] transition-colors cursor-pointer lg:border-0 lg:border-l-2",
                    tab === t.id
                      ? "border-[#C6A36A] bg-[#C6A36A]/10 text-[#DEC292]"
                      : "border-[#F6F0E8]/12 text-[#BFB5A7] hover:text-[#F6F0E8] lg:border-transparent"
                  )}
                >
                  <t.icon className="h-4 w-4 shrink-0" />
                  {t.label}
                  {t.id === "wishlist" && wishlist.length > 0 && <span className="font-numeral opacity-60">{wishlist.length}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 lg:col-span-9 space-y-6">
          {tab === "overview" && (
            <>
              <section className="lg:hidden" data-testid="account-menu" aria-label="My account menu">
                <button type="button" onClick={() => setTab("profile")} className="mb-4 flex w-full items-center gap-4 text-left cursor-pointer">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#C6A36A]/60 bg-[#1C1818] font-editorial text-xl text-[#DEC292]">
                    {user.name
                      .split(" ")
                      .map((w) => w[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-base text-[#F6F0E8]">{user.name}</span>
                    <span className="block text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A]">View profile ›</span>
                  </span>
                </button>
                <ul className="divide-y divide-[#F6F0E8]/10 border-y border-[#F6F0E8]/10">
                  {[
                    { label: "My Orders", icon: Package, go: () => setTab("orders"), count: openOrders },
                    { label: "My Rentals", icon: CalendarHeart, go: () => setTab("rentals"), count: activeRentals },
                    { label: "My Lookbooks", icon: Layers, go: () => setTab("lookbooks") },
                    { label: "My Wardrobe", icon: Shirt, go: () => router.push("/lookbook/wardrobe") },
                    { label: "Saved Items", icon: Heart, go: () => setTab("wishlist"), count: wishlist.length },
                    { label: "Addresses", icon: MapPin, go: () => setTab("addresses") },
                    { label: "Settings & preferences", icon: Settings, go: () => setTab("profile") },
                  ].map((m) => (
                    <li key={m.label}>
                      <button type="button" onClick={m.go} className="flex w-full items-center gap-4 py-4 text-left text-sm text-[#F6F0E8] cursor-pointer">
                        <m.icon className="h-4 w-4 text-[#C6A36A]" aria-hidden />
                        <span className="flex-1">{m.label}</span>
                        {!!m.count && <span className="font-numeral text-[#BFB5A7]">{m.count}</span>}
                        <ChevronRight className="h-4 w-4 text-[#BFB5A7]" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
              <div className="grid grid-cols-2 gap-px bg-[#F6F0E8]/10 md:grid-cols-4">
                {[
                  { label: "Orders", value: openOrders, tab: "orders" as TabId },
                  { label: "Active Rentals", value: activeRentals, tab: "rentals" as TabId },
                  { label: "Wishlist", value: wishlist.length, tab: "wishlist" as TabId },
                  { label: "Addresses", value: user.addresses.length, tab: "addresses" as TabId },
                ].map((s) => (
                  <button key={s.label} type="button" onClick={() => setTab(s.tab)} className="bg-[#100D0D] p-6 text-left hover:bg-[#161212] cursor-pointer">
                    <span className="font-numeral block text-4xl text-[#DEC292]">{s.value}</span>
                    <span className="mt-2 block text-[0.6rem] uppercase tracking-[0.22em] text-[#BFB5A7]">{s.label}</span>
                  </button>
                ))}
              </div>
              <section className={cn(panelCls, "p-6 md:p-8 space-y-5")}>
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-editorial text-2xl">Latest Order</h2>
                  {orders.length > 0 && (
                    <button type="button" onClick={() => setTab("orders")} className="text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] cursor-pointer">
                      All orders
                    </button>
                  )}
                </div>
                {orders[0] ? <OrderRow order={orders[0]} /> : <EmptyNote text="You haven't placed an order yet." cta="Explore the Marketplace" href="/shop" />}
              </section>
              {user.isDemo && (
                <p className="text-xs text-[#BFB5A7]">
                  You are using the demo account. Orders and addresses are saved only in this browser.
                </p>
              )}
            </>
          )}

          {tab === "orders" && (
            <section className={cn(panelCls, "p-6 md:p-8 space-y-5")}>
              <h2 className="font-editorial text-2xl">My Orders</h2>
              {orders.length === 0 ? (
                <EmptyNote text="Orders you place at checkout appear here, with the status of each rental and purchase." cta="Start Shopping" href="/shop" />
              ) : (
                orders.map((o) => <OrderRow key={o.id} order={o} />)
              )}
            </section>
          )}

          {tab === "rentals" && (
            <>
              <section className={cn(panelCls, "p-6 md:p-8 space-y-5")}>
                <h2 className="font-editorial text-2xl">My Rentals</h2>
                {rentalLines.length === 0 ? (
                  <EmptyNote text="Rentals from your orders appear here with their dates and progress." cta="Find Something to Rent" href="/shop?mode=rent" />
                ) : (
                  rentalLines.map((r) => (
                    <div key={r.bookingRef} className="space-y-2">
                      <RentalLineCard line={r} showTimeline />
                      <Link href={`/account/orders/${r.orderRef}`} className="inline-block text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:underline">
                        From order {r.orderRef}
                      </Link>
                    </div>
                  ))
                )}
              </section>
              {deskBookings.length > 0 && (
                <section className={cn(panelCls, "p-6 md:p-8 space-y-4")}>
                  <h2 className="font-editorial text-2xl">Reservation Desk Bookings</h2>
                  <p className="text-xs text-[#BFB5A7]">Reservations made with {user.email} through the booking desk.</p>
                  {deskBookings.map((b) => (
                    <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F6F0E8]/10 pt-4 text-xs">
                      <span>
                        <span className="font-editorial text-lg text-[#F6F0E8]">{b.productName}</span>
                        <span className="block text-[#BFB5A7]">
                          {b.bookingRef} · Event {formatReadableDate(b.eventDate)} · Size {b.size}
                        </span>
                      </span>
                      <StatusBadge status={b.bookingStatus} />
                    </div>
                  ))}
                  <Link href="/bookings" className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                    Manage in My Bookings <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </section>
              )}
            </>
          )}

          {tab === "wishlist" && (
            <section className="space-y-6">
              <h2 className="font-editorial text-2xl">Wishlist ({savedProducts.length})</h2>
              {savedProducts.length === 0 ? (
                <div className={cn(panelCls, "p-6 md:p-8")}>
                  <EmptyNote text="Tap the heart on any piece to save it here." cta="Explore the Marketplace" href="/shop" />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                  {savedProducts.map((p, i) => (
                    <ProductCard key={p.id} product={p} index={i} />
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "lookbooks" && <LookbooksTab />}

          {tab === "addresses" && <AddressBook />}
          {tab === "profile" && (
            <div className="space-y-10">
              <PreferencesPanel />
              <ProfileForm />
            </div>
          )}
        </div>
      </div>
    </Frame>
  );
}

function Frame({ children, action, name }: { children: React.ReactNode; action?: React.ReactNode; name?: string }) {
  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className="mx-auto max-w-[1320px] px-6 md:px-10">
        <header className="pb-10 border-b border-[#C6A36A]/20 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-[#C6A36A] mb-2">Private Profile</p>
            <h1 className="font-editorial text-4xl md:text-6xl font-light">
              {name ? (
                <>
                  Hello, <span className="italic text-[#DEC292]">{name.split(" ")[0]}</span>
                </>
              ) : (
                <>
                  Customer <span className="italic text-[#DEC292]">Account</span>
                </>
              )}
            </h1>
          </div>
          {action}
        </header>
        {children}
      </div>
    </div>
  );
}

function LookbooksTab() {
  const { lookbooks, wardrobe, requests } = useLookbooks();
  const open = requests.filter((r) => r.status === "REQUESTED" || r.status === "CONFIRMED").length;
  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-editorial text-2xl">My Lookbooks ({lookbooks.length})</h2>
        <Link href="/lookbook" className="text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] hover:text-[#DEC292]">
          Open the Lookbook
        </Link>
      </div>
      {lookbooks.length === 0 ? (
        <div className={cn(panelCls, "p-6 md:p-8")}>
          <EmptyNote text="Combine outfits, jewellery and accessories into complete looks and compare them before you book." cta="Start a lookbook" href="/lookbook" />
        </div>
      ) : (
        <ul className="divide-y divide-[#F6F0E8]/10 border-y border-[#F6F0E8]/10">
          {lookbooks.map((b) => (
            <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <Link href={`/lookbook/${b.id}`} className="font-editorial text-xl hover:text-[#DEC292]">
                  {b.name}
                </Link>
                <p className="text-[0.72rem] text-[#BFB5A7]">
                  {b.occasion ? `${b.occasion} · ` : ""}
                  {b.looks.length} look{b.looks.length === 1 ? "" : "s"} · updated {formatReadableDate(b.updatedAt.slice(0, 10))}
                </p>
              </div>
              <span className="flex gap-5 text-[0.62rem] uppercase tracking-[0.2em]">
                <Link href={`/lookbook/${b.id}`} className="text-[#C6A36A] hover:text-[#DEC292]">Open</Link>
                <Link href={`/lookbook/${b.id}/compare`} className="text-[#BFB5A7] hover:text-[#C6A36A]">Compare</Link>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="text-[0.75rem] text-[#BFB5A7]">
        <Link href="/lookbook/wardrobe" className="text-[#C6A36A] hover:underline underline-offset-4">My Wardrobe</Link> ({wardrobe.length} piece{wardrobe.length === 1 ? "" : "s"}) ·{" "}
        <Link href="/lookbook/requests" className="text-[#C6A36A] hover:underline underline-offset-4">Styling requests</Link> ({open} open)
      </p>
    </section>
  );
}

function EmptyNote({ text, cta, href }: { text: string; cta: string; href: string }) {
  return (
    <div className="space-y-4 py-4">
      <p className="text-sm font-light text-[#BFB5A7]">{text}</p>
      <Link href={href} className={primaryBtn}>
        {cta}
      </Link>
    </div>
  );
}

function OrderRow({ order }: { order: CustomerOrder }) {
  const images = [...order.rentals.map((r) => r.image), ...order.shipments.flatMap((s) => s.items.map((i) => i.image))];
  const statuses = [...order.rentals.map((r) => r.status), ...order.shipments.map((s) => s.status)];
  const unique = Array.from(new Set(statuses));
  return (
    <Link
      href={`/account/orders/${order.orderRef}`}
      className="group flex flex-col gap-4 border-t border-[#F6F0E8]/10 pt-5 first:border-0 first:pt-0 sm:flex-row sm:items-center"
    >
      <div className="flex -space-x-3">
        {images.slice(0, 4).map((src, i) => (
          <img key={`${src}-${i}`} src={src} alt="" className="h-16 w-12 border border-[#100D0D] object-cover object-top" />
        ))}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-numeral text-sm text-[#DEC292]">{order.orderRef}</p>
        <p className="text-xs text-[#BFB5A7]">
          Placed {formatReadableDate(order.createdAt.slice(0, 10))} ·{" "}
          {order.rentals.length > 0 && `${order.rentals.length} to rent`}
          {order.rentals.length > 0 && order.shipments.length > 0 && " · "}
          {order.shipments.length > 0 && `${order.shipments.reduce((s, x) => s + x.items.length, 0)} to buy`}
        </p>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {unique.map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4 sm:text-right">
        <span className="font-numeral text-sm">{formatINR(order.totals.total)}</span>
        <span className="inline-flex items-center gap-1 text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">
          Details <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function AddressBook() {
  const { user, saveAddress, deleteAddress } = useAuth();
  const [editing, setEditing] = useState<string | "new" | null>(null);
  if (!user) return null;
  return (
    <section className={cn(panelCls, "p-6 md:p-8 space-y-6")}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-editorial text-2xl">Address Book</h2>
        {editing === null && (
          <button type="button" onClick={() => setEditing("new")} className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A] cursor-pointer">
            <Plus className="h-3.5 w-3.5" /> Add Address
          </button>
        )}
      </div>
      {editing === "new" && (
        <AddressForm
          initial={emptyAddress({ fullName: user.name, phone: user.phone, isDefault: user.addresses.length === 0 })}
          onCancel={() => setEditing(null)}
          onSave={(a) => {
            saveAddress(a);
            setEditing(null);
          }}
        />
      )}
      {user.addresses.length === 0 && editing === null && <p className="text-sm font-light text-[#BFB5A7]">No saved addresses yet.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {user.addresses.map((a) =>
          editing === a.id ? (
            <div key={a.id} className="md:col-span-2">
              <AddressForm
                initial={a}
                onCancel={() => setEditing(null)}
                onSave={(next) => {
                  saveAddress({ ...next, id: a.id });
                  setEditing(null);
                }}
              />
            </div>
          ) : (
            <div key={a.id} className="flex flex-col justify-between gap-4 border border-[#F6F0E8]/12 p-5">
              <div className="space-y-1.5">
                <p className="flex items-center justify-between text-[0.6rem] uppercase tracking-[0.22em] text-[#C6A36A]">
                  {a.label}
                  {a.isDefault && <span className="text-[#BFB5A7]">Default</span>}
                </p>
                <p className="text-sm">{a.fullName}</p>
                <p className="text-xs leading-relaxed text-[#BFB5A7]">{formatAddress(a)}</p>
                <p className="text-xs text-[#BFB5A7]">{a.phone}</p>
              </div>
              <div className="flex flex-wrap gap-4 text-[0.6rem] uppercase tracking-[0.22em]">
                <button type="button" onClick={() => setEditing(a.id)} className="inline-flex items-center gap-1.5 text-[#C6A36A] cursor-pointer">
                  <Pencil className="h-3 w-3" /> Edit
                </button>
                {!a.isDefault && (
                  <button type="button" onClick={() => saveAddress({ ...a, isDefault: true })} className="text-[#BFB5A7] hover:text-[#F6F0E8] cursor-pointer">
                    Set as default
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => deleteAddress(a.id)}
                  aria-label={`Remove ${a.label} address`}
                  className="inline-flex items-center gap-1.5 text-[#BFB5A7] hover:text-red-300 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Remove
                </button>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
}

/** The original profile & measurements form, now tied to the signed-in customer */
function PreferencesPanel() {
  const { user } = useAuth();
  const p = user?.preferences;
  const roleLabel: Record<string, string> = { BRIDE: "Bride", GROOM: "Groom", GUEST: "Guest" };
  const forLabel: Record<string, string> = { MYSELF: "Myself", WEDDING: "A wedding", FAMILY: "Family or a friend" };
  const catLabel: Record<string, string> = { women: "Womenswear", men: "Menswear", jewellery: "Jewellery", accessories: "Accessories" };
  const rows: [string, string | undefined][] = [
    ["Shopping for", p?.shoppingFor ? forLabel[p.shoppingFor] : undefined],
    ["Role", p?.role ? roleLabel[p.role] : undefined],
    ["Occasions", p?.occasions.length ? p.occasions.join(", ") : undefined],
    ["Shopping preferences", p?.categories.length ? p.categories.map((c) => catLabel[c]).join(", ") : undefined],
    ["Preferred city", p?.city],
  ];
  const any = rows.some(([, v]) => v);
  return (
    <section className={cn(panelCls, "p-6 md:p-8")} data-testid="preferences-panel">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-editorial text-2xl">Your preferences</h2>
        <span className="flex gap-5 text-[0.62rem] uppercase tracking-[0.22em]">
          {any && (
            <Link href={exploreHref(p)} className="text-[#C6A36A] hover:text-[#DEC292]">
              Shop my edit
            </Link>
          )}
          <Link href="/register?step=personalise" className="text-[#BFB5A7] hover:text-[#C6A36A]">
            {any ? "Edit" : "Add preferences"}
          </Link>
        </span>
      </div>
      {any ? (
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">{k}</dt>
              <dd className="mt-1 text-[#F6F0E8]">{v ?? <span className="text-[#BFB5A7]">Not set</span>}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="text-sm font-light text-[#BFB5A7]">Tell us your role, occasions and city and we&apos;ll tailor your edit.</p>
      )}
    </section>
  );
}

function ProfileForm() {
  const { user, updateProfile } = useAuth();
  const [form, setForm] = useState(() => ({
    name: user?.name ?? "",
    phone: user?.phone ?? "",
    city: user?.city ?? "Chennai",
    measurements: user?.measurements ?? {},
  }));
  if (!user) return null;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateProfile(form);
      }}
      className="space-y-6"
    >
      <section className={cn(panelCls, "p-6 md:p-8 space-y-5")}>
        <h2 className="flex items-center gap-2 font-editorial text-2xl">
          <User className="h-5 w-5 text-[#C6A36A]" /> Contact Details
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Full Name" htmlFor="pf-name">
            <input id="pf-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Email" htmlFor="pf-email">
            <input id="pf-email" value={user.email} readOnly className={cn(inputCls, "opacity-70")} />
          </Field>
          <Field label="Phone" htmlFor="pf-phone">
            <input id="pf-phone" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
          </Field>
          <Field label="Preferred City" htmlFor="pf-city">
            <select id="pf-city" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls}>
              {Array.from(new Set([...CITIES, form.city])).map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      <section className={cn(panelCls, "p-6 md:p-8 space-y-5")}>
        <h2 className="flex items-center gap-2 font-editorial text-2xl">
          <Ruler className="h-5 w-5 text-[#C6A36A]" /> Saved Atelier Measurements
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {(
            [
              { key: "bustOrChest", label: "Bust / Chest" },
              { key: "waist", label: "Waist" },
              { key: "hip", label: "Hip" },
              { key: "shoulder", label: "Shoulder" },
              { key: "sleeveLength", label: "Sleeve Length" },
              { key: "garmentLength", label: "Preferred Length" },
            ] as const
          ).map((f) => (
            <Field key={f.key} label={f.label} htmlFor={`pf-${f.key}`}>
              <input
                id={`pf-${f.key}`}
                value={form.measurements[f.key] ?? ""}
                onChange={(e) => setForm({ ...form, measurements: { ...form.measurements, [f.key]: e.target.value } })}
                placeholder="inches"
                className={inputCls}
              />
            </Field>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <button type="submit" className={primaryBtn}>Save Profile</button>
        <Link href="/bookings" className={secondaryBtn}>Booking Desk Lookup</Link>
      </div>
    </form>
  );
}

"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, ArrowLeft, ArrowRight, CalendarHeart, Check, Crown, Eye, EyeOff, Gem, Heart, Layers, Mail, PackageSearch, ShoppingBag, Shirt, Sparkles, User, UserRound, Users, type LucideIcon } from "lucide-react";
import { Audience, CustomerPreferences, PreferredCategory, ShoppingFor } from "@/lib/types";
import { CITIES } from "@/lib/constants";
import { cn } from "@/lib/format";
import { useAuth } from "@/components/providers/AuthProvider";
import { Field, inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { Modal } from "@/components/lookbook/Modal";
import { safeNext } from "@/app/login/LoginClient";

type Step = "welcome" | "details" | "personalise" | "done";

const SHOPPING_FOR: { value: ShoppingFor; label: string; icon: LucideIcon }[] = [
  { value: "MYSELF", label: "Myself", icon: User },
  { value: "WEDDING", label: "A wedding", icon: Heart },
  { value: "FAMILY", label: "Family or a friend", icon: Users },
];
const ROLES: { value: Audience; label: string; icon: LucideIcon }[] = [
  { value: "BRIDE", label: "Bride", icon: Crown },
  { value: "GROOM", label: "Groom", icon: UserRound },
  { value: "GUEST", label: "Guest", icon: Sparkles },
];
export const PREF_OCCASIONS = ["Wedding", "Engagement", "Reception", "Sangeet", "Haldi", "Mehendi", "Party", "Festive"];
const CATEGORIES: { value: PreferredCategory; label: string; icon: LucideIcon }[] = [
  { value: "women", label: "Womenswear", icon: Shirt },
  { value: "men", label: "Menswear", icon: Shirt },
  { value: "jewellery", label: "Jewellery", icon: Gem },
  { value: "accessories", label: "Accessories", icon: ShoppingBag },
];

const iconChip = (on: boolean) =>
  cn(
    "flex flex-col items-center justify-center gap-2 border px-3 py-4 text-center text-[0.72rem] transition-colors cursor-pointer",
    on ? "border-[#C6A36A] bg-[#C6A36A]/15 text-[#F6F0E8]" : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]/60 hover:text-[#F6F0E8]"
  );
const pill = (on: boolean) =>
  cn(
    "rounded-full border px-4 py-2 text-[0.75rem] transition-colors cursor-pointer",
    on ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/20 text-[#CFC6B8] hover:border-[#C6A36A]/70"
  );

/** Occasions in the catalogue that a preference maps to when opening the Shop */
const OCCASION_FILTER: Record<string, string> = { Party: "Special Celebrations", Festive: "Special Celebrations" };

/** Where "Start exploring" takes the customer: the Shop, filtered by what they told us */
export function exploreHref(p?: CustomerPreferences | null): string {
  if (!p) return "/shop";
  const q = new URLSearchParams();
  if (p.role) q.set("for", p.role.toLowerCase());
  if (p.occasions[0]) q.set("occasion", OCCASION_FILTER[p.occasions[0]] ?? p.occasions[0]);
  if (p.city) q.set("city", p.city);
  const base = p.categories.length === 1 ? `/shop/${p.categories[0]}` : "/shop";
  const s = q.toString();
  return s ? `${base}?${s}` : base;
}

export function RegisterClient() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") ? safeNext(params.get("next")) : null;
  const editing = params.get("step") === "personalise";
  const { user, ready } = useAuth();
  const [step, setStep] = useState<Step>(editing ? "personalise" : "welcome");
  const [googleOpen, setGoogleOpen] = useState(false);

  // Each step starts at the top of the page
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [step]);

  // Someone already signed in who opens "Create account" goes to their account instead
  useEffect(() => {
    if (ready && user && step === "welcome") router.replace(next ?? "/account");
  }, [ready, user, step, next, router]);

  if (!ready) return <div className="min-h-screen bg-[#100D0D]" aria-busy="true" />;
  if (editing && !user) {
    return (
      <Shell>
        <p className="text-sm text-[#BFB5A7]">Please sign in to edit your preferences.</p>
        <Link href={`/login?next=${encodeURIComponent("/register?step=personalise")}`} className={cn(primaryBtn, "mt-6")}>
          Sign In
        </Link>
      </Shell>
    );
  }

  return (
    <>
      {step === "welcome" && (
        <Shell image>
          <Welcome onEmail={() => setStep("details")} onGoogle={() => setGoogleOpen(true)} next={next} />
        </Shell>
      )}
      {step === "details" && (
        <Shell image>
          <Progress at={1} />
          <Details onBack={() => setStep("welcome")} onCreated={() => setStep("personalise")} next={next} />
        </Shell>
      )}
      {step === "personalise" && (
        <Shell>
          {!editing && <Progress at={2} />}
          <Personalise
            editing={editing}
            onDone={() => {
              if (editing) router.push("/account?tab=profile");
              else setStep("done");
            }}
          />
        </Shell>
      )}
      {step === "done" && user && (
        <Shell>
          <Done next={next} />
        </Shell>
      )}
      <Modal open={googleOpen} onClose={() => setGoogleOpen(false)} eyebrow="Demo" title="Google sign-in">
        <div className="space-y-5 text-sm font-light leading-relaxed text-[#CFC6B8]">
          <p>Google sign-in is not connected in this demo, so no Google account is used or contacted.</p>
          <p>Create your account with your email instead. It takes under a minute.</p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setGoogleOpen(false)} className={secondaryBtn}>
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                setGoogleOpen(false);
                setStep("details");
              }}
              className={primaryBtn}
            >
              <Mail className="h-3.5 w-3.5" /> Continue with Email
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

function Shell({ children, image }: { children: React.ReactNode; image?: boolean }) {
  return (
    <div className="min-h-screen bg-[#100D0D] text-[#F6F0E8] pt-28 pb-24">
      <div className={cn("mx-auto grid max-w-[1280px] grid-cols-1 gap-12 px-6 md:px-10", image && "lg:grid-cols-12 lg:gap-16")}>
        <div className={image ? "lg:col-span-5" : "mx-auto w-full max-w-3xl"}>{children}</div>
        {image && (
          <div className="relative hidden min-h-[640px] overflow-hidden lg:col-span-7 lg:block">
            <Image src="/images/hero-bride-colonnade.jpg" alt="" fill sizes="58vw" className="object-cover object-[50%_30%]" priority />
            <span className="absolute inset-0 bg-gradient-to-t from-[#100D0D]/85 via-[#100D0D]/15 to-transparent" />
            <div className="absolute inset-x-10 bottom-10">
              <p className="eyebrow text-[#DEC292]">Your Wardrobe, Remembered</p>
              <p className="mt-3 max-w-md font-editorial text-3xl leading-tight">Looks, rentals and purchases, kept together for every celebration.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Progress({ at }: { at: 1 | 2 | 3 }) {
  const steps = ["Your details", "Personalise", "Done"];
  return (
    <ol className="mb-8 flex items-center gap-3 text-[0.58rem] uppercase tracking-[0.22em]" aria-label="Account creation steps">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-3" aria-current={i + 1 === at ? "step" : undefined}>
          <span className={cn("flex h-6 w-6 items-center justify-center border font-numeral text-[0.65rem]", i + 1 <= at ? "border-[#C6A36A] text-[#C6A36A]" : "border-[#F6F0E8]/20 text-[#BFB5A7]")}>
            {i + 1 < at ? <Check className="h-3 w-3" /> : i + 1}
          </span>
          <span className={i + 1 === at ? "text-[#F6F0E8]" : "hidden text-[#BFB5A7] sm:inline"}>{s}</span>
          {i < steps.length - 1 && <span className="h-px w-6 bg-[#F6F0E8]/15" aria-hidden />}
        </li>
      ))}
    </ol>
  );
}

function Welcome({ onEmail, onGoogle, next }: { onEmail: () => void; onGoogle: () => void; next: string | null }) {
  const benefits = [
    { icon: Heart, title: "Save favourite looks", note: "Wishlist and Lookbooks for every event" },
    { icon: CalendarHeart, title: "Book rentals", note: "Reserve pieces for your exact dates" },
    { icon: PackageSearch, title: "Track orders", note: "Rentals, returns and purchases in one place" },
    { icon: Sparkles, title: "Personal recommendations", note: "Edits picked for your role, city and occasions" },
  ];
  return (
    <div>
      <div className="relative -mx-6 -mt-6 mb-8 aspect-[4/3] overflow-hidden sm:mx-0 sm:mt-0 lg:hidden">
        <Image src="/images/hero-bride-colonnade.jpg" alt="" fill sizes="100vw" className="object-cover object-[50%_25%]" priority />
        <span className="absolute inset-0 bg-gradient-to-t from-[#100D0D] via-[#100D0D]/10 to-transparent" />
        <p className="absolute inset-x-6 bottom-4 eyebrow text-[#DEC292]">Discover · Rent · Buy · Style</p>
      </div>
      <header className="mb-8 border-b border-[#C6A36A]/20 pb-8">
        <p className="eyebrow text-[#C6A36A] mb-2">Private Client</p>
        <h1 className="font-editorial text-4xl md:text-6xl font-light">
          Create your <span className="italic text-[#DEC292]">account</span>
        </h1>
        <p className="mt-4 text-sm font-light leading-relaxed text-[#BFB5A7]">Browsing is open to everyone. An account keeps your celebration in one place.</p>
      </header>
      <ul className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {benefits.map((b) => (
          <li key={b.title} className="flex gap-3">
            <b.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A36A]" aria-hidden />
            <span>
              <span className="block text-sm text-[#F6F0E8]">{b.title}</span>
              <span className="block text-[0.72rem] text-[#BFB5A7]">{b.note}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="space-y-3">
        <button type="button" onClick={onGoogle} className={cn(primaryBtn, "w-full")}>
          <GoogleMark /> Continue with Google
        </button>
        <button type="button" onClick={onEmail} className={cn(secondaryBtn, "w-full")}>
          <Mail className="h-3.5 w-3.5" /> Continue with Email
        </button>
      </div>
      <p className="mt-8 text-xs text-[#BFB5A7]">
        Already have an account?{" "}
        <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-[#C6A36A] hover:underline">
          Sign in
        </Link>
        <span className="mx-2" aria-hidden>
          ·
        </span>
        <Link href="/shop" className="text-[#C6A36A] hover:underline">
          Continue as a guest
        </Link>
      </p>
    </div>
  );
}

/** Google's "G" mark drawn in one colour so it sits on the gold button */
function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="h-3.5 w-3.5" fill="currentColor">
      <path d="M21.6 12.23c0-.68-.06-1.34-.17-1.97H12v3.73h5.4a4.62 4.62 0 0 1-2 3.03v2.52h3.24c1.9-1.75 2.96-4.33 2.96-7.31z" />
      <path d="M12 22c2.7 0 4.97-.9 6.63-2.43l-3.24-2.52c-.9.6-2.04.96-3.39.96-2.6 0-4.81-1.76-5.6-4.12H3.06v2.6A10 10 0 0 0 12 22z" opacity=".85" />
      <path d="M6.4 13.89a6 6 0 0 1 0-3.78v-2.6H3.06a10 10 0 0 0 0 8.98l3.34-2.6z" opacity=".7" />
      <path d="M12 5.99c1.47 0 2.79.5 3.83 1.5l2.87-2.87A9.6 9.6 0 0 0 12 2a10 10 0 0 0-8.94 5.51l3.34 2.6C7.19 7.75 9.4 5.99 12 5.99z" opacity=".55" />
    </svg>
  );
}

function PasswordInput({ id, value, onChange, autoComplete, describedBy }: { id: string; value: string; onChange: (v: string) => void; autoComplete: string; describedBy?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={describedBy}
        className={cn(inputCls, "pr-12")}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-[#BFB5A7] hover:text-[#C6A36A] cursor-pointer"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function Details({ onBack, onCreated, next }: { onBack: () => void; onCreated: () => void; next: string | null }) {
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: "" }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const errs: Record<string, string> = {};
    if (!/^[\p{L}][\p{L} .'-]{1,59}$/u.test(form.name.trim())) errs.name = "Please enter your full name (letters only).";
    if (!/^\S+@\S+\.\S{2,}$/.test(form.email.trim())) errs.email = "Please enter a valid email address.";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10)) || form.phone.replace(/\D/g, "").length < 10)
      errs.phone = "Enter a 10-digit Indian mobile number.";
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      errs.password = "Use at least 8 characters with a letter and a number.";
    if (form.confirm !== form.password) errs.confirm = "Passwords don't match.";
    if (!consent) errs.consent = "Please accept the Terms and Privacy Policy to continue.";
    setErrors(errs);
    if (Object.values(errs).some(Boolean)) return;
    setBusy(true);
    try {
      await register({ name: form.name, email: form.email, phone: form.phone, password: form.password, consent });
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <header className="mb-8">
        <h1 className="font-editorial text-4xl md:text-5xl font-light">
          Your <span className="italic text-[#DEC292]">details</span>
        </h1>
        <p className="mt-3 text-sm font-light text-[#BFB5A7]">We use these for your orders and rentals. All fields are required.</p>
      </header>
      <form onSubmit={submit} noValidate className="space-y-4" aria-label="Account details">
        <Field label="Full Name" htmlFor="reg-name" error={errors.name}>
          <input id="reg-name" autoComplete="name" value={form.name} onChange={(e) => set("name")(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Email" htmlFor="reg-email" error={errors.email}>
          <input id="reg-email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email")(e.target.value)} className={inputCls} />
        </Field>
        <Field label="Mobile Number" htmlFor="reg-phone" error={errors.phone}>
          <input id="reg-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="98765 43210" value={form.phone} onChange={(e) => set("phone")(e.target.value)} className={inputCls} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" htmlFor="reg-password" error={errors.password}>
            <PasswordInput id="reg-password" autoComplete="new-password" value={form.password} onChange={set("password")} describedBy="reg-password-hint" />
            <p id="reg-password-hint" className="text-[0.66rem] text-[#BFB5A7]">At least 8 characters, with a letter and a number.</p>
          </Field>
          <Field label="Confirm Password" htmlFor="reg-confirm" error={errors.confirm}>
            <PasswordInput id="reg-confirm" autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
          </Field>
        </div>
        <div className="space-y-1">
          <label className="flex cursor-pointer items-start gap-3 text-[0.78rem] text-[#CFC6B8]">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                setErrors((x) => ({ ...x, consent: "" }));
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#C6A36A]"
              aria-describedby="reg-consent-error"
            />
            <span>
              I agree to the{" "}
              <Link href="/policies/terms" target="_blank" className="text-[#C6A36A] hover:underline">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/policies/privacy" target="_blank" className="text-[#C6A36A] hover:underline">
                Privacy Policy
              </Link>
              .
            </span>
          </label>
          <p id="reg-consent-error" role={errors.consent ? "alert" : undefined} className="text-[0.7rem] text-red-300">
            {errors.consent}
          </p>
        </div>

        {error && (
          <p role="alert" className="flex items-start gap-2 border border-red-400/40 bg-red-950/30 p-3 text-xs text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {error}{" "}
              {/already exists/.test(error) && (
                <Link href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="underline">
                  Sign in instead
                </Link>
              )}
            </span>
          </p>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-between">
          <button type="button" onClick={onBack} className={secondaryBtn}>
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <button type="submit" disabled={busy} className={primaryBtn}>
            {busy ? "Creating your account…" : "Create Account"} {!busy && <ArrowRight className="h-3.5 w-3.5" />}
          </button>
        </div>
        <p className="text-[0.68rem] leading-relaxed text-[#BFB5A7]/80">
          Demo: your account is kept only in this browser. Email and mobile verification arrive with AmazeCloset&apos;s secure login.
        </p>
      </form>
    </div>
  );
}

function Personalise({ editing, onDone }: { editing: boolean; onDone: () => void }) {
  const { user, updateProfile } = useAuth();
  const prev = user?.preferences;
  const [shoppingFor, setShoppingFor] = useState<ShoppingFor | undefined>(prev?.shoppingFor);
  const [role, setRole] = useState<Audience | undefined>(prev?.role);
  const [occasions, setOccasions] = useState<string[]>(prev?.occasions ?? []);
  const [categories, setCategories] = useState<PreferredCategory[]>(prev?.categories ?? []);
  const knownCity = (c?: string) => !!c && (CITIES as readonly string[]).includes(c);
  const [city, setCity] = useState<string>(prev?.city ? (knownCity(prev.city) ? prev.city : "OTHER") : "");
  const [otherCity, setOtherCity] = useState(prev?.city && !knownCity(prev.city) ? prev.city : "");
  const [error, setError] = useState("");

  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const save = () => {
    const chosenCity = city === "OTHER" ? otherCity.trim() : city;
    if (city === "OTHER" && chosenCity.length < 2) {
      setError("Please type your city, or choose one from the list.");
      return;
    }
    const preferences: CustomerPreferences = {
      shoppingFor,
      role,
      occasions,
      categories,
      city: chosenCity || undefined,
      updatedAt: new Date().toISOString(),
    };
    updateProfile({ preferences, ...(chosenCity ? { city: chosenCity } : {}) });
    onDone();
  };

  const skip = () => {
    if (!editing) updateProfile({ preferences: { occasions: [], categories: [], updatedAt: new Date().toISOString() } });
    onDone();
  };

  return (
    <div>
      <header className="mb-10 border-b border-[#C6A36A]/20 pb-8">
        <p className="eyebrow text-[#C6A36A] mb-2">{editing ? "Your preferences" : `Welcome, ${user?.name.split(" ")[0] ?? ""}`}</p>
        <h1 className="font-editorial text-4xl md:text-5xl font-light">
          Tell us about your <span className="italic text-[#DEC292]">celebration</span>
        </h1>
        <p className="mt-3 text-sm font-light text-[#BFB5A7]">Every question is optional. We use your answers to suggest pieces; you can change them any time in My Account.</p>
      </header>

      <div className="space-y-10">
        <fieldset>
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Who are you shopping for?</legend>
          <div className="grid grid-cols-3 gap-2.5">
            {SHOPPING_FOR.map((o) => (
              <button key={o.value} type="button" aria-pressed={shoppingFor === o.value} onClick={() => setShoppingFor(shoppingFor === o.value ? undefined : o.value)} className={iconChip(shoppingFor === o.value)}>
                <o.icon className="h-5 w-5 text-[#C6A36A]" aria-hidden />
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Your role</legend>
          <div className="grid grid-cols-3 gap-2.5">
            {ROLES.map((o) => (
              <button key={o.value} type="button" aria-pressed={role === o.value} onClick={() => setRole(role === o.value ? undefined : o.value)} className={iconChip(role === o.value)}>
                <o.icon className="h-5 w-5 text-[#C6A36A]" aria-hidden />
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Occasions (choose any)</legend>
          <div className="flex flex-wrap gap-2.5">
            {PREF_OCCASIONS.map((o) => (
              <button key={o} type="button" aria-pressed={occasions.includes(o)} onClick={() => setOccasions(toggle(occasions, o))} className={pill(occasions.includes(o))}>
                {o}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Shopping preferences (choose any)</legend>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {CATEGORIES.map((o) => (
              <button key={o.value} type="button" aria-pressed={categories.includes(o.value)} onClick={() => setCategories(toggle(categories, o.value))} className={iconChip(categories.includes(o.value))}>
                <o.icon className="h-5 w-5 text-[#C6A36A]" aria-hidden />
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <legend className="mb-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#C6A36A]">Preferred city</legend>
          <Field label="City" htmlFor="pref-city">
            <select
              id="pref-city"
              value={city}
              onChange={(e) => {
                setCity(e.target.value);
                setError("");
              }}
              className={inputCls}
            >
              <option value="">Choose later</option>
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
              <option value="OTHER">Another city…</option>
            </select>
          </Field>
          {city === "OTHER" && (
            <Field label="Your city" htmlFor="pref-other-city" error={error}>
              <input id="pref-other-city" value={otherCity} onChange={(e) => setOtherCity(e.target.value)} maxLength={40} className={inputCls} placeholder="e.g. Coimbatore" />
            </Field>
          )}
        </fieldset>
      </div>

      <div className="mt-12 flex flex-col-reverse gap-3 border-t border-[#F6F0E8]/10 pt-8 sm:flex-row sm:justify-between">
        <button type="button" onClick={skip} className={secondaryBtn}>
          {editing ? "Cancel" : "Skip for now"}
        </button>
        <button type="button" onClick={save} className={primaryBtn}>
          {editing ? "Save preferences" : "Save & continue"} <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

function Done({ next }: { next: string | null }) {
  const { user } = useAuth();
  const p = user?.preferences;
  const summary = [
    p?.role && ROLES.find((r) => r.value === p.role)?.label,
    p?.occasions.length ? p.occasions.join(", ") : null,
    p?.categories.length ? p.categories.map((c) => CATEGORIES.find((x) => x.value === c)?.label).join(", ") : null,
    p?.city,
  ].filter(Boolean);
  return (
    <div className="py-6 text-center" data-testid="account-created">
      <span className="mx-auto mb-8 flex h-16 w-16 items-center justify-center border border-[#C6A36A]/60 text-[#C6A36A]">
        <Check className="h-7 w-7" />
      </span>
      <p className="eyebrow text-[#C6A36A] mb-3">Account created</p>
      <h1 className="font-editorial text-4xl md:text-6xl font-light">
        Welcome to AmazeCloset, <span className="italic text-[#DEC292]">{user?.name.split(" ")[0]}</span>
      </h1>
      <p className="mx-auto mt-5 max-w-xl text-sm font-light leading-relaxed text-[#BFB5A7]">
        {summary.length ? `We'll tailor your edit to: ${summary.join(" · ")}.` : "You can add preferences any time from My Account."}
      </p>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href={next ?? exploreHref(p)} className={primaryBtn}>
          {next ? "Continue" : "Start Exploring"} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <Link href="/lookbook" className={secondaryBtn}>
          <Layers className="h-3.5 w-3.5" /> Start a Lookbook
        </Link>
        <Link href="/account" className={secondaryBtn}>
          My Account
        </Link>
      </div>
      <p className="mt-8 text-[0.68rem] text-[#BFB5A7]/80">Demo account, saved in this browser.</p>
    </div>
  );
}

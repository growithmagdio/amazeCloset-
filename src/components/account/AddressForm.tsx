"use client";

import React, { useState } from "react";
import { Address } from "@/lib/types";
import { cn } from "@/lib/format";
import { PinLookup, lookupPincode } from "@/lib/pincode";
import { Field, inputCls, primaryBtn, secondaryBtn } from "./ui";

export const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh",
  "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep",
  "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand",
  "West Bengal",
];

export type AddressInput = Omit<Address, "id"> & { id?: string };

export function emptyAddress(defaults: Partial<AddressInput> = {}): AddressInput {
  return {
    label: "Home",
    fullName: "",
    phone: "",
    line1: "",
    line2: "",
    landmark: "",
    city: "",
    state: "Tamil Nadu",
    pincode: "",
    isDefault: false,
    ...defaults,
  };
}

export function formatAddress(a: Address) {
  return [a.line1, a.line2, a.landmark, `${a.city}, ${a.state} ${a.pincode}`].filter(Boolean).join(", ");
}

export function AddressForm({
  initial,
  onSave,
  onCancel,
  submitLabel = "Save Address",
}: {
  initial: AddressInput;
  onSave: (a: AddressInput) => void;
  onCancel?: () => void;
  submitLabel?: string;
}) {
  const [a, setA] = useState<AddressInput>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pin, setPin] = useState<PinLookup | null>(null);
  /** Fields the PIN lookup filled, so it may refill them but never overwrites what the customer typed */
  const [autoFilled, setAutoFilled] = useState<{ city?: string; state?: string }>({});

  const onPin = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    if (value.length < 6) {
      setA((p) => ({ ...p, pincode: value }));
      setPin(null);
      return;
    }
    const r = lookupPincode(value);
    const cityFree = !a.city.trim() || a.city === autoFilled.city;
    const stateFree = a.state === initial.state || a.state === autoFilled.state;
    setPin(r);
    setA({
      ...a,
      pincode: value,
      city: r.city && cityFree ? r.city : a.city,
      state: r.state && stateFree ? r.state : a.state,
    });
    setAutoFilled({ city: r.city && cityFree ? r.city : undefined, state: r.state && stateFree ? r.state : undefined });
  };

  const set = (k: keyof AddressInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setA((prev) => ({ ...prev, [k]: e.target.value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (a.fullName.trim().length < 2) errs.fullName = "Please enter the recipient's name.";
    if (a.phone.replace(/\D/g, "").length < 10) errs.phone = "Please enter a 10-digit mobile number.";
    if (a.line1.trim().length < 4) errs.line1 = "Please enter the house / street.";
    if (a.city.trim().length < 2) errs.city = "Please enter the city.";
    if (!/^[1-9]\d{5}$/.test(a.pincode.trim())) errs.pincode = "Please enter a valid 6-digit PIN code.";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    onSave({ ...a, pincode: a.pincode.trim() });
  };

  const id = (k: string) => `addr-${initial.id ?? "new"}-${k}`;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Address label">
        {["Home", "Work", "Event Venue", "Other"].map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={a.label === l}
            onClick={() => setA((p) => ({ ...p, label: l }))}
            className={cn(
              "border px-3.5 py-2 text-[0.62rem] uppercase tracking-[0.18em] transition-colors cursor-pointer",
              a.label === l ? "border-[#C6A36A] bg-[#C6A36A] text-[#100D0D]" : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]"
            )}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Recipient Name" htmlFor={id("name")} error={errors.fullName}>
          <input id={id("name")} autoComplete="name" value={a.fullName} onChange={set("fullName")} className={inputCls} />
        </Field>
        <Field label="Mobile Number" htmlFor={id("phone")} error={errors.phone}>
          <input id={id("phone")} type="tel" autoComplete="tel" value={a.phone} onChange={set("phone")} className={inputCls} />
        </Field>
        <Field label="House / Street" htmlFor={id("line1")} error={errors.line1} className="sm:col-span-2">
          <input id={id("line1")} autoComplete="address-line1" value={a.line1} onChange={set("line1")} className={inputCls} />
        </Field>
        <Field label="Apartment, Area (optional)" htmlFor={id("line2")}>
          <input id={id("line2")} autoComplete="address-line2" value={a.line2 ?? ""} onChange={set("line2")} className={inputCls} />
        </Field>
        <Field label="Landmark (optional)" htmlFor={id("landmark")}>
          <input id={id("landmark")} value={a.landmark ?? ""} onChange={set("landmark")} className={inputCls} />
        </Field>
        <Field label="PIN Code" htmlFor={id("pin")} error={errors.pincode}>
          <input
            id={id("pin")}
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            value={a.pincode}
            onChange={onPin}
            aria-describedby={id("pin-note")}
            className={inputCls}
          />
          <p
            id={id("pin-note")}
            aria-live="polite"
            data-testid="pin-note"
            className={cn("text-[0.7rem]", pin?.status === "CITY" ? "text-[#C6A36A]" : pin ? "text-[#DEC292]" : "text-[#BFB5A7]")}
          >
            {pin?.status === "CITY"
              ? `${pin.message}. Filled in for you; edit if needed.`
              : pin
                ? pin.message
                : "Enter your PIN code first and we'll fill in the city and state."}
          </p>
        </Field>
        <Field label="City" htmlFor={id("city")} error={errors.city}>
          <input id={id("city")} autoComplete="address-level2" value={a.city} onChange={set("city")} className={inputCls} />
        </Field>
        <Field label="State" htmlFor={id("state")} className="sm:col-span-2">
          <select id={id("state")} value={a.state} onChange={set("state")} className={inputCls}>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-xs text-[#BFB5A7]">
        <input
          type="checkbox"
          checked={a.isDefault}
          onChange={(e) => setA((p) => ({ ...p, isDefault: e.target.checked }))}
          className="h-4 w-4 accent-[#C6A36A]"
        />
        Make this my default address
      </label>
      <div className="flex flex-wrap gap-3 pt-1">
        <button type="submit" className={primaryBtn}>{submitLabel}</button>
        {onCancel && (
          <button type="button" onClick={onCancel} className={secondaryBtn}>Cancel</button>
        )}
      </div>
    </form>
  );
}

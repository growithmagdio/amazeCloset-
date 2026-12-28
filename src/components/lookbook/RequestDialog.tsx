"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { Look, Lookbook, LookRequest, WardrobeItem } from "@/lib/types";
import { CITIES } from "@/lib/constants";
import { addDays, toIsoDate } from "@/lib/format";
import { itemName } from "@/lib/lookbook";
import { useApp } from "@/components/providers/AppProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { Field, inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { Modal } from "./Modal";

export const REQUEST_WINDOWS = ["10 AM – 1 PM", "1 PM – 4 PM", "4 PM – 7 PM"];
export const REQUEST_FORMATS: Record<LookRequest["format"], string> = {
  STUDIO_VISIT: "Visit the AmazeCloset studio",
  VIDEO_CALL: "Video call with a stylist",
};

/**
 * Optional styling appointment for a look. It is a request only: no
 * appointment is booked, nothing is reserved and nothing is paid.
 */
export function RequestDialog({
  open,
  onClose,
  book,
  look,
  wardrobe,
}: {
  open: boolean;
  onClose: () => void;
  book: Lookbook;
  look: Look;
  wardrobe: Record<string, WardrobeItem>;
}) {
  const { account } = useApp();
  const { user } = useAuth();
  const { addRequest } = useLookbooks();
  const minDate = addDays(toIsoDate(new Date()), 1);
  const [form, setForm] = useState({
    name: user?.name ?? account.name,
    phone: user?.phone ?? account.phone,
    email: user?.email ?? account.email,
    city: user?.city || account.city || CITIES[0],
    format: "STUDIO_VISIT" as LookRequest["format"],
    preferredDate: minDate,
    preferredWindow: REQUEST_WINDOWS[0],
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<LookRequest | null>(null);
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const err: Record<string, string> = {};
    if (form.name.trim().length < 2) err.name = "Please enter your name.";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10))) err.phone = "Enter a 10-digit Indian mobile number.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) err.email = "Enter a valid email.";
    if (!form.preferredDate || form.preferredDate < minDate) err.preferredDate = "Choose tomorrow or a later date.";
    setErrors(err);
    if (Object.keys(err).length) return;
    const req = addRequest({
      lookbookId: book.id,
      lookId: look.id,
      lookName: look.name,
      lookbookName: book.name,
      format: form.format,
      preferredDate: form.preferredDate,
      preferredWindow: form.preferredWindow,
      city: form.city,
      contact: { name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() },
      notes: form.notes.trim().slice(0, 500) || undefined,
      pieces: look.items.map((i) => ({ name: itemName(i, wardrobe), mode: i.mode, owned: i.source === "WARDROBE" })),
    });
    setDone(req);
  };

  const close = () => {
    setDone(null);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      eyebrow="Optional"
      title={done ? "Request recorded" : "Request a styling appointment"}
      wide
      footer={
        done ? (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={close} className={secondaryBtn}>
              Back to my look
            </button>
            <Link href="/lookbook/requests" className={primaryBtn}>
              View my requests
            </Link>
          </div>
        ) : (
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={close} className={secondaryBtn}>
              Cancel
            </button>
            <button type="submit" form="look-request-form" className={primaryBtn}>
              Send request
            </button>
          </div>
        )
      }
    >
      {done ? (
        <div className="space-y-3 text-sm font-light text-[#CFC6B8]">
          <p className="flex items-start gap-3">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A36A]" />
            <span>
              Request <span className="font-numeral text-[#F6F0E8]">{done.requestRef}</span> for “{look.name}” is recorded in this demo.
            </span>
          </p>
          <p className="text-[0.8rem] text-[#BFB5A7]">
            No appointment is booked yet and no piece is reserved. On the live site this request goes to the AmazeCloset styling desk, who confirm a time with you.
          </p>
        </div>
      ) : (
        <form id="look-request-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <p className="sm:col-span-2 text-[0.75rem] text-[#BFB5A7]">
            A stylist can walk you through “{look.name}”, check fit and suggest alternatives. This is optional; you can add the look to your bag without it.
          </p>
          <fieldset className="sm:col-span-2 space-y-2">
            <legend className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A] mb-2">Format</legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(Object.keys(REQUEST_FORMATS) as LookRequest["format"][]).map((f) => (
                <label key={f} className={`flex cursor-pointer items-center gap-3 border px-4 py-3 text-sm ${form.format === f ? "border-[#C6A36A] bg-[#C6A36A]/10" : "border-[#F6F0E8]/15"}`}>
                  <input type="radio" name="format" value={f} checked={form.format === f} onChange={() => set("format", f)} className="accent-[#C6A36A]" />
                  {REQUEST_FORMATS[f]}
                </label>
              ))}
            </div>
          </fieldset>
          <Field label="Preferred date" htmlFor="rq-date" error={errors.preferredDate}>
            <input id="rq-date" type="date" min={minDate} value={form.preferredDate} onChange={(e) => set("preferredDate", e.target.value)} className={inputCls} />
          </Field>
          <Field label="Preferred time" htmlFor="rq-window">
            <select id="rq-window" value={form.preferredWindow} onChange={(e) => set("preferredWindow", e.target.value)} className={inputCls}>
              {REQUEST_WINDOWS.map((w) => (
                <option key={w}>{w}</option>
              ))}
            </select>
          </Field>
          <Field label="Full name" htmlFor="rq-name" error={errors.name}>
            <input id="rq-name" value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} autoComplete="name" />
          </Field>
          <Field label="Mobile" htmlFor="rq-phone" error={errors.phone}>
            <input id="rq-phone" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} inputMode="tel" autoComplete="tel" />
          </Field>
          <Field label="Email" htmlFor="rq-email" error={errors.email}>
            <input id="rq-email" type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} autoComplete="email" />
          </Field>
          <Field label="City" htmlFor="rq-city">
            <select id="rq-city" value={form.city} onChange={(e) => set("city", e.target.value)} className={inputCls}>
              {CITIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Notes (optional)" htmlFor="rq-notes" className="sm:col-span-2">
            <textarea id="rq-notes" rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} maxLength={500} className={inputCls} placeholder="Fit questions, colours you are considering, family members joining…" />
          </Field>
        </form>
      )}
    </Modal>
  );
}

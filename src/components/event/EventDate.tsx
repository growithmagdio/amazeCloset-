"use client";

import React, { useState } from "react";
import { AlertCircle, CalendarDays, Pencil } from "lucide-react";
import { CartItem, RentalDuration } from "@/lib/types";
import { cn, formatReadableDate } from "@/lib/format";
import { isBuyItem } from "@/lib/cart";
import { minEventDate, useEventPlan } from "@/lib/event-plan";
import { useApp } from "@/components/providers/AppProvider";
import { Modal } from "@/components/lookbook/Modal";
import { inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";

/** Set, change or remove the saved event date and rental length */
export function EventDateDialog({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved?: (date: string) => void }) {
  if (!open) return null;
  return <EventDateDialogInner onClose={onClose} onSaved={onSaved} />;
}

function EventDateDialogInner({ onClose, onSaved }: { onClose: () => void; onSaved?: (date: string) => void }) {
  const { showToast } = useApp();
  const { plan, setPlan, clearPlan } = useEventPlan();
  const min = minEventDate();
  const [date, setDate] = useState(plan && plan.eventDate >= min ? plan.eventDate : "");
  const [days, setDays] = useState<RentalDuration>(plan?.durationDays ?? 3);
  const [error, setError] = useState("");

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return setError("Choose your event date.");
    if (date < min) return setError(`Rentals need at least 3 days for delivery. Choose ${formatReadableDate(min)} or later.`);
    setPlan(date, days);
    showToast(`Event date saved: ${formatReadableDate(date)}, ${days} days. It will be used for your rentals.`);
    onSaved?.(date);
    onClose();
  };

  return (
    <Modal
      open
      onClose={onClose}
      eyebrow="Your celebration"
      title="Event date"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          {plan ? (
            <button
              type="button"
              onClick={() => {
                clearPlan();
                showToast("Saved event date removed.");
                onClose();
              }}
              className="text-[0.62rem] uppercase tracking-[0.2em] text-[#BFB5A7] hover:text-red-300 cursor-pointer"
            >
              Remove saved date
            </button>
          ) : (
            <span />
          )}
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <button type="button" onClick={onClose} className={secondaryBtn}>
              Cancel
            </button>
            <button type="submit" form="event-date-form" className={primaryBtn}>
              Save date
            </button>
          </div>
        </div>
      }
    >
      <form id="event-date-form" onSubmit={save} noValidate className="space-y-5">
        <p className="text-[0.8rem] font-light leading-relaxed text-[#CFC6B8]">
          Tell us once and we&apos;ll use it on every piece you rent: product pages, your Lookbook, the bag and checkout. You can change it any time.
        </p>
        <div className="space-y-1.5">
          <label htmlFor="plan-date" className="text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">
            Event date
          </label>
          <input
            id="plan-date"
            type="date"
            min={min}
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError("");
            }}
            className={cn(inputCls, "[color-scheme:dark]")}
          />
          {error && (
            <p role="alert" className="text-[0.72rem] text-red-300">
              {error}
            </p>
          )}
        </div>
        <fieldset className="space-y-1.5">
          <legend className="mb-1.5 text-[0.62rem] uppercase tracking-[0.2em] text-[#C6A36A]">Rental length</legend>
          <div className="grid grid-cols-3 gap-2">
            {([3, 5, 7] as RentalDuration[]).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={days === d}
                onClick={() => setDays(d)}
                className={cn(
                  "border py-3 text-xs cursor-pointer",
                  days === d ? "border-[#C6A36A] bg-[#C6A36A]/15 text-[#F6F0E8]" : "border-[#F6F0E8]/15 text-[#BFB5A7] hover:border-[#C6A36A]/50"
                )}
              >
                {d} days
              </button>
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}

/** "Your event · 14 Feb · 3 days · Change", or a prompt to add one */
export function EventDateChip({ className, onSaved }: { className?: string; onSaved?: (date: string) => void }) {
  const { plan, expired } = useEventPlan();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-testid="event-date-chip"
        className={cn(
          "inline-flex items-center gap-2 border px-4 py-2.5 text-[0.62rem] uppercase tracking-[0.2em] transition-colors cursor-pointer",
          plan && !expired ? "border-[#C6A36A]/50 text-[#DEC292] hover:border-[#C6A36A]" : "border-[#F6F0E8]/20 text-[#BFB5A7] hover:border-[#C6A36A] hover:text-[#C6A36A]",
          className
        )}
      >
        <CalendarDays className="h-3.5 w-3.5" />
        {plan && !expired ? (
          <>
            <span className="normal-case tracking-normal text-[0.78rem] text-[#F6F0E8]">
              Your event: {formatReadableDate(plan.eventDate)} · {plan.durationDays} days
            </span>
            <Pencil className="h-3 w-3" aria-label="Change" />
          </>
        ) : plan && expired ? (
          <span>Saved date has passed · choose a new one</span>
        ) : (
          <span>Add your event date</span>
        )}
      </button>
      <EventDateDialog open={open} onClose={() => setOpen(false)} onSaved={onSaved} />
    </>
  );
}

/**
 * Bag / checkout: rentals whose date differs from the saved event date.
 * Offers to move them; never changes them by itself.
 */
export function BagDateNotice({ cart, className }: { cart: CartItem[]; className?: string }) {
  const { plan, expired } = useEventPlan();
  const { retimeRentals, showToast } = useApp();
  if (!plan || expired) return null;
  const off = cart.filter((i) => !isBuyItem(i) && i.eventDate !== plan.eventDate);
  if (off.length === 0) return null;
  const dates = [...new Set(off.map((i) => formatReadableDate(i.eventDate)))].join(", ");
  return (
    <div className={cn("flex flex-col gap-3 border border-[#DEC292]/40 bg-[#DEC292]/[0.06] p-4 sm:flex-row sm:items-center sm:justify-between", className)} data-testid="bag-date-notice">
      <p className="flex items-start gap-2 text-[0.78rem] text-[#E8DCCB]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DEC292]" />
        <span>
          {off.length} rental{off.length === 1 ? " is" : "s are"} for {dates}, not your saved event date ({formatReadableDate(plan.eventDate)}).
        </span>
      </p>
      <button
        type="button"
        onClick={() => {
          retimeRentals(plan.eventDate);
          showToast(`Rentals moved to ${formatReadableDate(plan.eventDate)}. Availability is checked again at checkout.`);
        }}
        className="shrink-0 border border-[#C6A36A] px-4 py-2.5 text-[0.6rem] uppercase tracking-[0.2em] text-[#C6A36A] hover:bg-[#C6A36A] hover:text-[#100D0D] cursor-pointer"
      >
        Move to {formatReadableDate(plan.eventDate)}
      </button>
    </div>
  );
}

/**
 * Bag / checkout: the event date the customer already chose for their rentals,
 * shown read-only (it was entered on the product, lookbook or select page).
 */
export function BagEventDate({ cart, className }: { cart: CartItem[]; className?: string }) {
  const dates = [...new Set(cart.filter((i) => i.mode !== "BUY" && i.eventDate).map((i) => i.eventDate))].sort();
  if (dates.length === 0) return null;
  return (
    <p
      data-testid="bag-event-date"
      className={cn("inline-flex items-center gap-2 border border-[#C6A36A]/40 px-4 py-2.5 text-[0.78rem] text-[#F6F0E8]", className)}
    >
      <CalendarDays className="h-3.5 w-3.5 text-[#C6A36A]" />
      {dates.length === 1 ? "Your event" : "Your events"}: {dates.map((d) => formatReadableDate(d)).join(" · ")}
    </p>
  );
}

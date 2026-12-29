"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { Audience, RentalDuration } from "@/lib/types";
import { cn, formatReadableDate } from "@/lib/format";
import { minEventDate, saveEventPlan, useEventPlan } from "@/lib/event-plan";
import { MarketFilters } from "@/lib/marketplace";

interface DiscoveryModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: Partial<MarketFilters>) => void;
  cities: string[];
  occasions: string[];
}

/** What the shopper picks in the last step, mapped onto the category tree */
const LOOKS: { label: string; department: string; subcategory: string }[] = [
  { label: "Lehenga", department: "women", subcategory: "bridal-lehengas" },
  { label: "Saree", department: "women", subcategory: "sarees" },
  { label: "Gown", department: "women", subcategory: "gowns" },
  { label: "Sherwani", department: "men", subcategory: "sherwanis" },
  { label: "Jewellery", department: "jewellery", subcategory: "ALL" },
  { label: "Accessories", department: "accessories", subcategory: "ALL" },
];

const WHO: { value: Audience; label: string; note: string }[] = [
  { value: "BRIDE", label: "Bride", note: "Lehengas, sarees and bridal jewellery" },
  { value: "GROOM", label: "Groom", note: "Sherwanis, Jodhpuris and tuxedos" },
  { value: "GUEST", label: "Wedding Guest", note: "Anarkalis, sarees, clutches and more" },
];

const STEPS = ["Who are you shopping for?", "Where is the celebration?", "Which occasion?", "When is the celebration?", "What are you looking for?"];

export function DiscoveryModal({ open, onClose, onApply, cities, occasions }: DiscoveryModalProps) {
  const [step, setStep] = useState(0);
  const [who, setWho] = useState<Audience | "ALL">("ALL");
  const [city, setCity] = useState("ALL");
  const [occasion, setOccasion] = useState("ALL");
  const [look, setLook] = useState<string>("ALL");
  const { plan } = useEventPlan();
  const min = minEventDate();
  const [date, setDate] = useState(plan && plan.eventDate >= min ? plan.eventDate : "");
  const [days, setDays] = useState<RentalDuration>(plan?.durationDays ?? 3);
  const [dateError, setDateError] = useState("");
  /** Only a date the shopper confirmed with "Use this date" is saved */
  const [dateConfirmed, setDateConfirmed] = useState(false);

  const finish = (lookLabel = look) => {
    const picked = LOOKS.find((l) => l.label === lookLabel);
    // Saved once here, then reused on product pages, the Lookbook, bag and checkout
    if (dateConfirmed && date && date >= min) saveEventPlan({ eventDate: date, durationDays: days });
    onApply({
      audience: who,
      city,
      occasion,
      department: picked?.department ?? "ALL",
      subcategory: picked?.subcategory ?? "ALL",
    });
    setStep(0);
  };

  const option = (active: boolean) =>
    cn(
      "w-full border px-5 py-4 text-left transition-colors cursor-pointer",
      active ? "border-[#100D0D] bg-[#100D0D] text-[#F6F0E8]" : "border-[#100D0D]/15 text-[#100D0D] hover:border-[#431A28]"
    );

  const next = () => {
    if (step === 3) setDateConfirmed(false);
    return step < STEPS.length - 1 ? setStep(step + 1) : finish();
  };

  const confirmDate = () => {
    if (!date) return setDateError("Choose a date, or skip this step.");
    if (date < min) return setDateError(`Rentals need at least 3 days for delivery. Choose ${formatReadableDate(min)} or later.`);
    setDateError("");
    setDateConfirmed(true);
    setStep(4);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#100D0D]/80 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Personalise your edit"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden border border-[#C6A36A]/40 bg-[#F6F0E8] text-[#100D0D] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 px-7 pt-7 md:px-10 md:pt-10">
              <div>
                <p className="eyebrow text-[#431A28]">
                  Personalise · <span className="font-numeral">{step + 1}</span> of <span className="font-numeral">{STEPS.length}</span>
                </p>
                <h2 className="mt-2 font-editorial text-3xl leading-tight md:text-4xl">{STEPS[step]}</h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#100D0D]/85 text-[#F6F0E8] hover:bg-[#431A28] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mx-7 mt-5 h-px bg-[#100D0D]/10 md:mx-10">
              <div className="h-px bg-[#431A28] transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
            </div>

            <div className="flex-1 overflow-y-auto px-7 py-6 md:px-10">
              {step === 0 && (
                <div className="space-y-2.5">
                  {WHO.map((w) => (
                    <button key={w.value} type="button" onClick={() => { setWho(w.value); setStep(1); }} className={option(who === w.value)}>
                      <span className="block font-editorial text-2xl leading-tight">{w.label}</span>
                      <span className={cn("block text-xs font-light", who === w.value ? "text-[#F6F0E8]/75" : "text-[#635B55]")}>{w.note}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 1 && (
                <div className="grid grid-cols-2 gap-2.5">
                  {["ALL", ...cities].map((c) => (
                    <button key={c} type="button" onClick={() => { setCity(c); setStep(2); }} className={option(city === c)}>
                      <span className="text-sm">{c === "ALL" ? "Anywhere in India" : c}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-2 gap-2.5">
                  {["ALL", ...occasions].map((o) => (
                    <button key={o} type="button" onClick={() => { setOccasion(o); setStep(3); }} className={option(occasion === o)}>
                      <span className="text-sm">{o === "ALL" ? "Any occasion" : o}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <p className="text-sm font-light text-[#635B55]">
                    We&apos;ll use it on every piece you rent, in your Lookbook, bag and checkout. You can change it any time.
                  </p>
                  <div className="space-y-1.5">
                    <label htmlFor="disc-date" className="text-[0.62rem] uppercase tracking-[0.22em] text-[#431A28]">
                      Event date
                    </label>
                    <input
                      id="disc-date"
                      type="date"
                      min={min}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setDateError("");
                      }}
                      className="w-full border border-[#100D0D]/20 bg-white/60 px-4 py-3 text-sm text-[#100D0D] focus:border-[#431A28] focus:outline-none"
                    />
                    {dateError && (
                      <p role="alert" className="text-xs text-[#9b2c2c]">
                        {dateError}
                      </p>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2.5" role="group" aria-label="Rental length">
                    {([3, 5, 7] as RentalDuration[]).map((d) => (
                      <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)} className={option(days === d)}>
                        <span className="text-sm">{d} days</span>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={confirmDate}
                    className="w-full bg-[#431A28] py-3.5 text-[0.62rem] uppercase tracking-[0.22em] text-[#F6F0E8] hover:bg-[#100D0D] cursor-pointer"
                  >
                    Use this date
                  </button>
                </div>
              )}

              {step === 4 && (
                <div className="grid grid-cols-2 gap-2.5">
                  {[...LOOKS.map((l) => l.label), "ALL"].map((l) => (
                    <button key={l} type="button" onClick={() => { setLook(l); finish(l); }} className={option(look === l)}>
                      <span className="text-sm">{l === "ALL" ? "Show me everything" : l}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#100D0D]/10 px-7 py-5 md:px-10">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep(step - 1)}
                  className="inline-flex items-center gap-2 text-[0.62rem] uppercase tracking-[0.22em] text-[#635B55] hover:text-[#100D0D] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
              ) : (
                <button type="button" onClick={onClose} className="text-[0.62rem] uppercase tracking-[0.22em] text-[#635B55] hover:text-[#100D0D] cursor-pointer">
                  Skip &amp; browse all
                </button>
              )}
              <button
                type="button"
                onClick={next}
                className="inline-flex items-center gap-2 bg-[#100D0D] px-6 py-3 text-[0.62rem] uppercase tracking-[0.22em] text-[#F6F0E8] hover:bg-[#431A28] cursor-pointer"
              >
                {step < STEPS.length - 1 ? "Skip this step" : "Show my edit"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

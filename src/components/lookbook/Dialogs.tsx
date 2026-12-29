"use client";

import React, { useState } from "react";
import { Look, Lookbook } from "@/lib/types";
import { formatReadableDate } from "@/lib/format";
import { minEventDate, useEventPlan } from "@/lib/event-plan";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { Field, inputCls, primaryBtn, secondaryBtn } from "@/components/account/ui";
import { Modal } from "./Modal";

export const OCCASION_SUGGESTIONS = ["Wedding week", "Wedding", "Engagement", "Sangeet", "Mehendi", "Haldi", "Reception", "Party", "Festive", "Cocktail evening"];
export const NAME_EXAMPLES = ["My Wedding Look", "Reception Look", "Engagement Look", "Sangeet Look", "Groom Collection"];

function Footer({ onCancel, submit, form }: { onCancel: () => void; submit: string; form: string }) {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <button type="button" onClick={onCancel} className={secondaryBtn}>
        Cancel
      </button>
      <button type="submit" form={form} className={primaryBtn}>
        {submit}
      </button>
    </div>
  );
}

/** Create a lookbook, or rename one (name + optional occasion) */
export function LookbookNameDialog({
  open,
  onClose,
  book,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  book?: Lookbook;
  onCreated?: (ids: { lookbookId: string; lookId: string }) => void;
}) {
  const { createLookbook, updateLookbook } = useLookbooks();
  if (!open) return null;
  return <LookbookNameInner onClose={onClose} book={book} onCreated={onCreated} create={createLookbook} update={updateLookbook} />;
}

function LookbookNameInner({
  onClose,
  book,
  onCreated,
  create,
  update,
}: {
  onClose: () => void;
  book?: Lookbook;
  onCreated?: (ids: { lookbookId: string; lookId: string }) => void;
  create: ReturnType<typeof useLookbooks>["createLookbook"];
  update: ReturnType<typeof useLookbooks>["updateLookbook"];
}) {
  const { plan, expired } = useEventPlan();
  const min = minEventDate();
  const [name, setName] = useState(book?.name ?? "");
  const [occasion, setOccasion] = useState(book?.occasion ?? "");
  const [notes, setNotes] = useState(book?.notes ?? "");
  const [eventDate, setEventDate] = useState(!book && plan && !expired ? plan.eventDate : "");
  const [error, setError] = useState("");
  const [dateError, setDateError] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Give your lookbook a name, for example “My Wedding Look”.");
      return;
    }
    if (!book && eventDate && eventDate < min) {
      setDateError(`Rentals need at least 3 days for delivery. Choose ${formatReadableDate(min)} or later.`);
      return;
    }
    if (book) {
      update(book.id, { name: name.trim().slice(0, 60), occasion: occasion.trim().slice(0, 40) || undefined, notes: notes.trim().slice(0, 500) || undefined });
      onClose();
    } else {
      const ids = create(
        name.trim().slice(0, 60),
        occasion.trim().slice(0, 40),
        eventDate ? { eventDate, durationDays: plan && !expired ? plan.durationDays : 3 } : undefined,
        notes.trim().slice(0, 500)
      );
      onClose();
      onCreated?.(ids);
    }
  };
  return (
    <Modal open onClose={onClose} eyebrow="Lookbook" title={book ? "Edit lookbook" : "New lookbook"} footer={<Footer onCancel={onClose} submit={book ? "Save" : "Create lookbook"} form="lookbook-name-form" />}>
      <form id="lookbook-name-form" onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Name" htmlFor="lb-name" error={error}>
          <input id="lb-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={inputCls} placeholder="My Wedding Look" />
        </Field>
        {!book && (
          <div className="flex flex-wrap gap-2" aria-label="Example names">
            {NAME_EXAMPLES.map((n) => (
              <button key={n} type="button" onClick={() => setName(n)} className="border border-[#F6F0E8]/15 px-3 py-1.5 text-[0.62rem] uppercase tracking-[0.14em] text-[#BFB5A7] hover:border-[#C6A36A] hover:text-[#C6A36A] cursor-pointer">
                {n}
              </button>
            ))}
          </div>
        )}
        <Field label="Occasion (optional)" htmlFor="lb-occasion">
          <input id="lb-occasion" list="lb-occasions" value={occasion} onChange={(e) => setOccasion(e.target.value)} maxLength={40} className={inputCls} placeholder="Wedding" />
          <datalist id="lb-occasions">
            {OCCASION_SUGGESTIONS.map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
        </Field>
        {!book && (
          <Field label="Event date (optional)" htmlFor="lb-date" error={dateError}>
            <input
              id="lb-date"
              type="date"
              min={min}
              value={eventDate}
              onChange={(e) => {
                setEventDate(e.target.value);
                setDateError("");
              }}
              className={`${inputCls} [color-scheme:dark]`}
            />
            {plan && !expired && eventDate === plan.eventDate && <p className="text-[0.68rem] text-[#C6A36A]">Your saved event date. Change it for this lookbook if needed.</p>}
          </Field>
        )}
        <Field label="Notes (optional)" htmlFor="lb-notes">
          <textarea id="lb-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={500} className={inputCls} placeholder="Venue, colour theme, who it's for…" />
        </Field>
      </form>
    </Modal>
  );
}

export function LookNameDialog({ open, onClose, bookId, look }: { open: boolean; onClose: () => void; bookId: string; look: Look }) {
  const { updateLook } = useLookbooks();
  if (!open) return null;
  return <LookNameInner onClose={onClose} onSave={(name) => updateLook(bookId, look.id, { name })} initial={look.name} />;
}

function LookNameInner({ onClose, onSave, initial }: { onClose: () => void; onSave: (name: string) => void; initial: string }) {
  const [name, setName] = useState(initial);
  const [error, setError] = useState("");
  return (
    <Modal open onClose={onClose} eyebrow="Look" title="Rename look" footer={<Footer onCancel={onClose} submit="Save" form="look-name-form" />}>
      <form
        id="look-name-form"
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) {
            setError("Please enter a name.");
            return;
          }
          onSave(name.trim().slice(0, 50));
          onClose();
        }}
      >
        <Field label="Look name" htmlFor="look-name" error={error}>
          <input id="look-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={50} className={inputCls} placeholder="Emerald Reception" />
        </Field>
      </form>
    </Modal>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  title,
  body,
  confirm,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  body: string;
  confirm: string;
  onConfirm: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className={secondaryBtn}>
            Keep it
          </button>
          <button type="button" onClick={onConfirm} className="inline-flex items-center justify-center gap-2 bg-[#431A28] px-7 py-3.5 text-[0.68rem] font-medium uppercase tracking-[0.24em] text-[#F6F0E8] hover:bg-[#5a2336] cursor-pointer">
            {confirm}
          </button>
        </div>
      }
    >
      <p className="text-sm font-light leading-relaxed text-[#CFC6B8]">{body}</p>
    </Modal>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LookRequest } from "@/lib/types";
import { cn, formatReadableDate } from "@/lib/format";
import { useApp } from "@/components/providers/AppProvider";
import { useLookbooks } from "@/components/providers/LookbookProvider";
import { panelCls, primaryBtn } from "@/components/account/ui";
import { LoadingFrame, LookbookFrame } from "./LookbookFrame";
import { ConfirmDialog } from "./Dialogs";
import { REQUEST_FORMATS } from "./RequestDialog";

const STATUS: Record<LookRequest["status"], { label: string; cls: string }> = {
  REQUESTED: { label: "Requested · awaiting confirmation", cls: "border-[#DEC292]/50 text-[#DEC292]" },
  CONFIRMED: { label: "Confirmed", cls: "border-[#C6A36A] text-[#C6A36A]" },
  COMPLETED: { label: "Completed", cls: "border-[#F6F0E8]/30 text-[#BFB5A7]" },
  CANCELLED: { label: "Cancelled", cls: "border-[#F6F0E8]/20 text-[#BFB5A7]" },
};

export function RequestsClient() {
  const { showToast } = useApp();
  const { ready, requests, lookbooks, cancelRequest } = useLookbooks();
  const [cancelling, setCancelling] = useState<LookRequest | null>(null);
  if (!ready) return <LoadingFrame />;

  return (
    <LookbookFrame
      title={
        <>
          Styling <span className="italic text-[#DEC292]">Requests</span>
        </>
      }
      intro="Optional appointments with an AmazeCloset stylist for a look. A request books nothing and reserves no pieces; the styling desk confirms a time with you."
    >
      {requests.length === 0 ? (
        <div className={cn(panelCls, "px-6 py-12 text-center")}>
          <p className="text-sm font-light text-[#BFB5A7]">No requests yet. Open a look and choose “Request a styling appointment”.</p>
          <Link href="/lookbook" className={cn(primaryBtn, "mt-6")}>
            My Lookbooks
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {requests.map((r) => {
            const s = STATUS[r.status];
            const bookExists = lookbooks.some((b) => b.id === r.lookbookId && b.looks.some((l) => l.id === r.lookId));
            return (
              <li key={r.id} className={cn(panelCls, "p-5 md:p-6")} data-testid="look-request">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                  <div>
                    <p className="font-numeral text-[0.72rem] text-[#BFB5A7]">{r.requestRef}</p>
                    <h2 className="font-editorial text-2xl">{r.lookName}</h2>
                    <p className="text-[0.75rem] text-[#BFB5A7]">{r.lookbookName}</p>
                  </div>
                  <span className={cn("self-start border px-3 py-1 text-[0.58rem] uppercase tracking-[0.18em]", s.cls)}>{s.label}</span>
                </div>
                <dl className="mt-4 grid grid-cols-1 gap-3 text-[0.8rem] sm:grid-cols-3">
                  <div>
                    <dt className="text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">Format</dt>
                    <dd>{REQUEST_FORMATS[r.format]}</dd>
                  </div>
                  <div>
                    <dt className="text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">Preferred time</dt>
                    <dd>
                      {formatReadableDate(r.preferredDate)}, {r.preferredWindow}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.58rem] uppercase tracking-[0.2em] text-[#C6A36A]">City</dt>
                    <dd>{r.city}</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[0.75rem] text-[#BFB5A7]">
                  {r.pieces.length} piece{r.pieces.length === 1 ? "" : "s"}: {r.pieces.map((p) => `${p.name}${p.owned ? " (owned)" : ""}`).join(", ")}
                </p>
                <div className="mt-4 flex flex-wrap gap-5 text-[0.62rem] uppercase tracking-[0.2em]">
                  {bookExists && (
                    <Link href={`/lookbook/${r.lookbookId}?look=${r.lookId}`} className="text-[#C6A36A] hover:text-[#DEC292]">
                      Open look
                    </Link>
                  )}
                  {r.status === "REQUESTED" && (
                    <button type="button" onClick={() => setCancelling(r)} className="text-[#BFB5A7] hover:text-red-300 cursor-pointer">
                      Cancel request
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        open={!!cancelling}
        onClose={() => setCancelling(null)}
        title="Cancel this request?"
        body={cancelling ? `Request ${cancelling.requestRef} for “${cancelling.lookName}” will be marked as cancelled.` : ""}
        confirm="Cancel request"
        onConfirm={() => {
          if (cancelling) cancelRequest(cancelling.id);
          setCancelling(null);
          showToast("Request cancelled.");
        }}
      />
    </LookbookFrame>
  );
}

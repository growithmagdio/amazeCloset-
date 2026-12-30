"use client";

import React, { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { CustomerOrder } from "@/lib/types";
import { buildInvoice, downloadInvoicePdf } from "@/lib/invoice";
import { cn, formatINR, formatReadableDate } from "@/lib/format";
import { panelCls, primaryBtn } from "@/components/account/ui";
import { useApp } from "@/components/providers/AppProvider";

/** The invoice that is generated automatically once the (demo) payment succeeds */
export function InvoicePanel({ order, className }: { order: CustomerOrder; className?: string }) {
  const [busy, setBusy] = useState(false);
  const { showToast } = useApp();
  if (order.paymentStatus !== "PAID") return null;
  const inv = buildInvoice(order);

  const download = async () => {
    setBusy(true);
    try {
      const n = await downloadInvoicePdf(order);
      showToast(`Invoice ${n} downloaded.`, "gold");
    } catch {
      showToast("The invoice could not be created. Please try again.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={cn(panelCls, "p-6 md:p-9 space-y-5", className)} data-testid="invoice-panel">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#C6A36A]/50 text-[#C6A36A]">
            <FileText className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-editorial text-2xl">Invoice</h2>
            <p className="text-[0.72rem] text-[#BFB5A7]">
              Generated automatically ·{" "}
              <span className="font-numeral text-[#C6A36A]" data-testid="invoice-number">
                {inv.number}
              </span>{" "}
              · {formatReadableDate(inv.issuedAt.slice(0, 10))}
            </p>
          </div>
        </div>
        <button type="button" onClick={download} disabled={busy} className={primaryBtn} data-testid="download-invoice">
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />} Download invoice (PDF)
        </button>
      </div>

      <div className="border border-[#F6F0E8]/10">
        <ul className="divide-y divide-[#F6F0E8]/8 text-xs">
          {inv.lines.map((l, i) => (
            <li key={i} className="flex justify-between gap-4 px-4 py-3">
              <span className="min-w-0">
                <span className="block text-[#F6F0E8]">{l.description}</span>
                <span className="text-[0.66rem] text-[#BFB5A7]">{l.detail}</span>
              </span>
              <span className="shrink-0 font-numeral text-[#F6F0E8]">{formatINR(l.amount)}</span>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-[#F6F0E8]/10 bg-[#100D0D] px-4 py-4 text-xs">
          <div className="flex justify-between text-[#BFB5A7]">
            <dt>Total charges</dt>
            <dd className="font-numeral text-[#F6F0E8]">{formatINR(inv.chargesTotal)}</dd>
          </div>
          {inv.deposits > 0 && (
            <div className="flex justify-between text-[#BFB5A7]">
              <dt>Refundable security deposit</dt>
              <dd className="font-numeral text-[#F6F0E8]">{formatINR(inv.deposits)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-[#F6F0E8]/10 pt-2 text-sm">
            <dt className="text-[#F6F0E8]">Amount paid</dt>
            <dd className="font-numeral text-[#C6A36A]">{formatINR(inv.totalPaid)}</dd>
          </div>
        </dl>
      </div>
      <p className="text-[0.66rem] text-[#BFB5A7]">
        {inv.method ? `${inv.method} · ` : ""}
        {inv.txnRef ?? ""} · Demo invoice: the payment was simulated, so this is not a tax invoice.
      </p>
    </section>
  );
}

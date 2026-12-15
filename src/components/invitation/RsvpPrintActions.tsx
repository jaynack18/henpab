"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Printer } from "lucide-react";

interface RsvpPrintActionsProps {
  autoPrint?: boolean;
  documentTitle: string;
  backHref: string;
  csvHref: string;
}

export function RsvpPrintActions({
  autoPrint = false,
  documentTitle,
  backHref,
  csvHref,
}: RsvpPrintActionsProps) {
  const printedRef = useRef(false);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = documentTitle;

    if (!autoPrint || printedRef.current) {
      return () => {
        document.title = prevTitle;
      };
    }

    printedRef.current = true;
    let cancelled = false;

    const triggerPrint = () => {
      if (cancelled) return;
      window.setTimeout(() => {
        if (!cancelled) window.print();
      }, 280);
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(triggerPrint).catch(triggerPrint);
    } else {
      triggerPrint();
    }

    return () => {
      cancelled = true;
      document.title = prevTitle;
    };
  }, [autoPrint, documentTitle]);

  return (
    <div className="print:hidden sticky top-0 z-20 border-b border-stone-200 bg-white/95 px-6 py-3.5 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:border-stone-500 hover:text-stone-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>กลับหน้ารายการ RSVP</span>
          </Link>
          <span className="text-xs text-stone-500">
            เลือกปลายทางเป็น &ldquo;Save as PDF / บันทึกเป็น PDF&rdquo; ในหน้าต่างพิมพ์
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={csvHref}
            className="inline-flex items-center gap-1.5 border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:border-stone-500 hover:text-stone-900"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV (Excel)</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-stone-900 px-4 py-2 text-xs font-medium text-white transition hover:bg-stone-800"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>บันทึกเป็น PDF / พิมพ์</span>
          </button>
        </div>
      </div>
    </div>
  );
}

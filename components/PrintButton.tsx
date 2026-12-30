"use client";

import { PrinterIcon } from "@/components/Icons";

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="btn btn--secondary btn--sm"
    >
      <PrinterIcon />
      Print resume
    </button>
  );
}

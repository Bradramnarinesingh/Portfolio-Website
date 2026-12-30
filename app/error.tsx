"use client";

import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="main-content" className="container py-24 sm:py-32">
      <div className="panel max-w-xl p-8 space-y-4">
        <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--status-danger)]">
          Application Error
        </p>
        <h1 className="m-0 text-2xl font-semibold text-[var(--text-primary)]">
          Something went wrong while rendering this view.
        </h1>
        <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
          You can retry rendering the page or return to the portfolio homepage.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn--primary btn--sm">
            Try again
          </button>
          <Link href="/" className="btn btn--secondary btn--sm">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}

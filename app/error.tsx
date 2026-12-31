"use client";

import { ReportLink as Link } from "@/components/ReportMotion";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main-content"
      className="section-inner"
      style={{
        paddingTop: "calc(var(--nav-total) + 6rem)",
        paddingBottom: "8rem",
      }}
    >
      <div className="panel max-w-xl p-8 space-y-4">
        <p className="m-0 font-mono text-xs uppercase tracking-wider text-[var(--status-danger)]">
          Application Error
        </p>
        <h1 className="m-0 text-2xl font-semibold text-[var(--text-primary)]">
          Something went wrong while rendering this view.
        </h1>
        <p className="m-0 text-sm leading-relaxed text-[var(--text-secondary)]">
          You can retry the request or return to the homepage.
        </p>
        <div className="pt-2 flex flex-wrap gap-3">
          <button type="button" onClick={() => reset()} className="btn btn--primary btn--sm">
            Try again
          </button>
          <Link href="/" className="btn btn--ghost btn--sm">
            Return home
          </Link>
        </div>
      </div>
    </main>
  );
}

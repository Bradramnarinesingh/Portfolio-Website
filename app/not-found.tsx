import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ArrowLeftIcon } from "@/components/Icons";

export default function NotFound() {
  return (
    <>
      <Navigation />
      <main id="main-content" className="container py-24 sm:py-32">
        <div className="max-w-xl space-y-5">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)]">
            404 · Page Not Found
          </p>
          <h1 className="m-0 text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            That route does not exist.
          </h1>
          <p className="m-0 text-base leading-relaxed text-[var(--text-secondary)]">
            The page you requested may have been moved during the portfolio redesign, or the URL
            might contain a typo.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link href="/" className="btn btn--primary">
              <ArrowLeftIcon />
              Back to home
            </Link>
            <Link href="/#work" className="btn btn--secondary">
              View selected work
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

import { ReportLink as Link } from "@/components/ReportMotion";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Navigation />
      <main
        id="main-content"
        className="section-inner"
        style={{
          paddingTop: "calc(var(--nav-total) + 6rem)",
          paddingBottom: "8rem",
        }}
      >
        <div className="max-w-xl space-y-5">
          <p className="section-label m-0">404 · Page Not Found</p>
          <h1 className="m-0 text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--text-primary)]">
            That route does not exist.
          </h1>
          <p className="m-0 text-base leading-relaxed text-[var(--text-secondary)]">
            The page you requested may have moved or the address may contain a typo.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link href="/" className="btn-ghost hero-cta-primary">
              <span aria-hidden="true">←</span> Back to home
            </Link>
            <Link href="/#work" className="btn-ghost">
              Selected Work
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

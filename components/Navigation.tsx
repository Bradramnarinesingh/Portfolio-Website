"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/content/portfolio";
import { CloseIcon, MenuIcon } from "@/components/Icons";

const NAV_ITEMS = [
  { label: "Selected Work", href: "/#work" },
  { label: "Experience", href: "/#experience" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function Navigation() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="container site-header__inner">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="inline-flex items-center gap-2.5 no-underline group"
          aria-label={`${siteConfig.name} — Home`}
        >
          <span
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-white/15 bg-[var(--surface)] font-mono text-xs font-semibold tracking-wider text-[var(--accent)] transition-colors group-hover:border-[var(--border-accent)]"
            aria-hidden="true"
          >
            {siteConfig.monogram}
          </span>
          <span className="text-sm font-semibold tracking-tight text-[var(--text-primary)]">
            {siteConfig.name}
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm text-[var(--text-secondary)] no-underline transition-colors hover:text-[var(--text-primary)]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={siteConfig.links.resumePage}
            aria-current={pathname === "/resume" ? "page" : undefined}
            className="btn btn--secondary btn--sm"
          >
            Resume
          </Link>
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--text-primary)]"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden fixed inset-x-0 top-[var(--nav-height)] bottom-0 z-50 bg-[var(--bg)] border-t border-[var(--border)] px-5 py-6 overflow-y-auto"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-3 text-base font-medium text-[var(--text-primary)] no-underline hover:bg-[var(--surface)]"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-4 pt-4 border-t border-[var(--border)] flex flex-col gap-2.5">
              <Link
                href={siteConfig.links.resumePage}
                onClick={() => setMenuOpen(false)}
                className="btn btn--secondary w-full"
              >
                View Resume
              </Link>
              <a
                href={siteConfig.links.resumePdf}
                download
                onClick={() => setMenuOpen(false)}
                className="btn btn--primary w-full"
              >
                Download Resume PDF
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

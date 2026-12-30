import Link from "next/link";
import { siteConfig } from "@/content/portfolio";
import { ArrowUpRightIcon } from "@/components/Icons";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer border-t border-[var(--border)] bg-[var(--bg-subtle)] py-10">
      <div className="container flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="m-0 text-sm font-medium text-[var(--text-primary)]">
            {siteConfig.name}
          </p>
          <p className="m-0 text-xs text-[var(--text-muted)]">
            © {year} · {siteConfig.location} · Built with Next.js &amp; TypeScript
          </p>
        </div>

        <nav aria-label="Footer links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-secondary)]">
          <Link href="/#work" className="no-underline hover:text-[var(--text-primary)]">
            Selected Work
          </Link>
          <Link href={siteConfig.links.resumePage} className="no-underline hover:text-[var(--text-primary)]">
            Resume
          </Link>
          <a
            href={siteConfig.links.github}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 no-underline hover:text-[var(--text-primary)]"
          >
            GitHub
            <ArrowUpRightIcon width="12" height="12" />
          </a>
          <a
            href={siteConfig.links.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 no-underline hover:text-[var(--text-primary)]"
          >
            LinkedIn
            <ArrowUpRightIcon width="12" height="12" />
          </a>
          <a
            href={siteConfig.links.portfolioRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[var(--text-muted)] no-underline hover:text-[var(--text-primary)]"
          >
            Portfolio Source
            <ArrowUpRightIcon width="12" height="12" />
          </a>
        </nav>
      </div>
    </footer>
  );
}

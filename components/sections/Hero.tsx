import Link from "next/link";
import { siteConfig } from "@/content/portfolio";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";
import {
  ArrowRightIcon,
  DownloadIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from "@/components/Icons";

export function Hero() {
  return (
    <section id="home" className="section section--hero" aria-labelledby="hero-heading">
      <div className="container">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--accent)] mb-3">
            {siteConfig.role}
          </p>

          <h1
            id="hero-heading"
            className="m-0 text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--text-primary)]"
          >
            {siteConfig.name}
          </h1>

          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] max-w-[60ch]">
            {siteConfig.heroIntro}
          </p>

          {/* Scannable academic & availability metadata */}
          <dl className="mt-6 border-y border-[var(--border)] py-4">
            <ResponsiveGrid id="hero-meta-grid" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <ResponsiveItem>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Education
                </dt>
                <dd className="m-0 mt-1 text-sm text-[var(--text-primary)]">
                  {siteConfig.university} · {siteConfig.expectedGraduation}
                </dd>
              </ResponsiveItem>
              <ResponsiveItem>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Availability
                </dt>
                <dd className="m-0 mt-1 text-sm text-[var(--text-primary)]">
                  2027 New Graduate Opportunities
                </dd>
              </ResponsiveItem>
              <ResponsiveItem>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Location
                </dt>
                <dd className="m-0 mt-1 text-sm text-[var(--text-primary)]">
                  Greater Toronto Area, ON
                </dd>
              </ResponsiveItem>
            </ResponsiveGrid>
          </dl>

          {/* Primary actions */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <a href="#work" className="btn btn--primary">
              Explore my work
              <ArrowRightIcon />
            </a>
            <a
              href={siteConfig.links.resumePdf}
              download
              className="btn btn--secondary"
            >
              <DownloadIcon />
              Download resume
            </a>
            <Link href={siteConfig.links.resumePage} className="btn btn--ghost">
              Web resume
            </Link>
          </div>

          {/* Direct contact & profile links */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-[var(--text-secondary)]">
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 no-underline hover:text-[var(--text-primary)] transition-colors"
            >
              <GitHubIcon />
              <span>GitHub</span>
            </a>
            <a
              href={siteConfig.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 no-underline hover:text-[var(--text-primary)] transition-colors"
            >
              <LinkedInIcon />
              <span>LinkedIn</span>
            </a>
            <a
              href={`mailto:${siteConfig.email}`}
              className="inline-flex items-center gap-2 no-underline hover:text-[var(--text-primary)] transition-colors"
            >
              <MailIcon />
              <span>{siteConfig.email}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { aboutCopy, siteConfig } from "@/content/portfolio";
import { ResponsiveGrid, ResponsiveItem } from "@/components/ResponsiveMotion";
import {
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  GitHubIcon,
  LinkedInIcon,
  MailIcon,
} from "@/components/Icons";

export function AboutContact() {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function handleCopyEmail() {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(siteConfig.email);
      } else {
        const temp = document.createElement("textarea");
        temp.value = siteConfig.email;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.appendChild(temp);
        temp.select();
        document.execCommand("copy");
        document.body.removeChild(temp);
      }
      setCopyError(false);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopyError(true);
      setCopied(false);
    }
  }

  return (
    <>
      {/* About section */}
      <section id="about" className="section" aria-labelledby="about-heading">
        <div className="container">
          <ResponsiveGrid id="about-split" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <ResponsiveItem className="lg:col-span-4">
              <span className="section-kicker">About</span>
              <h2 id="about-heading" className="section-heading">
                How I Approach Engineering
              </h2>
            </ResponsiveItem>

            <ResponsiveItem className="lg:col-span-8 space-y-4">
              <p className="m-0 text-lg leading-relaxed text-[var(--text-primary)] font-medium">
                {aboutCopy.lead}
              </p>
              {aboutCopy.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="m-0 text-base leading-relaxed text-[var(--text-secondary)]"
                >
                  {paragraph}
                </p>
              ))}
              <div className="pt-2">
                <p className="m-0 mb-2.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Target Roles (Spring 2027)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {siteConfig.targetRoles.map((role) => (
                    <span key={role} className="tech-tag">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </ResponsiveItem>
          </ResponsiveGrid>
        </div>
      </section>

      {/* Contact section */}
      <section id="contact" className="section" aria-labelledby="contact-heading">
        <div className="container">
          <div className="panel p-6 sm:p-10">
            <ResponsiveGrid id="contact-split" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <ResponsiveItem className="lg:col-span-7 space-y-4">
                <span className="section-kicker">Contact</span>
                <h2 id="contact-heading" className="section-heading">
                  Let&apos;s Talk About Engineering &amp; Data Roles
                </h2>
                <p className="m-0 text-base leading-relaxed text-[var(--text-secondary)] max-w-[54ch]">
                  I&apos;m graduating from the University of Toronto in Spring 2027 and looking for
                  Software Developer, Full-Stack, Data Engineering, Database, and Applied ML
                  opportunities in the Greater Toronto Area or remote.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a href={`mailto:${siteConfig.email}`} className="btn btn--primary">
                    <MailIcon />
                    {siteConfig.email}
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    className="btn btn--secondary"
                    aria-label="Copy email address to clipboard"
                  >
                    {copied ? <CheckIcon /> : <CopyIcon />}
                    {copied ? "Email copied" : "Copy email"}
                  </button>
                </div>

                <div
                  role="status"
                  aria-live="polite"
                  className="min-h-[1.25rem] font-mono text-xs"
                >
                  {copied && (
                    <span className="text-[var(--status-ok)]">
                      Copied {siteConfig.email} to your clipboard.
                    </span>
                  )}
                  {copyError && (
                    <span className="text-[var(--status-warn)]">
                      Clipboard access unavailable — you can select or click {siteConfig.email} directly.
                    </span>
                  )}
                </div>
              </ResponsiveItem>

              <ResponsiveItem className="lg:col-span-5 flex flex-col gap-2.5">
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] no-underline transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <GitHubIcon />
                    GitHub · Bradramnarinesingh
                  </span>
                  <ArrowUpRightIcon className="text-[var(--text-muted)]" />
                </a>

                <a
                  href={siteConfig.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] no-underline transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <LinkedInIcon />
                    LinkedIn · brad-ramnarinesingh
                  </span>
                  <ArrowUpRightIcon className="text-[var(--text-muted)]" />
                </a>

                <a
                  href={siteConfig.links.resumePdf}
                  download
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text-primary)] no-underline transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <DownloadIcon />
                    Download Resume (PDF)
                  </span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">1 page</span>
                </a>

                <Link
                  href={siteConfig.links.resumePage}
                  className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-4 py-3 text-sm text-[var(--text-secondary)] no-underline transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                >
                  <span>Print-friendly web resume</span>
                  <span className="font-mono text-xs text-[var(--text-muted)]">/resume</span>
                </Link>
              </ResponsiveItem>
            </ResponsiveGrid>
          </div>
        </div>
      </section>
    </>
  );
}

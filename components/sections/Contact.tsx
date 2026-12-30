"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { siteConfig } from "@/content/portfolio";
import { useMobileLayout } from "@/lib/useMobileLayout";
import { revealViewport, viewportFade } from "@/lib/viewportMotion";
import { RevealSweep } from "@/components/RevealSweep";

export function Contact() {
  const isMobile = useMobileLayout();
  const [copied, setCopied] = useState(false);

  const labelEnter = viewportFade(isMobile, { y: 16, duration: 0.55, blur: 8 });
  const titleEnter = viewportFade(isMobile, {
    y: 22,
    duration: 0.65,
    delay: 0.05,
    blur: 10,
    blurDuration: 0.38,
  });
  const bodyEnter = viewportFade(isMobile, { y: 18, duration: 0.6, delay: 0.12, blur: 6 });
  const listEnter = viewportFade(isMobile, { y: 18, duration: 0.6, delay: 0.18, blur: 6 });

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(siteConfig.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      // Clipboard API unavailable; mailto link remains directly usable
    }
  }

  return (
    <section
      id="contact"
      aria-labelledby="contact-label"
      style={{ paddingTop: "7rem", paddingBottom: "7rem" }}
    >
      <div
        className="section-inner"
        style={{
          borderTop: "1px solid var(--border)",
          paddingTop: "4rem",
        }}
      >
        <div className="editorial-split">
          <motion.div {...labelEnter} viewport={revealViewport}>
            <span
              id="contact-label"
              className="section-label"
              style={{ position: "relative", overflow: "hidden" }}
            >
              Contact
              <RevealSweep delay={0.3} />
            </span>
          </motion.div>

          <div>
            <motion.h2
              {...titleEnter}
              viewport={revealViewport}
              style={{
                margin: "0 0 1.25rem",
                fontSize: "clamp(2rem, 5vw, 3.5rem)",
                fontWeight: 600,
                letterSpacing: "-0.035em",
                lineHeight: 1.05,
                color: "var(--text-primary)",
              }}
            >
              Get in
              <br />
              <span style={{ color: "var(--text-secondary)" }}>touch.</span>
            </motion.h2>

            <motion.p
              {...bodyEnter}
              viewport={revealViewport}
              style={{
                margin: "0 0 2.75rem",
                fontSize: "0.9375rem",
                color: "var(--text-secondary)",
                lineHeight: 1.8,
                maxWidth: "430px",
              }}
            >
              Graduating in Spring 2027 and open to software, data, and applied ML roles. If you
              are building something interesting, I&apos;d be glad to hear from you.
            </motion.p>

            <motion.div
              {...listEnter}
              viewport={revealViewport}
              style={{
                display: "flex",
                flexDirection: "column",
                maxWidth: "520px",
              }}
            >
              <div className="contact-row" style={{ paddingRight: 0 }}>
                <a
                  href={`mailto:${siteConfig.email}`}
                  style={{
                    textDecoration: "none",
                    color: "inherit",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.75rem",
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <span>Email</span>
                  <span
                    className="contact-row__meta truncate"
                    style={{ fontWeight: 400 }}
                  >
                    {siteConfig.email}
                  </span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  style={{
                    background: "none",
                    border: "none",
                    padding: "0.2rem 0.4rem",
                    cursor: "pointer",
                    fontFamily: "var(--font-geist-mono), monospace",
                    fontSize: "0.75rem",
                    color: copied ? "var(--status-ok)" : "var(--text-muted)",
                    transition: "color 0.2s ease",
                  }}
                >
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row"
              >
                <span>GitHub</span>
                <span className="contact-row__meta" aria-hidden="true">
                  ↗
                </span>
              </a>

              <a
                href={siteConfig.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row"
              >
                <span>LinkedIn</span>
                <span className="contact-row__meta" aria-hidden="true">
                  ↗
                </span>
              </a>

              <Link href={siteConfig.links.resumePage} className="contact-row">
                <span>Résumé</span>
                <span className="contact-row__meta" aria-hidden="true">
                  ↗
                </span>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

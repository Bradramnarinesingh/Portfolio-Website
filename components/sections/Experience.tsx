"use client";

import { ReportLink as Link } from "@/components/ReportMotion";
import { motion } from "framer-motion";
import {
  education,
  experienceList,
  siteConfig,
  skillGroups,
} from "@/content/portfolio";
import { useMobileLayout } from "@/lib/useMobileLayout";
import { DURATION, revealViewport, viewportFade } from "@/lib/motion";
import { useSectionHighlight } from "@/lib/sectionHighlight";
import { RevealSweep } from "@/components/RevealSweep";
import { SectionDestinationHighlight } from "@/components/SectionDestinationHighlight";

function EditorialRow({
  label,
  children,
  delay = 0,
  isMobile,
  isLast = false,
}: {
  label: string;
  children: React.ReactNode;
  delay?: number;
  isMobile: boolean;
  isLast?: boolean;
}) {
  const enter = viewportFade(isMobile, {
    y: 18,
    duration: DURATION.reveal,
    delay,
    blur: 8,
    blurDuration: DURATION.blur,
  });

  return (
    <motion.div
      {...enter}
      viewport={revealViewport}
      className={`editorial-split exp-row${isLast ? " exp-row--last" : ""}`}
    >
      <span className="section-label" style={{ paddingTop: "0.2rem" }}>
        {label}
      </span>
      <div>{children}</div>
    </motion.div>
  );
}

export function Experience() {
  const isMobile = useMobileLayout();
  const { active, pulseKey } = useSectionHighlight("experience");
  const headingEnter = viewportFade(isMobile, { y: 18, duration: DURATION.reveal, blur: 8 });

  return (
    <section
      id="experience"
      aria-labelledby="experience-label"
      className="home-section"
      data-highlighted={String(active)}
    >
      <div className="section-inner" style={{ position: "relative" }}>

        <motion.div
          {...headingEnter}
          viewport={revealViewport}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "1.25rem",
            marginBottom: "1.25rem",
          }}
        >
          <span
            id="experience-label"
            className="section-label"
            data-highlighted={String(active)}
            style={{ position: "relative" }}
          >
            Experience
            <span className="label-sweep"><RevealSweep delay={0.3} /></span>
            <SectionDestinationHighlight active={active} pulseKey={pulseKey} />
          </span>
          <div className="hairline-divider" style={{ flex: 1 }} />
          <Link
            href={siteConfig.links.resumePage}
            className="link-arrow"
            style={{
              fontFamily: "var(--font-geist-mono), monospace",
              fontSize: "0.6875rem",
              letterSpacing: "0.06em",
            }}
          >
            Full résumé <span aria-hidden="true">↗</span>
          </Link>
        </motion.div>

        {/* Work Experience */}
        {experienceList.map((job, i) => (
          <EditorialRow
            key={job.company}
            label={i === 0 ? "Work" : ""}
            delay={0.04 + i * 0.05}
            isMobile={isMobile}
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 mb-3.5">
              <div className="min-w-0">
                <h2
                  style={{
                    margin: "0 0 0.2rem",
                    fontSize: "1rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {job.company}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.875rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  {job.role} ·{" "}
                  <span style={{ color: "var(--text-muted)" }}>{job.location}</span>
                </p>
              </div>
              <span
                className="shrink-0"
                style={{
                  fontFamily: "var(--font-geist-mono), monospace",
                  fontSize: "0.75rem",
                  color: "var(--text-muted)",
                  whiteSpace: "nowrap",
                }}
              >
                {job.period}
              </span>
            </div>

            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "flex",
                flexDirection: "column",
                gap: "0.55rem",
                maxWidth: "640px",
              }}
            >
              {job.homepageHighlights.map((bullet) => (
                <li
                  key={bullet}
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--text-secondary)",
                    lineHeight: 1.7,
                    display: "flex",
                    gap: "0.65rem",
                  }}
                >
                  <span
                    aria-hidden="true"
                    style={{
                      color: "var(--text-muted)",
                      marginTop: "0.52rem",
                      flexShrink: 0,
                      width: "4px",
                      height: "4px",
                      borderRadius: "50%",
                      background: "currentColor",
                    }}
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </EditorialRow>
        ))}

        {/* Education */}
        <EditorialRow label="Education" delay={0.12} isMobile={isMobile}>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 mb-2.5">
            <div className="min-w-0">
              <h2
                style={{
                  margin: "0 0 0.2rem",
                  fontSize: "1rem",
                  fontWeight: 600,
                  color: "var(--text-primary)",
                  letterSpacing: "-0.01em",
                }}
              >
                {education.institution}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.875rem",
                  color: "var(--text-secondary)",
                }}
              >
                {education.degree}
              </p>
            </div>
            <span
              className="shrink-0"
              style={{
                fontFamily: "var(--font-geist-mono), monospace",
                fontSize: "0.75rem",
                color: "var(--text-muted)",
                whiteSpace: "nowrap",
              }}
            >
              {education.expectedGraduation}
            </span>
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "0.8125rem",
              color: "var(--text-muted)",
              lineHeight: 1.7,
              maxWidth: "620px",
            }}
          >
            Coursework: {education.coursework.join(", ")}.
          </p>
        </EditorialRow>

        {/* Compact Skills */}
        <EditorialRow label="Skills" delay={0.16} isMobile={isMobile} isLast>
          <dl
            style={{
              margin: 0,
              display: "flex",
              flexDirection: "column",
              gap: "0.9rem",
            }}
          >
            {skillGroups.map((group) => (
              <div
                key={group.label}
                className="grid grid-cols-1 sm:grid-cols-[125px_1fr] gap-2 sm:gap-3 items-baseline"
              >
                <dt
                  style={{
                    fontFamily: "var(--font-geist-mono), monospace",
                    fontSize: "0.6875rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.09em",
                    color: "var(--text-muted)",
                  }}
                >
                  {group.label}
                </dt>
                <dd
                  style={{
                    margin: 0,
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "0.375rem",
                  }}
                >
                  {group.items.map((item) => (
                    <span key={item} className="tag">
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </EditorialRow>
      </div>
    </section>
  );
}

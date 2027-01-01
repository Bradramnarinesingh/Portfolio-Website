"use client";

import { useEffect, useRef, useState } from "react";
import { ReportLink } from "@/components/ReportMotion";

interface CaseStudyActionsProps {
  githubUrl?: string;
  repositoryLabel: string;
}

export function CaseStudyActions({ githubUrl, repositoryLabel }: CaseStudyActionsProps) {
  const slot = useRef<HTMLDivElement>(null);
  const [docked, setDocked] = useState(false);

  useEffect(() => {
    const target = slot.current;
    if (!target) return;
    const header = document.querySelector<HTMLElement>(".site-header");
    let observer: IntersectionObserver | undefined;

    const observe = () => {
      observer?.disconnect();
      // Dock only when the inline actions start to pass behind the fixed masthead.
      // The placeholder remains in-flow, so observing it never creates a scroll loop.
      const top = Math.ceil(header?.getBoundingClientRect().bottom ?? 0);
      observer = new IntersectionObserver(([entry]) => {
        setDocked(entry.boundingClientRect.height > 0 && entry.boundingClientRect.top < top);
      }, { rootMargin: `-${top}px 0px 0px 0px`, threshold: [0, 1] });
      observer.observe(target);
    };

    const resize = new ResizeObserver(observe);
    if (header) resize.observe(header);
    observe();
    return () => {
      observer?.disconnect();
      resize.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!docked) return;
    // React's retained routes clean up effects when hidden; avoid leaving report-only
    // support styles active on the homepage or résumé.
    const root = document.documentElement;
    root.dataset.caseStudyDock = "true";
    return () => { delete root.dataset.caseStudyDock; };
  }, [docked]);

  return (
    <div ref={slot} className="case-study-actions-slot no-print">
      <nav
        className="case-study-actions"
        aria-label="Project actions"
        data-docked={docked}
      >
        <ReportLink href="/#work" className="case-study-back">
          <span aria-hidden="true">←</span> Selected Work
        </ReportLink>
        {githubUrl && (
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="case-study-source"
          >
            {repositoryLabel} <span aria-hidden="true">↗</span>
          </a>
        )}
      </nav>
    </div>
  );
}

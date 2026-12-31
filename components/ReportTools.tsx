"use client";

import { useEffect, useRef, useState } from "react";
import type { ProjectSlug } from "@/content/portfolio";

const contents: Record<ProjectSlug, [string, string][]> = {
  "toronto-road-safety": [["map", "Map"], ["trends", "Trends"], ["rankings", "Rank shifts"],
    ["sql", "SQL"], ["validation", "Validation"], ["method", "Method & team"]],
  "inventory-management": [["sandbox", "Inventory"], ["import", "CSV import"], ["schema", "Schema"]],
  "news-credibility-classifier": [["pipeline-inspector", "Try a headline"], ["model", "Model"], ["evaluation", "Evaluation"]],
  "housing-price-prediction": [["explorer", "Explore prices"], ["modelling", "Modelling & limits"]],
};

// Read shared views once. Revealing a retained route must preserve subsequent edits.
export function useSharedView(apply: (query: URLSearchParams) => void) {
  const loaded = useRef(false);
  useEffect(() => {
    if (loaded.current) return;
    loaded.current = true;
    if (location.search) apply(new URLSearchParams(location.search));
  }, [apply]);
}

export function CopyView({ params, anchor }: { params: Record<string, string>; anchor: string }) {
  const [status, setStatus] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    const url = new URL(location.pathname, location.origin);
    url.search = new URLSearchParams(params).toString();
    url.hash = anchor;
    try {
      await navigator.clipboard.writeText(url.href);
      setStatus("Copied");
    } catch {
      window.prompt("Copy this view", url.href);
      setStatus("");
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), 2000);
  }
  return <button type="button" className="copy-view" onClick={copy} aria-live="polite">
    {status || "Copy view"}
  </button>;
}

export function ReportContents({ slug }: { slug: ProjectSlug }) {
  const entries = contents[slug];
  const initialized = useRef(false);
  useEffect(() => {
    const reveal = () => {
      const id = location.hash.slice(1);
      if (!entries.some(([key]) => key === id)) return;
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement && !target.open) {
        target.open = true;
        target.scrollIntoView({ behavior: "instant" });
      }
    };
    if (!initialized.current) reveal();
    initialized.current = true;
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [entries]);
  return <nav className="report-links no-print" aria-label="Report sections">
    {entries.map(([id, label]) => <a key={id} href={"#" + id} onClick={e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = document.getElementById(id);
      if (target instanceof HTMLDetailsElement) target.open = true;
    }}>{label}</a>)}
  </nav>;
}

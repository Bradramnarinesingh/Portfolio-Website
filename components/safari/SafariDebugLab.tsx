"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AmbientField } from "@/components/AmbientField";
import { ScrollToTop } from "@/components/ScrollToTop";
import {
  SAFARI_VARIANTS,
  type SafariVariantId,
} from "@/lib/safariDebugVariants";

/**
 * Exact 2f8899c master canvas implementation (inline window.innerWidth/Height)
 * used strictly for the `original-bg` controlled experiment.
 */
function OriginalMasterCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animId: number;
    let t = 0;
    let lastFrame = 0;
    const INTERVAL = 1000 / 28;

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const N = 18;
      const spacing = h / (N + 1);
      const A = spacing * 0.3;

      for (let i = 0; i < N; i++) {
        const baseY = spacing * (i + 1);
        const phase = i * 0.73;
        const edgeFade = Math.min((i + 1) / 3, (N - i) / 3, 1);
        const isTeal = i % 5 === 4;
        const alpha = (isTeal ? 0.045 : 0.07) * edgeFade;
        ctx.strokeStyle = `rgba(${isTeal ? 55 : 100}, ${isTeal ? 185 : 140}, ${isTeal ? 215 : 255}, ${alpha})`;
        ctx.lineWidth = 0.6 + Math.sin(i * 0.8) * 0.15;
        ctx.beginPath();

        for (let x = 0; x <= w; x += 3) {
          const y =
            baseY +
            A * 0.42 * Math.sin(x * 0.008 + t + phase) +
            A * 0.28 * Math.sin(x * 0.015 + t * 1.25 + phase + 1.3) +
            A * 0.18 * Math.sin(x * 0.028 + t * 0.72 + phase + 2.8) +
            A * 0.09 * Math.sin(x * 0.045 + t * 1.6 + phase + 4.1);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const loop = (ts: number) => {
      animId = requestAnimationFrame(loop);
      if (ts - lastFrame < INTERVAL) return;
      lastFrame = ts;
      draw();
      t += 0.006;
    };

    setup();
    window.addEventListener("resize", setup, { passive: true });
    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", setup);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}

interface TelemetrySnapshot {
  viewport: string;
  visualViewport: string;
  screen: string;
  htmlBg: string;
  bodyBg: string;
  bodyPadBottom: string;
  themeColors: string;
  touchCallout: boolean;
  fixedAndStickyCount: number;
  edgeLayers: Array<{
    label: string;
    position: string;
    rect: string;
    bg: string;
    backdrop: string;
    zIndex: string;
  }>;
}

function readTelemetry(): TelemetrySnapshot {
  const htmlCs = getComputedStyle(document.documentElement);
  const bodyCs = getComputedStyle(document.body);
  const metas = Array.from(document.querySelectorAll('meta[name="theme-color"]')).map(
    (m) => `${m.getAttribute("media") || "default"}: ${m.getAttribute("content")}`
  );

  const edgeLayers: TelemetrySnapshot["edgeLayers"] = [];
  let fixedAndStickyCount = 0;

  for (const el of Array.from(document.querySelectorAll("body *"))) {
    const cs = getComputedStyle(el);
    if (cs.position !== "fixed" && cs.position !== "sticky") continue;
    if (cs.display === "none") continue;
    fixedAndStickyCount += 1;
    const r = el.getBoundingClientRect();
    const cls = typeof el.className === "string" ? el.className.split(" ")[0] : "";
    const label = `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${cls ? `.${cls}` : ""}`;
    edgeLayers.push({
      label,
      position: cs.position,
      rect: `t:${Math.round(r.top)} b:${Math.round(r.bottom)} w:${Math.round(r.width)} h:${Math.round(r.height)}`,
      bg: cs.backgroundColor,
      backdrop: cs.backdropFilter || cs.getPropertyValue("-webkit-backdrop-filter") || "none",
      zIndex: cs.zIndex,
    });
  }

  return {
    viewport: `${window.innerWidth} × ${window.innerHeight}`,
    visualViewport: window.visualViewport
      ? `${Math.round(window.visualViewport.width)} × ${Math.round(window.visualViewport.height)}`
      : "n/a",
    screen: `${window.screen.width} × ${window.screen.height}`,
    htmlBg: htmlCs.backgroundColor,
    bodyBg: bodyCs.backgroundColor,
    bodyPadBottom: bodyCs.paddingBottom,
    themeColors: metas.length > 0 ? metas.join(" | ") : "none",
    touchCallout: CSS.supports("-webkit-touch-callout", "none"),
    fixedAndStickyCount,
    edgeLayers,
  };
}

const SAMPLE_BANDS = [
  {
    title: "Bottom Edge Visibility Band 01 — Indigo Gradient",
    note: "Scroll slowly so this bright accent card passes directly behind Safari's floating bottom toolbar.",
    tint: "rgba(92, 130, 255, 0.22)",
    border: "rgba(140, 168, 255, 0.35)",
  },
  {
    title: "Bottom Edge Visibility Band 02 — Teal Accent",
    note: "Watch for any hard horizontal boundary or opaque dark rectangular strip behind the URL pill.",
    tint: "rgba(55, 185, 215, 0.2)",
    border: "rgba(98, 190, 214, 0.35)",
  },
  {
    title: "Bottom Edge Visibility Band 03 — High-Contrast Surface",
    note: "Open and close the mobile hamburger menu, then scroll this card under the bottom bar to test post-overlay latching.",
    tint: "rgba(255, 255, 255, 0.08)",
    border: "rgba(255, 255, 255, 0.2)",
  },
  {
    title: "Bottom Edge Visibility Band 04 — Deep Midnight Card",
    note: "Rotate portrait → landscape → portrait and check whether any stale bar or gap appears.",
    tint: "rgba(255, 255, 255, 0.025)",
    border: "rgba(255, 255, 255, 0.08)",
  },
];

export function SafariDebugLab({ variant }: { variant: SafariVariantId }) {
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot | null>(null);
  const spec = SAFARI_VARIANTS.find((v) => v.id === variant) ?? SAFARI_VARIANTS[0];

  const refreshTelemetry = () => {
    setTelemetry(readTelemetry());
  };

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setTelemetry(readTelemetry());
    });
    const onUpdate = () => setTelemetry(readTelemetry());
    window.addEventListener("resize", onUpdate, { passive: true });
    window.addEventListener("orientationchange", onUpdate, { passive: true });
    window.visualViewport?.addEventListener("resize", onUpdate, { passive: true });
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("resize", onUpdate);
      window.removeEventListener("orientationchange", onUpdate);
      window.visualViewport?.removeEventListener("resize", onUpdate);
    };
  }, [variant]);

  const showCurrentAmbient =
    variant !== "original-bg" && variant !== "no-fixed-bg";
  const showOriginalAmbient = variant === "original-bg";
  const showScrollTop =
    variant !== "original-bg" && variant !== "no-scroll-top";
  const showStickySentinel =
    variant === "current" ||
    variant === "original-theme-color" ||
    variant === "no-scroll-top";
  const showFixedSentinel = variant === "fixed-sentinel";
  const showBackdropOptOut = variant === "backdrop-optout";

  return (
    <>
      {/* Controlled Background Layer per Variant */}
      {showCurrentAmbient && (
        <>
          <div className="ambient-bg" aria-hidden="true">
            <div className="ambient-orb ambient-orb--1" />
            <div className="ambient-orb ambient-orb--2" />
          </div>
          <AmbientField />
        </>
      )}

      {showOriginalAmbient && (
        <>
          <div
            className="ambient-bg"
            aria-hidden="true"
            style={{ position: "fixed", inset: 0, height: "auto" }}
          >
            <div className="ambient-orb ambient-orb--1" />
            <div className="ambient-orb ambient-orb--2" />
          </div>
          <OriginalMasterCanvas />
        </>
      )}

      <main
        id="main-content"
        className="section-inner"
        style={{
          paddingTop: "calc(var(--nav-total) + 2rem)",
          paddingBottom: "5rem",
          ...(variant === "no-fixed-bg"
            ? {
                backgroundImage:
                  "radial-gradient(circle, rgba(255,255,255,0.04) 0.8px, transparent 0.8px), radial-gradient(ellipse at 18% 8%, rgba(80,100,235,0.2) 0%, transparent 45%), radial-gradient(ellipse at 85% 75%, rgba(28,155,185,0.16) 0%, transparent 45%)",
                backgroundSize: "64px 64px, 100% 100%, 100% 100%",
              }
            : {}),
        }}
      >
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/" className="link-arrow font-mono text-xs">
              ← Back to Homepage
            </Link>
            <span className="tag">iOS Safari Diagnostic Lab</span>
          </div>

          <header className="space-y-3">
            <h1
              className="m-0 font-semibold tracking-tight text-[var(--text-primary)]"
              style={{ fontSize: "clamp(1.65rem, 5vw, 2.35rem)", lineHeight: 1.12 }}
            >
              {spec.title}
            </h1>
            <p className="m-0 text-sm text-[var(--text-secondary)] max-w-2xl leading-relaxed">
              {spec.hypothesis}
            </p>
            <ul className="m-0 pl-4 space-y-1 text-xs font-mono text-[var(--text-muted)]">
              {spec.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </header>

          {/* Variant Switcher — Full native document reload per variant so iOS Safari
              clears all cached fixed-container color samples between experiments. */}
          <section aria-label="Safari experiment variants" className="panel p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="section-label">Switch Variant (Cold Reload)</span>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Active: {variant}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {SAFARI_VARIANTS.map((item) => {
                const isActive = item.id === variant;
                return (
                  <a
                    key={item.id}
                    href={`/safari-debug?variant=${item.id}`}
                    className={`btn btn--sm ${isActive ? "btn--accent" : "btn--ghost"}`}
                    style={{
                      width: "100%",
                      whiteSpace: "normal",
                      textAlign: "center",
                      minHeight: "42px",
                    }}
                  >
                    {item.shortLabel}
                  </a>
                );
              })}
            </div>

            <p className="m-0 text-[11px] font-mono text-[var(--text-muted)] leading-relaxed">
              Each button performs a full browser navigation (not SPA) because Safari caches
              fixed-element edge samples until reload. Test scrolling, opening/closing the
              menu, and rotating portrait ↔ landscape on each variant.
            </p>
          </section>

          {/* Live iPhone Telemetry & Active Fixed/Sticky Layer Audit */}
          <section aria-label="Live device telemetry" className="panel p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="section-label">Live Safari Telemetry</span>
              <button
                type="button"
                onClick={refreshTelemetry}
                className="btn btn--ghost btn--sm"
              >
                Refresh snapshot
              </button>
            </div>

            {telemetry ? (
              <div className="space-y-4 font-mono text-xs">
                <dl className="m-0 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <dt className="text-[10px] uppercase text-[var(--text-muted)]">innerW × H</dt>
                    <dd className="m-0 text-[var(--text-primary)]">{telemetry.viewport}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[var(--text-muted)]">visualViewport</dt>
                    <dd className="m-0 text-[var(--text-primary)]">{telemetry.visualViewport}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[var(--text-muted)]">screen</dt>
                    <dd className="m-0 text-[var(--text-primary)]">{telemetry.screen}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[var(--text-muted)]">html bg</dt>
                    <dd className="m-0 text-[var(--text-primary)]">{telemetry.htmlBg}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[var(--text-muted)]">body bg</dt>
                    <dd className="m-0 text-[var(--text-primary)]">{telemetry.bodyBg}</dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase text-[var(--text-muted)]">iOS touch-callout</dt>
                    <dd className="m-0 text-[var(--text-primary)]">
                      {String(telemetry.touchCallout)}
                    </dd>
                  </div>
                </dl>

                <div className="pt-2 border-t border-[var(--border)] space-y-1 text-[11px]">
                  <div className="text-[var(--text-muted)]">
                    meta[theme-color]:{" "}
                    <span className="text-[var(--text-secondary)]">{telemetry.themeColors}</span>
                  </div>
                  <div className="text-[var(--text-muted)]">
                    body padding-bottom:{" "}
                    <span className="text-[var(--text-secondary)]">{telemetry.bodyPadBottom}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-[var(--border)] space-y-2">
                  <div className="text-[10px] uppercase text-[var(--text-muted)]">
                    Visible fixed / sticky DOM layers ({telemetry.fixedAndStickyCount})
                  </div>
                  <div className="space-y-1.5">
                    {telemetry.edgeLayers.map((layer, idx) => (
                      <div
                        key={`${layer.label}-${idx}`}
                        className="rounded border border-[var(--border)] bg-[rgba(5,8,20,0.65)] px-3 py-2 text-[11px] space-y-0.5"
                      >
                        <div className="text-[var(--accent-strong)]">
                          {layer.label}{" "}
                          <span className="text-[var(--text-muted)]">
                            ({layer.position}, z:{layer.zIndex})
                          </span>
                        </div>
                        <div className="text-[var(--text-secondary)]">{layer.rect}</div>
                        <div className="text-[var(--text-muted)]">
                          bg: {layer.bg} · blur: {layer.backdrop}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="m-0 font-mono text-xs text-[var(--text-muted)]">
                Measuring viewport and fixed layers…
              </p>
            )}
          </section>

          {/* Scrollable High-Visibility Test Bands to make bottom toolbar transparency unmistakable */}
          <section aria-label="Scrollable visual test cards" className="space-y-6 pt-2">
            {SAMPLE_BANDS.map((band) => (
              <article
                key={band.title}
                className="rounded-xl p-6 space-y-2"
                style={{
                  background: band.tint,
                  border: `1px solid ${band.border}`,
                  minHeight: "220px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <h2 className="m-0 text-base font-semibold text-[var(--text-primary)]">
                  {band.title}
                </h2>
                <p className="m-0 text-sm text-[var(--text-secondary)] leading-relaxed">
                  {band.note}
                </p>
                <div className="h-10 rounded-md border border-white/15 bg-gradient-to-r from-[#5878ff]/40 via-[#42b4d4]/40 to-[#8ca8ff]/40" />
              </article>
            ))}
          </section>
        </div>
      </main>

      {showScrollTop && <ScrollToTop />}

      {showStickySentinel && <div className="safari-toolbar-sentinel" aria-hidden="true" />}

      {showFixedSentinel && (
        <div
          aria-hidden="true"
          className="safari-debug-fixed-sentinel"
          style={{
            position: "fixed",
            left: 0,
            bottom: "-2px",
            width: "100%",
            height: "6px",
            backgroundColor: "transparent",
            pointerEvents: "none",
            zIndex: 999,
          }}
        />
      )}

      {showBackdropOptOut && (
        <>
          <div
            aria-hidden="true"
            className="safari-debug-backdrop-optout-bottom"
            style={{
              position: "fixed",
              left: 0,
              bottom: 0,
              width: "100%",
              height: "12px",
              backgroundColor: "transparent",
              backdropFilter: "saturate(100%)",
              WebkitBackdropFilter: "saturate(100%)",
              pointerEvents: "none",
              zIndex: 999,
            }}
          />
          <div
            aria-hidden="true"
            className="safari-debug-backdrop-optout-top"
            style={{
              position: "fixed",
              left: 0,
              top: 0,
              width: "100%",
              height: "12px",
              backgroundColor: "transparent",
              backdropFilter: "saturate(100%)",
              WebkitBackdropFilter: "saturate(100%)",
              pointerEvents: "none",
              zIndex: 99,
            }}
          />
        </>
      )}
    </>
  );
}

export type SafariVariantId =
  | "current"
  | "original-bg"
  | "no-sentinel"
  | "fixed-sentinel"
  | "original-theme-color"
  | "no-scroll-top"
  | "no-fixed-bg"
  | "backdrop-optout";

export interface SafariVariantSpec {
  id: SafariVariantId;
  shortLabel: string;
  title: string;
  hypothesis: string;
  changes: string[];
}

export const SAFARI_VARIANTS: readonly SafariVariantSpec[] = [
  {
    id: "current",
    shortLabel: "Current",
    title: "1. Current Redesign Baseline",
    hypothesis: "Reproduces the exact current redesign/portfolio-2027 setup as a control.",
    changes: [
      "html #050814, body transparent (min-height: 100dvh)",
      "Fixed 100lvh .ambient-bg + ResizeObserver canvas",
      "Sticky .safari-toolbar-sentinel (height: 6px, bottom: -2px, z-index: 999)",
      "No <meta name='theme-color'>, ScrollToTop enabled",
    ],
  },
  {
    id: "original-bg",
    shortLabel: "Original master",
    title: "2. Original master (2f8899c) Background",
    hypothesis: "Tests the exact pre-redesign background, root CSS, canvas sizing, and theme-color.",
    changes: [
      "html & body both #050814, html height: 100%, overflow-x: hidden",
      "body padding-bottom: env(safe-area-inset-bottom)",
      "Fixed inset: 0 .ambient-bg + window.innerHeight inline-sized canvas",
      "Original transparent theme-color array; no sentinel; no ScrollToTop",
    ],
  },
  {
    id: "no-sentinel",
    shortLabel: "No sentinel",
    title: "3. Remove Safari Sentinel Entirely",
    hypothesis: "Tests whether the sticky 6px sentinel itself triggers stale pixel sampling.",
    changes: [
      "Identical to Current baseline",
      ".safari-toolbar-sentinel completely omitted from DOM",
    ],
  },
  {
    id: "fixed-sentinel",
    shortLabel: "Fixed sentinel",
    title: "4. Fixed-Position Bottom Sentinel",
    hypothesis: "Tests switching the bottom sentinel from position: sticky to position: fixed.",
    changes: [
      "Identical to Current baseline",
      "Sentinel rendered with position: fixed; bottom: -2px; height: 6px; background: transparent",
    ],
  },
  {
    id: "original-theme-color",
    shortLabel: "Theme-color",
    title: "5. Original Transparent theme-color Metadata",
    hypothesis: "Tests whether restoring 2f8899c's <meta name='theme-color'> tags changes Safari chrome.",
    changes: [
      "Identical to Current baseline",
      "SSR <head> restores dark/light transparent + #050814 fallback theme-color meta tags",
    ],
  },
  {
    id: "no-scroll-top",
    shortLabel: "No scroll-top",
    title: "6. Disable Scroll-to-Top Button",
    hypothesis: "Tests whether the fixed bottom-right ScrollToTop button affects bottom toolbar sampling.",
    changes: [
      "Identical to Current baseline",
      "ScrollToTop component completely omitted from DOM",
    ],
  },
  {
    id: "no-fixed-bg",
    shortLabel: "No fixed bg",
    title: "7. Disable Fixed Background Compositing",
    hypothesis:
      "Tests WebKit's fixedContainerEdges() theory: removes full-viewport position: fixed background layers (.ambient-bg and canvas) so nothing fixed covers the bottom 4px sample point.",
    changes: [
      "No position: fixed .ambient-bg or <canvas>",
      "Midnight-blue gradient & subtle dot pattern painted in normal document flow on <main>",
      "No bottom sentinel",
    ],
  },
  {
    id: "backdrop-optout",
    shortLabel: "Backdrop opt-out",
    title: "8. WebKit Neutral backdrop-filter Opt-Out (andesco)",
    hypothesis:
      "Tests WebKit's PredominantColorType::Multiple rule from andesco/safari-color-tinting: neutral backdrop-filter: saturate(100%) on a 12px transparent fixed bottom/top layer tells WebKit not to tint.",
    changes: [
      "Preserves fixed 100lvh .ambient-bg + animated canvas",
      "Replaces 6px sticky sentinel with 12px fixed transparent bottom & top opt-out strips using backdrop-filter: saturate(100%)",
    ],
  },
] as const;

export function parseSafariVariant(raw: string | string[] | undefined): SafariVariantId {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const match = SAFARI_VARIANTS.find((v) => v.id === value);
  return match ? match.id : "current";
}

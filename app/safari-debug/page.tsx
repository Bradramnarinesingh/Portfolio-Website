import type { Metadata, Viewport } from "next";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { SafariDebugLab } from "@/components/safari/SafariDebugLab";
import { parseSafariVariant } from "@/lib/safariDebugVariants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "iOS Safari Toolbar Diagnostic Lab",
  description: "Controlled A/B diagnostic variants for iOS Safari toolbar transparency.",
  robots: { index: false, follow: false },
};

type SearchParamsInput = Promise<{ variant?: string | string[] }>;

export async function generateViewport({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}): Promise<Viewport> {
  const params = await searchParams;
  const variant = parseSafariVariant(params.variant);

  if (variant === "original-bg" || variant === "original-theme-color") {
    return {
      width: "device-width",
      initialScale: 1,
      viewportFit: "cover",
      themeColor: [
        { media: "(prefers-color-scheme: dark)", color: "transparent" },
        { media: "(prefers-color-scheme: light)", color: "transparent" },
        { color: "#050814" },
      ],
      colorScheme: "dark",
    };
  }

  return {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    colorScheme: "dark",
  };
}

export default async function SafariDebugPage({
  searchParams,
}: {
  searchParams: SearchParamsInput;
}) {
  const params = await searchParams;
  const variant = parseSafariVariant(params.variant);

  return (
    <>
      {variant === "original-bg" && (
        <style>{`
          html {
            height: 100% !important;
            overflow-x: hidden !important;
            background-color: #050814 !important;
          }
          body {
            background-color: #050814 !important;
            min-height: 100% !important;
            overflow-x: hidden !important;
            padding-bottom: env(safe-area-inset-bottom, 0px) !important;
          }
        `}</style>
      )}
      <Navigation />
      <SafariDebugLab variant={variant} />
      <Footer />
    </>
  );
}

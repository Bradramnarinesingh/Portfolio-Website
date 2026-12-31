"use client";

import { usePathname } from "next/navigation";
import { AmbientField } from "@/components/AmbientField";
import { MotionProvider } from "@/components/MotionProvider";
import { ScrollToTop } from "@/components/ScrollToTop";

/**
 * Renders the standard site backdrop, scroll-to-top button, and Safari sentinel
 * on all normal routes while yielding cleanly to `/safari-debug` (during both
 * SSR and client hydration) so diagnostic variants are 100% isolated from byte 1.
 */
export function SiteBackdropChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isDebugLab = pathname === "/safari-debug";

  return (
    <>
      {!isDebugLab && (
        <>
          <div className="ambient-bg" aria-hidden="true">
            <div className="ambient-orb ambient-orb--1" />
            <div className="ambient-orb ambient-orb--2" />
          </div>
          <AmbientField />
        </>
      )}

      <MotionProvider>
        {children}
        {!isDebugLab && <ScrollToTop />}
      </MotionProvider>

      {!isDebugLab && <div className="safari-toolbar-sentinel" aria-hidden="true" />}
    </>
  );
}

import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { siteConfig } from "@/content/portfolio";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { ReportMotion } from "@/components/ReportMotion";
import { MotionProvider } from "@/components/MotionProvider";
import { AmbientField } from "@/components/AmbientField";
import { ScrollToTop } from "@/components/ScrollToTop";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

const siteDescription =
  "Computer Science student at the University of Toronto (Expected Spring 2027) building web applications, geospatial SQL pipelines, and applied machine learning tools.";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — Software Developer`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteDescription,
  keywords: [
    "Brad Ramnarinesingh",
    "Software Developer",
    "University of Toronto",
    "PostgreSQL",
    "PostGIS",
    "Next.js",
    "TypeScript",
    "Python",
    "Machine Learning",
  ],
  authors: [{ name: siteConfig.name, url: siteConfig.siteUrl }],
  creator: siteConfig.name,
  metadataBase: new URL(siteConfig.siteUrl),
  alternates: { canonical: "/" },
  verification: { google: "Jnqi6GitWUP8saB4joeHa-1chcYZcy7rYg73UcaXO70" },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: siteConfig.name,
  },
  openGraph: {
    title: siteConfig.name,
    description: siteDescription,
    type: "website",
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    locale: "en_CA",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteDescription,
  },
  robots: { index: true, follow: true },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: siteConfig.name,
  url: siteConfig.siteUrl,
  email: `mailto:${siteConfig.email}`,
  jobTitle: siteConfig.role,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Greater Toronto Area",
    addressRegion: "ON",
    addressCountry: "CA",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: siteConfig.university,
  },
  sameAs: [siteConfig.links.github, siteConfig.links.linkedin],
  knowsAbout: [
    "Software Development",
    "PostgreSQL",
    "PostGIS",
    "React",
    "Next.js",
    "TypeScript",
    "Python",
    "Applied Machine Learning",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-CA" data-scroll-behavior="smooth" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {/* Original three-layer atmospheric midnight-blue field */}
        <div className="ambient-scene" aria-hidden="true">
          <div className="ambient-bg">
            <div className="ambient-orb ambient-orb--1" />
            <div className="ambient-orb ambient-orb--2" />
          </div>
          <AmbientField />
        </div>

        <MotionProvider>
          <Navigation />
          <main id="main-content">{children}</main>
          <Footer />
          <ReportMotion />
          <ScrollToTop />
        </MotionProvider>
        {process.env.VERCEL === "1" ? <Analytics /> : null}
      </body>
    </html>
  );
}

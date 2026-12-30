import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Analytics } from "@vercel/analytics/next";
import { siteConfig } from "@/content/portfolio";
import { MotionProvider } from "@/components/MotionProvider";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0d10",
  colorScheme: "dark",
};

const siteDescription =
  "Software Developer and University of Toronto Computer Science student (Expected Spring 2027) building web applications, PostgreSQL/PostGIS data pipelines, retail inventory systems, and applied machine learning tools.";

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} — ${siteConfig.role}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteDescription,
  keywords: [
    "Brad Ramnarinesingh",
    "Software Developer",
    "Full-Stack Developer",
    "Data Engineer",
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
  openGraph: {
    title: `${siteConfig.name} — ${siteConfig.role}`,
    description: siteDescription,
    type: "website",
    url: siteConfig.siteUrl,
    siteName: siteConfig.name,
    locale: "en_CA",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.role}`,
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
    "Data Engineering",
    "React",
    "Next.js",
    "TypeScript",
    "Python",
    "Applied Machine Learning",
    "Shopify",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <MotionProvider>{children}</MotionProvider>
        <Analytics />
      </body>
    </html>
  );
}

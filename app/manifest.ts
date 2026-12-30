import type { MetadataRoute } from "next";
import { siteConfig } from "@/content/portfolio";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "Brad.",
    description:
      "Personal portfolio of Brad Ramnarinesingh — University of Toronto Computer Science student building web applications, geospatial SQL analytics, and applied ML tools.",
    start_url: "/",
    display: "standalone",
    background_color: "#050814",
    theme_color: "#050814",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "256x256",
        type: "image/x-icon",
      },
    ],
  };
}

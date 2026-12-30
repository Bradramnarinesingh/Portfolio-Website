import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/portfolio";

export const alt = `${siteConfig.name} — ${siteConfig.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          backgroundColor: "#0b0d10",
          color: "#f2f4f7",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "20px",
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "#58b8cc",
            }}
          >
            <span>BR</span>
            <span style={{ color: "#8490a2" }}>·</span>
            <span>brad1.dev</span>
          </div>
          <div style={{ fontSize: "18px", color: "#8490a2" }}>
            University of Toronto · Spring 2027
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: "64px", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
            {siteConfig.name}
          </div>
          <div style={{ fontSize: "30px", color: "#adb6c4", lineHeight: 1.35, maxWidth: "900px" }}>
            Software Developer building web applications, PostgreSQL/PostGIS data pipelines, and
            applied machine learning tools.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            borderTop: "1px solid rgba(255,255,255,0.12)",
            paddingTop: "24px",
            fontSize: "18px",
            color: "#8490a2",
          }}
        >
          <span>Toronto Collision Analytics</span>
          <span>·</span>
          <span>Inventory Management System</span>
          <span>·</span>
          <span>News Credibility Classifier</span>
        </div>
      </div>
    ),
    { ...size }
  );
}

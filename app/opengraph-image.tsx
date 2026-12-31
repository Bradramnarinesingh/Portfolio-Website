import { ImageResponse } from "next/og";
import { siteConfig } from "@/content/portfolio";

export const alt = `${siteConfig.name} — Software Developer`;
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
          padding: "72px",
          backgroundColor: "#050814",
          backgroundImage:
            "radial-gradient(ellipse at 18% 12%, rgba(80, 100, 235, 0.24), transparent 55%), radial-gradient(ellipse at 85% 90%, rgba(28, 155, 185, 0.16), transparent 55%)",
          color: "#f0f1f5",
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
          <div style={{ fontSize: "24px", fontWeight: 600, letterSpacing: "-0.02em" }}>
            Brad.
          </div>
          <div style={{ fontSize: "17px", color: "#989ca8", letterSpacing: "0.08em" }}>
            BRAD1.DEV · TORONTO, ON
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          <div style={{ fontSize: "84px", fontWeight: 600, letterSpacing: "-0.045em", lineHeight: 0.94 }}>
            Brad
          </div>
          <div
            style={{
              fontSize: "84px",
              fontWeight: 600,
              letterSpacing: "-0.045em",
              lineHeight: 0.94,
              color: "#989ca8",
            }}
          >
            Ramnarinesingh.
          </div>
          <div style={{ fontSize: "24px", color: "#989ca8", marginTop: "20px", maxWidth: "780px" }}>
            Computer Science, University of Toronto · Expected Spring 2027
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "24px",
            borderTop: "1px solid rgba(255,255,255,0.09)",
            paddingTop: "22px",
            fontSize: "17px",
            color: "#767b8a",
          }}
        >
          <span>Toronto Road Safety Analytics</span>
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

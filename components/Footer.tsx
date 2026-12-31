import { cacheLife } from "next/cache";
import { siteConfig } from "@/content/portfolio";

export async function Footer() {
  "use cache";
  cacheLife("max");
  const year = new Date().getFullYear();

  return (
    <footer
      className="site-footer"
      style={{
        borderTop: "1px solid var(--border)",
        paddingTop: "2rem",
        paddingBottom: "calc(2.5rem + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div
        className="section-inner"
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "0.5rem 0.75rem",
        }}
      >
        <span
          style={{
            fontSize: "0.75rem",
            color: "var(--text-muted)",
            letterSpacing: "0.01em",
          }}
        >
          © {year} {siteConfig.name}
        </span>
        <span aria-hidden="true" style={{ fontSize: "0.75rem", color: "var(--border-strong)" }}>
          ·
        </span>
        <span
          style={{
            fontFamily: "var(--font-geist-mono), monospace",
            fontSize: "0.6875rem",
            color: "var(--text-muted)",
            letterSpacing: "0.04em",
          }}
        >
          {siteConfig.location}
        </span>
      </div>
    </footer>
  );
}

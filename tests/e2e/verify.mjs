import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const PORT = Number(process.env.E2E_PORT || 3000);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const VIEWPORT_WIDTHS = [320, 375, 390, 430, 768, 1024, 1440, 1920, 2560];
const ROUTES = [
  "/",
  "/resume",
  "/projects/toronto-collisions",
  "/projects/inventory-management",
  "/projects/news-credibility-classifier",
  "/projects/housing-price-prediction",
];

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server at ${url} did not become ready within ${timeoutMs}ms`);
}

async function run() {
  const server = spawn("npm", ["run", "start", "--", "-p", String(PORT), "-H", "127.0.0.1"], {
    stdio: "pipe",
    env: { ...process.env, NODE_ENV: "production" },
  });

  try {
    await waitForServer(BASE_URL);

    // 1. Verify security headers, SEO endpoints, resume PDF, and 404 status
    const homeRes = await fetch(BASE_URL);
    assert.equal(homeRes.status, 200);
    assert.ok(homeRes.headers.get("content-security-policy"), "Missing CSP header");
    assert.equal(homeRes.headers.get("x-content-type-options"), "nosniff");
    assert.equal(homeRes.headers.get("x-frame-options"), "DENY");
    assert.equal(homeRes.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.ok(homeRes.headers.get("permissions-policy"), "Missing Permissions-Policy header");
    assert.equal(homeRes.headers.get("x-powered-by"), null, "X-Powered-By should be disabled");

    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapText = await sitemapRes.text();
    assert.ok(sitemapText.includes("/projects/toronto-collisions"));

    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    assert.equal(robotsRes.status, 200);

    const resumePdfRes = await fetch(`${BASE_URL}/files/brad_ramnarinesingh_resume.pdf`);
    assert.equal(resumePdfRes.status, 200);

    const notFoundRes = await fetch(`${BASE_URL}/non-existent-route-check`);
    assert.equal(notFoundRes.status, 404);

    // 2. Launch browser and verify routes, console cleanliness, interactions, and viewports
    const browser = await chromium.launch({ headless: true });
    await mkdir("playwright-report/screenshots", { recursive: true });

    try {
      // Check every route for console/page errors and single H1
      for (const route of ROUTES) {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
        const page = await context.newPage();
        const errors = [];
        page.on("console", (msg) => {
          if (msg.type() === "error") errors.push(msg.text());
        });
        page.on("pageerror", (err) => errors.push(String(err)));

        const resp = await page.goto(`${BASE_URL}${route}`, { waitUntil: "networkidle" });
        assert.equal(resp?.status(), 200, `Route ${route} returned non-200`);

        const h1Count = await page.locator("h1").count();
        assert.equal(h1Count, 1, `Route ${route} must have exactly one <h1>, found ${h1Count}`);
        assert.deepEqual(errors, [], `Console/page errors on ${route}: ${errors.join("; ")}`);

        const safeName = route === "/" ? "home" : route.replace(/^\//, "").replace(/\//g, "_");
        await page.screenshot({
          path: `playwright-report/screenshots/${safeName}_desktop.png`,
          fullPage: true,
        });
        await context.close();
      }

      // Check all required viewport widths on homepage for zero horizontal overflow
      for (const width of VIEWPORT_WIDTHS) {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        const page = await context.newPage();
        await page.goto(BASE_URL, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        assert.equal(overflow, false, `Horizontal overflow detected at width ${width}px`);
        if (width === 390) {
          await page.screenshot({
            path: "playwright-report/screenshots/home_mobile_390.png",
            fullPage: true,
          });
        }
        await context.close();
      }

      // Interactive tests: Mobile navigation + Escape close
      const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
      const mobilePage = await mobileCtx.newPage();
      await mobilePage.goto(BASE_URL, { waitUntil: "networkidle" });
      await mobilePage.getByRole("button", { name: "Open navigation menu" }).click();
      await mobilePage.locator("#mobile-nav-drawer").waitFor({ state: "visible" });
      await mobilePage.keyboard.press("Escape");
      await mobilePage.locator("#mobile-nav-drawer").waitFor({ state: "hidden" });
      await mobileCtx.close();

      // Interactive tests: Toronto Collisions dashboard switcher
      const colCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const colPage = await colCtx.newPage();
      await colPage.goto(`${BASE_URL}/projects/toronto-collisions`, { waitUntil: "networkidle" });
      await colPage.getByRole("tab", { name: "Road-Length-Adjusted Rate" }).click();
      await colPage.getByText("#40").first().waitFor({ state: "visible" });
      await colPage.getByRole("button", { name: "View data table" }).click();
      await colPage.getByText("1,173").first().waitFor({ state: "visible" });
      await colCtx.close();

      // Interactive tests: Inventory Management CRUD + CSV validation
      const invCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const invPage = await invCtx.newPage();
      await invPage.goto(`${BASE_URL}/projects/inventory-management`, { waitUntil: "networkidle" });
      await invPage.getByRole("button", { name: "Load sample CSV (2 valid, 2 invalid)" }).click();
      await invPage.getByRole("button", { name: "Validate CSV rows" }).click();
      await invPage.getByRole("button", { name: "Import 2 valid row(s)" }).click();
      await invPage.getByText("HDW-1099-STL").first().waitFor({ state: "visible" });
      await invPage.getByRole("button", { name: "Reset demo data" }).click();
      await invCtx.close();

      // Interactive tests: Reduced motion + custom 404 page
      const rmCtx = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        reducedMotion: "reduce",
      });
      const rmPage = await rmCtx.newPage();
      await rmPage.goto(`${BASE_URL}/missing-page-check`, { waitUntil: "networkidle" });
      await rmPage.getByText("404 · Page Not Found").waitFor({ state: "visible" });
      await rmCtx.close();

      console.log("All Playwright E2E, responsive, security header, and interactive checks passed!");
    } finally {
      await browser.close();
    }
  } finally {
    server.kill("SIGTERM");
  }
}

run().catch((err) => {
  console.error("E2E verification failed:", err);
  process.exit(1);
});

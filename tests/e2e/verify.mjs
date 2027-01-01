import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const PORT = Number(process.env.E2E_PORT || 3010);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const VIEWPORT_WIDTHS = [320, 375, 390, 430, 768, 1024, 1440, 1920, 2560];
const ROUTES = [
  "/",
  "/resume",
  "/projects/toronto-road-safety",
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
  const server = spawn(
    process.platform === "win32" ? "npm.cmd" : "npm",
    ["run", "start", "--", "-p", String(PORT), "-H", "127.0.0.1"],
    {
      stdio: "pipe",
      env: { ...process.env, NODE_ENV: "production" },
      shell: process.platform === "win32",
    }
  );

  try {
    await waitForServer(BASE_URL);

    // 1. Verify security headers, SEO endpoints, legacy redirect, resume PDF, and 404 status
    const homeRes = await fetch(BASE_URL);
    assert.equal(homeRes.status, 200);
    assert.ok(homeRes.headers.get("content-security-policy"), "Missing CSP header");
    assert.equal(homeRes.headers.get("x-content-type-options"), "nosniff");
    assert.equal(homeRes.headers.get("x-frame-options"), "DENY");
    assert.equal(homeRes.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
    assert.ok(homeRes.headers.get("permissions-policy"), "Missing Permissions-Policy header");
    assert.equal(homeRes.headers.get("x-powered-by"), null, "X-Powered-By should be disabled");

    const redirectRes = await fetch(`${BASE_URL}/projects/toronto-collisions`, {
      redirect: "manual",
    });
    assert.ok(
      redirectRes.status === 308 || redirectRes.status === 307 || redirectRes.status === 301,
      `Expected redirect status for /projects/toronto-collisions, got ${redirectRes.status}`
    );
    assert.ok(
      redirectRes.headers.get("location")?.includes("/projects/toronto-road-safety"),
      "Redirect target must point to /projects/toronto-road-safety"
    );

    const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
    assert.equal(sitemapRes.status, 200);
    const sitemapText = await sitemapRes.text();
    assert.ok(sitemapText.includes("/projects/toronto-road-safety"));

    const robotsRes = await fetch(`${BASE_URL}/robots.txt`);
    assert.equal(robotsRes.status, 200);

    const resumePdfRes = await fetch(`${BASE_URL}/files/brad_ramnarinesingh_resume.pdf`);
    assert.equal(resumePdfRes.status, 200);

    const notFoundRes = await fetch(`${BASE_URL}/non-existent-route-check`);
    assert.equal(notFoundRes.status, 404);

    // 2. Launch browser and verify routes, console cleanliness, interactions, resize, and viewports
    const browser = await chromium.launch({
      headless: true,
      ...(process.env.E2E_CHROMIUM_PATH ? { executablePath: process.env.E2E_CHROMIUM_PATH } : {}),
    });
    await mkdir("playwright-report/screenshots", { recursive: true });

    try {
      // Compare slide control vs reversible card expansion across all four project cards
      // and representative desktop, tablet/foldable, and mobile viewports.
      const projectPaths = [
        "/projects/toronto-road-safety",
        "/projects/inventory-management",
        "/projects/news-credibility-classifier",
        "/projects/housing-price-prediction",
      ];
      for (const width of [1440, 1280, 884, 768, 390]) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, hasTouch: width !== 1440 });
        await page.goto(BASE_URL + "/#work", { waitUntil: "networkidle" });
        await page.waitForTimeout(700);
        await page.evaluate(() => {
          const start = document.startViewTransition.bind(document);
          document.startViewTransition = update => {
            if (window.control) {
              delete document.documentElement.dataset.expandCard;
              delete document.documentElement.dataset.expandTitle;
            }
            const begin = performance.now();
            const transition = start(update);
            window.sample = transition.ready.then(async () => {
              const ready = performance.now();
              const names = document.getAnimations().map(a => a.animationName);
              // Toolbar-style resize at unchanged width must not truncate the morph.
              if (innerWidth < 768) window.dispatchEvent(new Event("resize"));
              const frames = [];
              let running = true;
              const tick = t => { if (running) { frames.push(t); requestAnimationFrame(tick); } };
              requestAnimationFrame(tick);
              await transition.finished;
              running = false;
              return { readyMs: Math.round(ready - begin), elapsedMs: Math.round(performance.now() - begin),
                frames: frames.length, expand: names.includes("card-expand-edge"),
                slide: names.includes("report-in") || names.includes("report-out") };
            });
            return transition;
          };
        });

        // On 1440 and 390 verify all 4 project cards; on intermediate widths verify Inventory + Housing
        const targets = width === 1440 || width === 390
          ? projectPaths
          : ["/projects/inventory-management", "/projects/housing-price-prediction"];
        for (const projectPath of targets) {
          const card = page.locator(`#work a.work-card[href="${projectPath}"]`);
          await card.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
          await page.waitForTimeout(120);
          await card.evaluate(el => el.addEventListener("click", () => { window.departureY = scrollY; }));
          const runs = (width === 1440 || width === 390) && projectPath === "/projects/inventory-management"
            ? [true, false, false, true]
            : [false];
          for (const control of runs) {
            await page.evaluate(value => { window.control = value; }, control);
            for (const link of [card, page.locator('main a[href="/#work"]:visible')]) {
              await page.evaluate(() => { window.sample = null; });
              await link.click();
              await page.waitForFunction(() => window.sample !== null);
              const result = await page.evaluate(() => window.sample);
              console.log("Card motion", JSON.stringify({ width, projectPath, control, ...result }));
              assert.equal(result.expand, !control, `${width} ${projectPath} control=${control}`);
              assert.equal(result.slide, control, `${width} ${projectPath} control=${control}`);
              if (width < 768) assert.ok(result.elapsedMs - result.readyMs >= 395,
                `Mobile transition cut short at ${result.elapsedMs - result.readyMs}ms`);
            }
            const [before, after] = await page.evaluate(() => [window.departureY, scrollY]);
            assert.ok(Math.abs(after - before) <= 1, `width ${width} ${projectPath}: ${before} -> ${after}`);
          }
        }

        // Verify /resume keeps the horizontal slide (never card expansion), and project links
        // from /resume also use the horizontal slide rather than a mismatched card morph.
        if (width === 1440) {
          await page.evaluate(() => { window.control = false; window.sample = null; });
          await page.locator('.nav-resume[href="/resume"]').click();
          await page.waitForFunction(() => window.sample !== null);
          const resumeResult = await page.evaluate(() => window.sample);
          console.log("Resume motion", JSON.stringify({ width, ...resumeResult }));
          assert.equal(resumeResult.expand, false, "/resume should not card-morph");
          assert.equal(resumeResult.slide, true, "/resume should use horizontal slide");

          await page.evaluate(() => { window.sample = null; });
          await page.locator('.print-sheet a[href="/projects/inventory-management"]').click();
          await page.waitForFunction(() => window.sample !== null);
          const fromResumeResult = await page.evaluate(() => window.sample);
          assert.equal(fromResumeResult.expand, false, "Project link from /resume should not card-morph");
          assert.equal(fromResumeResult.slide, true, "Project link from /resume should use horizontal slide");
        }
        await page.close();
      }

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

      // Continuous resizing, breakpoint crossings, layout settle & mobile orientation flip
      const resizeCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const resizePage = await resizeCtx.newPage();
      const resizeErrors = [];
      resizePage.on("console", (msg) => {
        if (msg.type() === "error") resizeErrors.push(msg.text());
      });
      resizePage.on("pageerror", (err) => resizeErrors.push(String(err)));

      await resizePage.goto(BASE_URL, { waitUntil: "networkidle" });
      await resizePage.waitForTimeout(900);
      const resizeSequence = [
        { width: 1280, height: 850 },
        { width: 1024, height: 850 },
        { width: 768, height: 850 },
        { width: 640, height: 850 },
        { width: 390, height: 844 },
        { width: 844, height: 390 },
        { width: 390, height: 844 },
        { width: 1280, height: 900 },
      ];
      for (const vp of resizeSequence) {
        await resizePage.setViewportSize(vp);
        await resizePage.waitForTimeout(260);
        const overflow = await resizePage.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        assert.equal(
          overflow,
          false,
          `Horizontal overflow after resize to ${vp.width}x${vp.height}`
        );
      }
      const distortedElements = await resizePage.evaluate(() => {
        const items = Array.from(document.querySelectorAll("section h2, section h3, section p"));
        return items.filter((el) => {
          const t = window.getComputedStyle(el).transform;
          return t && t !== "none" && !t.startsWith("matrix(1, 0, 0, 1");
        }).length;
      });
      assert.equal(distortedElements, 0, "Typography should never remain scaled/distorted after resize");
      assert.deepEqual(resizeErrors, [], `Errors during resize test: ${resizeErrors.join("; ")}`);
      await resizeCtx.close();

      // Interactive tests: Desktop navigation section highlighting (including repeated click),
      // cross-page return highlighting, scroll-to-top button, and back/forward history
      const navCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const navPage = await navCtx.newPage();
      await navPage.goto(BASE_URL, { waitUntil: "networkidle" });

      // Scroll-to-top button must not be mounted near top of page
      assert.equal(await navPage.getByRole("button", { name: "Scroll to top" }).count(), 0);

      // Click Contact nav link -> highlight triggers & hash updates
      await navPage.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Contact" }).click();
      await navPage.locator("#contact[data-highlighted='true']").waitFor({ state: "visible", timeout: 2500 });
      assert.equal(await navPage.evaluate(() => window.location.hash), "#contact");

      // Scroll-to-top button appears when scrolled down and smoothly returns to top
      const scrollTopBtn = navPage.getByRole("button", { name: "Scroll to top" });
      await scrollTopBtn.waitFor({ state: "visible" });
      await scrollTopBtn.click();
      await navPage.waitForFunction(() => window.scrollY < 40, { timeout: 3000 });
      await scrollTopBtn.waitFor({ state: "detached" });

      // Repeated click on Work restarts highlight cleanly
      const workLink = navPage.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Work" });
      await workLink.click();
      await navPage.locator("#work[data-highlighted='true']").waitFor({ state: "visible", timeout: 2500 });
      await navPage.waitForTimeout(2700);
      assert.equal(await navPage.locator("#work").getAttribute("data-highlighted"), "false");
      await workLink.click();
      await navPage.locator("#work[data-highlighted='true']").waitFor({ state: "visible", timeout: 2500 });

      // Cross-page navigation from project page back to homepage section triggers highlight
      await navPage.goto(`${BASE_URL}/projects/toronto-road-safety`, { waitUntil: "networkidle" });
      await navPage.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "About" }).click();
      await navPage.waitForURL("**/#about");
      await navPage.locator("#about[data-highlighted='true']").waitFor({ state: "visible", timeout: 2500 });
      await navPage.locator('#about-label .section-highlight-glow').waitFor({ state: "visible" });
      await navPage.locator('.nav-desktop__link[href="/#about"][aria-current="location"]').waitFor();
      await workLink.click();
      await navPage.locator("#work-label .section-highlight-glow").waitFor();
      assert.equal(await navPage.locator(".section-highlight-glow").count(), 1);
      await navCtx.close();

      // Interactive tests: Mobile navigation unmounted when closed, animated mount/unmount,
      // Escape close, transparent mobile header on scroll, route-change auto-close,
      // scroll-to-top hiding while menu open, and touch background positioning
      const mobileCtx = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 844 } });
      const mobilePage = await mobileCtx.newPage();
      await mobilePage.goto(BASE_URL, { waitUntil: "networkidle" });
      assert.equal(
        await mobilePage.locator("meta[name='theme-color']").count(),
        0,
        "meta[name=theme-color] should be omitted so Safari never paints a dark theme-color strip"
      );
      assert.equal(
        await mobilePage.locator("#mobile-nav-drawer").count(),
        0,
        "Closed mobile navigation overlay must not remain mounted in the DOM"
      );
      assert.equal(await mobilePage.locator(".safari-edge-optout").count(), 0);
      // The field must cover the document even during rapid scrolls. A
      // viewport-sized scene translated after each scroll event fails here.
      assert.equal(await mobilePage.locator(".ambient-field").isVisible(), true);
      const waves = await mobilePage.request.get(BASE_URL + "/ambient-waves.svg");
      assert.equal(waves.status(), 200);
      await mobilePage.evaluate(async () => {
        for (const top of [1250, 2800, 0, 1800, document.body.scrollHeight, 900]) {
          window.scrollTo({ top, behavior: "instant" });
          await new Promise(requestAnimationFrame);
          for (const selector of [".ambient-scene", ".ambient-bg"]) {
            const layer = document.querySelector(selector);
            const rect = layer.getBoundingClientRect();
            const style = getComputedStyle(layer);
            if (
              style.position !== "absolute" || style.transform !== "none" ||
              Math.abs(rect.top + window.scrollY) > 1 ||
              rect.bottom + window.scrollY < document.body.scrollHeight - 1
            ) {
              throw new Error(selector + " lost document coverage at " + window.scrollY);
            }
          }
        }
      });
      await mobilePage.waitForFunction(() => window.scrollY > 0);
      const mobileHeaderBg = await mobilePage.evaluate(() =>
        window.getComputedStyle(document.querySelector(".site-header")).backgroundColor
      );
      assert.equal(mobileHeaderBg, "rgba(0, 0, 0, 0)", "Mobile site-header must stay transparent on scroll");
      await mobilePage.getByRole("button", { name: "Scroll to top" }).waitFor({ state: "visible" });

      // Opening mobile menu hides scroll-to-top button and mounts drawer
      await mobilePage.getByRole("button", { name: "Open navigation menu" }).click();
      await mobilePage.locator("#mobile-nav-drawer").waitFor({ state: "visible" });
      await mobilePage.getByRole("button", { name: "Scroll to top" }).waitFor({ state: "detached" });
      await mobilePage.keyboard.press("Escape");
      await mobilePage.locator("#mobile-nav-drawer").waitFor({ state: "detached" });

      // Open again and navigate to /resume to verify route change unmounts overlay cleanly
      await mobilePage.getByRole("button", { name: "Open navigation menu" }).click();
      await mobilePage.locator("#mobile-nav-drawer").waitFor({ state: "visible" });
      await mobilePage.evaluate(() => {
        document.addEventListener("animationstart", event => {
          if (event.animationName === "report-in") document.documentElement.dataset.sawSlide = "yes";
        });
      });
      await mobilePage.locator("#mobile-nav-drawer").getByRole("link", { name: /Résumé/ }).click();
      await mobilePage.waitForURL("**/resume");
      await mobilePage.waitForFunction(() => !document.documentElement.dataset.reportSlide);
      assert.equal(await mobilePage.locator("html").getAttribute("data-saw-slide"), "yes");
      await mobilePage.locator("#mobile-nav-drawer").waitFor({ state: "detached" });

      await mobilePage.goto(BASE_URL, { waitUntil: "networkidle" });
      await mobilePage.locator("#work").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
      const housingCard = mobilePage.locator('.work-card[href="/projects/housing-price-prediction"]');
      assert.equal(await housingCard.locator("svg circle").count(), 18);
      await mobilePage.locator(".work-card").first().click();
      await mobilePage.waitForURL("**/projects/toronto-road-safety");
      await mobilePage.waitForFunction(() => !document.documentElement.dataset.reportSlide);
      assert.equal(await mobilePage.evaluate(() => scrollY), 0);
      await mobilePage.locator('main a[href="/#work"]').click();
      await mobilePage.waitForURL(BASE_URL + "/");
      await mobilePage.waitForFunction(() => !document.documentElement.dataset.reportSlide);
      assert.ok(await mobilePage.locator(".work-card").first().evaluate(el => el === document.activeElement));
      await mobileCtx.close();
      // The same two project actions dock after the header scrolls away, remain
      // focusable, and never compete with the mobile menu or scroll-to-top control.
      const projectSources = [
        ["toronto-road-safety", "https://github.com/Bradramnarinesingh/toronto-road-safety-analytics", "Repository"],
        ["inventory-management", "https://github.com/Bradramnarinesingh/Portfolio-Website/blob/master/components/inventory/InventorySandbox.tsx", "Demo source"],
        ["news-credibility-classifier", "https://github.com/Bradramnarinesingh/fake-news-detector", "Repository"],
        ["housing-price-prediction", "https://github.com/Bradramnarinesingh/House-Prices-Prediction", "Repository"],
      ];
      for (const width of [320, 768, 1440]) {
        const page = await browser.newPage({
          viewport: { width, height: 844 }, hasTouch: width < 1024, reducedMotion: "reduce",
        });
        for (const [slug, source, label] of projectSources) {
          await page.goto(BASE_URL + "/projects/" + slug, { waitUntil: "networkidle" });
          const actions = page.getByRole("navigation", { name: "Project actions" });
          const back = actions.getByRole("link", { name: "Selected Work", exact: true });
          const repository = actions.getByRole("link", { name: label, exact: true });
          await actions.locator("a").first().waitFor({ state: "visible" });
          assert.equal(await actions.getAttribute("data-docked"), "false");
          assert.equal(await repository.getAttribute("href"), source);
          assert.equal(await repository.getAttribute("target"), "_blank");
          const inlineBack = await back.elementHandle();
          await page.evaluate(() => window.scrollTo({ top: 1100, behavior: "instant" }));
          await page.waitForFunction(() => document.documentElement.dataset.caseStudyDock === "true");
          assert.equal(await actions.getAttribute("data-docked"), "true");
          assert.ok(await back.evaluate((el, original) => el === original, inlineBack));
          const geometry = await actions.evaluate(el => {
            const box = el.getBoundingClientRect();
            const topButton = document.querySelector(".scroll-top-btn")?.getBoundingClientRect();
            return {
              position: getComputedStyle(el).position,
              inViewport: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight,
              overlap: topButton && box.left < topButton.right && box.right > topButton.left &&
                box.top < topButton.bottom && box.bottom > topButton.top,
              minHeight: Math.min(...Array.from(el.querySelectorAll("a"), a => a.getBoundingClientRect().height)),
            };
          });
          assert.equal(geometry.position, "fixed");
          assert.ok(geometry.inViewport, width + "px " + slug + " dock outside viewport");
          assert.ok(!geometry.overlap, width + "px " + slug + " overlaps scroll-to-top");
          assert.ok(geometry.minHeight >= 44, "Project actions must have accessible touch targets");
          await repository.focus();
          assert.ok(await repository.evaluate(el => el === document.activeElement));

          if (width === 320 && slug === "toronto-road-safety") {
            await page.getByRole("button", { name: "Open navigation menu" }).click();
            await actions.waitFor({ state: "hidden" });
            await page.keyboard.press("Escape");
            await page.locator("#mobile-nav-drawer").waitFor({ state: "detached" });
            await actions.waitFor({ state: "visible" });
            await page.screenshot({ path: "playwright-report/screenshots/project_dock_320.png" });
          } else if (slug === "toronto-road-safety") {
            await page.screenshot({ path: `playwright-report/screenshots/project_dock_${width}.png` });
          }
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
          await page.waitForFunction(() => !document.documentElement.dataset.caseStudyDock);
          assert.equal(await actions.getAttribute("data-docked"), "false");
          if (slug === "housing-price-prediction") {
            await page.evaluate(() => window.scrollTo({ top: 900, behavior: "instant" }));
            await page.waitForFunction(() => document.documentElement.dataset.caseStudyDock === "true");
            await back.press("Enter");
            await page.waitForURL(BASE_URL + "/#work");
            await page.waitForFunction(() => !document.documentElement.dataset.caseStudyDock);
            await actions.waitFor({ state: "hidden" });
          }
        }
        await page.close();
      }

      // A browser traversal should restore the actual page, including controls,
      // without running a second slide over the browser's own gesture.
      for (const width of [390, 1440]) {
        const page = await browser.newPage({ hasTouch: width === 390, viewport: { width, height: 844 } });
        await page.goto(BASE_URL, { waitUntil: "networkidle" });
        const card = page.locator('.work-card[href="/projects/housing-price-prediction"]');
        await card.evaluate(el => {
          // A reveal or Playwright auto-scroll may move the card before activation.
          el.addEventListener("click", () => { document.body.dataset.departure = String(scrollY); }, { once: true });
          el.scrollIntoView({ block: "center", behavior: "instant" });
        });
        const original = await card.elementHandle();
        await card.click();
        await page.waitForURL("**/projects/housing-price-prediction");
        const homeY = Number(await page.locator("body").getAttribute("data-departure"));
        assert.ok(homeY > 0);
        await page.waitForFunction(() => !document.documentElement.dataset.reportSlide);
        await page.locator("#price-year").press("Home");
        await page.locator("#price-year").blur();
        const reportY = await page.evaluate(async () => {
          window.scrollTo({ top: 610, behavior: "instant" });
          document.addEventListener("animationstart", e => {
            if (/^(report|work|card-expand)-/.test(e.animationName)) document.body.dataset.duplicateSlide = "yes";
          });
          await new Promise(requestAnimationFrame);
          return scrollY;
        });
        await page.goBack();
        assert.ok(reportY > 0);
        await card.waitFor({ state: "visible" });
        assert.ok(await original.evaluate(el => el.isConnected && el.getClientRects().length > 0));
        const settledY = () => page.evaluate(() => new Promise(resolve =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(scrollY)))));
        assert.equal(await settledY(), homeY);
        await page.goForward();
        await page.locator("#price-year").waitFor({ state: "visible" });
        assert.equal(await page.locator("#price-year").inputValue(), "2005");
        assert.equal(await settledY(), reportY);
        assert.equal(await page.locator("body").getAttribute("data-duplicate-slide"), null);
        assert.equal(await page.locator("main").evaluate(el => el.getAnimations().length), 0);
        await page.close();
      }

      // Interactive tests: Toronto Road Safety Analytics 158-neighbourhood choropleth & trends
      const colCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const colPage = await colCtx.newPage();
      await colPage.goto(`${BASE_URL}/projects/toronto-road-safety`, { waitUntil: "networkidle" });
      const polyCount = await colPage.locator("#map svg[role='group'] path[role='button']").count();
      assert.equal(polyCount, 158, `Expected 158 neighbourhood choropleth polygons, found ${polyCount}`);
      await colPage.getByRole("tab", { name: "Per Road km" }).click();
      await colPage.getByText("Yonge-Bay Corridor").first().waitFor({ state: "visible" });
      await colPage.getByRole("button", { name: "Monthly" }).click();
      await colPage.getByText("550").first().waitFor({ state: "visible" });
      await colPage.getByRole("button", { name: "View data table" }).click();
      await colPage.getByText("1,173").first().waitFor({ state: "visible" });
      await colPage.getByRole("button", { name: "Indexes", exact: true }).click();
      await colPage.getByText("GiST & Partial Indexing").first().waitFor({ state: "visible" });
      const rankings = colPage.getByLabel("Largest changes");
      const before = await rankings.innerText();
      await colPage.getByLabel("Start year").selectOption("2023");
      assert.notEqual(await rankings.innerText(), before);
      const disclosure = colPage.locator("details.disclosure").first();
      for (const open of [false, true]) {
        await disclosure.locator("summary").press("Enter");
        await disclosure.evaluate(async el => Promise.all(el.getAnimations().map(a => a.finished)));
        await colPage.waitForFunction(expected => document.querySelector("details.disclosure").open === expected, open);
      }
      await colPage.goto(`${BASE_URL}/projects/toronto-road-safety?metric=road_length&pins=119#validation`, { waitUntil: "networkidle" });
      await colPage.locator("#validation[open]").waitFor();
      assert.equal(await colPage.locator('#map path[aria-pressed="true"]').count(), 1);
      assert.equal(await colPage.getByRole("tab", { name: "Per Road km" }).getAttribute("aria-selected"), "true");
      await colCtx.close();

      // Interactive tests: Inventory Management CRUD + CSV validation
      const invCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const invPage = await invCtx.newPage();
      await invPage.goto(`${BASE_URL}/projects/inventory-management`, { waitUntil: "networkidle" });
      await invPage.getByRole("button", { name: "Load sample CSV" }).click();
      await invPage.getByRole("button", { name: "Validate CSV rows" }).click();
      await invPage.getByText(/502\.00 in stock/).waitFor({ state: "visible" });
      await invPage.getByRole("button", { name: "Import 2 valid row(s)" }).click();
      await invPage.getByText("HDW-1099-STL").first().waitFor({ state: "visible" });
      await invPage.getByRole("button", { name: "Reset demo data" }).click();
      await invCtx.close();

      // Interactive tests: News Credibility Classifier inspector
      const nlpCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const nlpPage = await nlpCtx.newPage();
      await nlpPage.goto(`${BASE_URL}/projects/news-credibility-classifier`, { waitUntil: "networkidle" });
      await nlpPage.locator("#nlp-sample-input").fill("BREAKING!!! Urgent test alert???");
      await nlpPage.getByText("0.3333").first().waitFor({ state: "visible" });
      await nlpPage.getByRole("button", { name: "Pin headline" }).click();
      await nlpPage.getByRole("button", { name: "Remove ! and ?" }).click();
      await nlpPage.getByText(/Same cleaned words.*0.3333 → 0.0000/).waitFor({ state: "visible" });
      await nlpCtx.close();

      // Interactive tests: Housing explorer
      const houseCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      const housePage = await houseCtx.newPage();
      await housePage.goto(`${BASE_URL}/projects/housing-price-prediction`, { waitUntil: "networkidle" });
      await housePage.getByRole("button", { name: "Brampton" }).click();
      await housePage.getByText("+317.2%").first().waitFor({ state: "visible" });
      await housePage.getByRole("slider", { name: "Explore resale year" }).press("Home");
      await housePage.getByText("Brampton · 2005").waitFor({ state: "visible" });
      await houseCtx.grantPermissions(["clipboard-read", "clipboard-write"]);
      const historyLength = await housePage.evaluate(() => history.length);
      await housePage.getByRole("button", { name: "Copy view" }).click();
      await housePage.getByRole("button", { name: "Copied" }).waitFor();
      assert.equal(await housePage.evaluate(() => history.length), historyLength);
      const view = await housePage.evaluate(() => navigator.clipboard.readText());
      assert.equal(new URL(view).origin, BASE_URL);
      await housePage.goto(view, { waitUntil: "networkidle" });
      await housePage.getByText("Brampton · 2005").waitFor();
      await housePage.evaluate(() => window.scrollTo({ top: 780, behavior: "instant" }));
      await housePage.getByRole("link", { name: "Selected Work", exact: true }).evaluate(link => link.click());
      await housePage.waitForURL("**/#work");
      await housePage.waitForFunction(() => !document.documentElement.dataset.reportSlide);
      await housePage.goBack();
      await housePage.locator("#price-year").waitFor({ state: "visible" });
      // Allow any browser-initiated fragment scroll to complete.
      await housePage.waitForTimeout(650);
      assert.equal(await housePage.evaluate(() => scrollY), 780);
      await houseCtx.close();

      // Interactive tests: Reduced motion + custom 404 page
      const rmCtx = await browser.newContext({
        viewport: { width: 1280, height: 800 },
        reducedMotion: "reduce",
      });
      const rmPage = await rmCtx.newPage();
      await rmPage.goto(`${BASE_URL}/missing-page-check`, { waitUntil: "networkidle" });
      await rmPage.getByText("404 · Page Not Found").waitFor({ state: "visible" });
      await rmCtx.close();

      console.log(
        "All Playwright E2E, 158-neighbourhood choropleth, redirect, continuous resize, orientation, security header, and interactive checks passed!"
      );
    } finally {
      await browser.close();
    }
  } finally {
    if (process.platform === "win32" && server.pid) {
      spawn("taskkill", ["/pid", String(server.pid), "/t", "/f"], { stdio: "ignore" });
    } else {
      server.kill("SIGTERM");
    }
  }
}

run()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("E2E verification failed:", err);
    process.exit(1);
  });

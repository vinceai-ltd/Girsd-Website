import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const BASE = "http://localhost:3000";
const SHOT_DIR = path.resolve("docs/audit/screenshots/ceo-corrections");
fs.mkdirSync(SHOT_DIR, { recursive: true });

const VIEWPORTS = [320, 375, 390, 414, 768, 1024, 1440, 1920];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const report = {
    viewports: {},
    routes: {},
    subdomainAnd404: {},
    accordion: {},
    axe: {},
    screenshots: [],
  };

  try {
    // 1. Check all routes & subdomain / 404 handling
    const routeChecks = [
      "/",
      "/events",
      "/events/conferences",
      "/events/icmrisd-2027",
      "/events/oxford-2027",
      "/events/icgietsd-2027",
      "/events/icmr-2025",
      "/events/icset-2025",
      "/events/fullstack-workshop-2026",
    ];

    for (const r of routeChecks) {
      const res = await fetch(`${BASE}${r}`);
      assert.equal(res.status, 200, `Expected 200 for ${r}, got ${res.status}`);
      report.routes[r] = res.status;
    }

    // Check duplicate prefix redirect
    const dupRes = await fetch(`${BASE}/events/conferences/events/oxford-2027`, {
      redirect: "manual",
    });
    assert.ok(
      dupRes.status === 308 || dupRes.status === 307 || dupRes.status === 301,
      `Expected redirect for duplicate prefix, got ${dupRes.status}`
    );
    const dupFollow = await fetch(`${BASE}/events/conferences/events/oxford-2027`);
    assert.equal(dupFollow.status, 200, "Duplicate prefix redirect should resolve to 200");
    report.subdomainAnd404.duplicatePrefixRedirect = `${dupRes.status} -> ${dupFollow.status}`;

    // Check nonexistent slug returns 404
    const notFoundRes = await fetch(`${BASE}/events/nonexistent-conference-9999`);
    assert.equal(notFoundRes.status, 404, "Expected 404 for nonexistent event");
    report.subdomainAnd404.nonexistentEvent = notFoundRes.status;

    // 2. Desktop inspection & screenshots (1440x900)
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    // Homepage slides + country + no prices in carousel
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.waitForTimeout(400);

    // Check no duplicate static hero above slideshow
    const heroSections = await page.locator("main > section, section[aria-roledescription='carousel']").count();
    assert.ok(heroSections >= 1, "Homepage carousel should exist");
    const firstSectionRole = await page.locator("main section").first().getAttribute("aria-roledescription");
    assert.equal(firstSectionRole, "carousel", "First homepage section must be the carousel immediately below header");

    const slideHeight = await page.locator("section[aria-roledescription='carousel']").evaluate((el) => el.getBoundingClientRect().height);
    assert.ok(slideHeight >= 600, `Expected ~80% viewport height (>=600px at 900px), got ${slideHeight}`);

    // Check Country column & no "Venue announcement forthcoming"
    const bodyText = await page.locator("main").innerText();
    assert.ok(!bodyText.includes("Venue Status"), "Venue Status must be replaced with Country");
    assert.ok(!bodyText.includes("Venue announcement forthcoming"), "Venue announcement forthcoming must be removed from homepage");
    assert.ok(!bodyText.includes("From £"), "No From £ prices on homepage");

    // Capture all 4 homepage slides (desktop & mobile)
    const tabs = page.locator("section[aria-roledescription='carousel'] [role='tab']");
    for (let i = 0; i < 4; i++) {
      await tabs.nth(i).click();
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(350);
      const file = `desktop-home-slide-${i + 1}.png`;
      await page.screenshot({ path: path.join(SHOT_DIR, file) });
      report.screenshots.push(file);
    }

    // Check Executive Education slide buttons
    await tabs.nth(1).click();
    await page.waitForTimeout(200);
    await assert.doesNotReject(() => page.getByRole("link", { name: /Explore Executive Portfolio/i }).waitFor({ state: "visible" }));
    await assert.doesNotReject(() => page.getByRole("link", { name: /Speak to a Programme Advisor/i }).waitFor({ state: "visible" }));

    // Event directory (/events and /events/conferences) - no £ prices
    for (const dirPath of ["/events", "/events/conferences"]) {
      await page.goto(`${BASE}${dirPath}`, { waitUntil: "networkidle" });
      const cardsText = await page.locator("section[aria-labelledby='event-directory-heading']").innerText();
      assert.ok(!/£\d+/.test(cardsText), `Found unexpected price in ${dirPath}`);
      if (dirPath === "/events") {
        await page.screenshot({ path: path.join(SHOT_DIR, "desktop-events-directory.png"), fullPage: true });
        report.screenshots.push("desktop-events-directory.png");
      }
    }

    // Individual Event Pages: Bangkok, Oxford, Tbilisi
    for (const [slug, name] of [
      ["icmrisd-2027", "bangkok"],
      ["oxford-2027", "oxford"],
      ["icgietsd-2027", "tbilisi"],
    ]) {
      await page.goto(`${BASE}/events/${slug}`, { waitUntil: "networkidle" });
      await page.waitForTimeout(300);

      // Cover height ~80%
      const coverHeight = await page.locator("main section").first().evaluate((el) => el.getBoundingClientRect().height);
      assert.ok(coverHeight >= 600, `Expected event cover >= 600px on ${slug}, got ${coverHeight}`);

      // No Agenda heading or section
      const pageText = await page.locator("main").innerText();
      assert.ok(!/\bAgenda\b/i.test(pageText), `Agenda section must not appear on ${slug}`);
      assert.ok(!pageText.includes("About the Event"), `About the Event must be replaced with About the Conference on ${slug}`);

      // Pricing must exist in Registration & Pricing tab panel
      const regTab = page.getByRole("tab", { name: /Registration & Pricing/i });
      await regTab.click();
      await page.waitForTimeout(200);
      const regPanelText = await page.getByRole("tabpanel").innerText();
      assert.ok(/£\d+/.test(regPanelText), `Expected ticket pricing in Registration & Pricing on ${slug}`);

      // Reset back to first tab for clean initial state screenshot
      await page.getByRole("tab").first().click();
      await page.waitForTimeout(150);

      await page.screenshot({ path: path.join(SHOT_DIR, `desktop-event-${name}.png`) });
      report.screenshots.push(`desktop-event-${name}.png`);

      if (slug === "oxford-2027") {
        // Verify side-by-side tablist + right-side content panel
        const aboutTab = page.getByRole("tab", { name: /About the Conference/i });
        assert.equal(await aboutTab.getAttribute("aria-selected"), "true");

        // Click Themes & Tracks -> displays on the right side
        const themesTab = page.getByRole("tab", { name: /Themes & Tracks/i });
        await themesTab.click();
        await page.waitForTimeout(250);
        assert.equal(await themesTab.getAttribute("aria-selected"), "true");
        assert.equal(await aboutTab.getAttribute("aria-selected"), "false");
        await page.locator("#event-details").scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(SHOT_DIR, "desktop-oxford-themes-expanded.png") });
        report.screenshots.push("desktop-oxford-themes-expanded.png");

        // Click Why Take Part? -> switches right-side panel
        const whyTab = page.getByRole("tab", { name: /Why Take Part\?/i });
        await whyTab.click();
        await page.waitForTimeout(250);
        assert.equal(await whyTab.getAttribute("aria-selected"), "true");
        assert.equal(await themesTab.getAttribute("aria-selected"), "false");
        await page.locator("#event-details").scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(SHOT_DIR, "desktop-oxford-why-expanded.png") });
        report.screenshots.push("desktop-oxford-why-expanded.png");

        // Click Registration & Pricing -> displays ticket tiers on the right side
        await regTab.click();
        await page.waitForTimeout(250);
        assert.equal(await regTab.getAttribute("aria-selected"), "true");
        await page.locator("#event-details").scrollIntoViewIfNeeded();
        await page.screenshot({ path: path.join(SHOT_DIR, "desktop-oxford-registration-pricing.png") });
        report.screenshots.push("desktop-oxford-registration-pricing.png");
      }
    }

    report.accordion.verified = true;

    // 3. Axe accessibility checks
    for (const axePath of ["/", "/events", "/events/icmrisd-2027", "/events/oxford-2027", "/events/icgietsd-2027"]) {
      await page.goto(`${BASE}${axePath}`, { waitUntil: "networkidle" });
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze();
      report.axe[axePath] = results.violations.length;
      if (results.violations.length > 0) {
        console.error(`Axe violations on ${axePath}:`, results.violations.map((v) => `${v.id} (${v.nodes.length})`));
      }
      assert.equal(results.violations.length, 0, `Expected 0 Axe WCAG AA violations on ${axePath}`);
    }

    // 4. Responsive overflow checks across all 8 viewports
    for (const width of VIEWPORTS) {
      await page.setViewportSize({ width, height: 844 });
      for (const vpPath of ["/", "/events", "/events/oxford-2027"]) {
        await page.goto(`${BASE}${vpPath}`, { waitUntil: "networkidle" });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        assert.equal(overflow, false, `Horizontal overflow detected at ${width}px on ${vpPath}`);
      }
      report.viewports[width] = "PASS (no horizontal overflow)";
    }

    // 5. Mobile screenshots (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SHOT_DIR, "mobile-home-slide-1.png") });
    report.screenshots.push("mobile-home-slide-1.png");

    await page.goto(`${BASE}/events`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SHOT_DIR, "mobile-events-directory.png") });
    report.screenshots.push("mobile-events-directory.png");

    await page.goto(`${BASE}/events/oxford-2027`, { waitUntil: "networkidle" });
    await page.screenshot({ path: path.join(SHOT_DIR, "mobile-event-oxford.png") });
    report.screenshots.push("mobile-event-oxford.png");

    console.log("CEO_CORRECTIONS_VERIFICATION_PASS");
    console.log(JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error("VERIFICATION_FAILED:", err);
  process.exit(1);
});

import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.LOCAL_BASE_URL || "http://localhost:3003";
const OUT_DIR = path.join(process.cwd(), "docs/audit/ceo-review-screenshots");
fs.mkdirSync(OUT_DIR, { recursive: true });

async function verifyButtonPair(primary, secondary) {
  const primaryBox = await primary.boundingBox();
  const secondaryBox = await secondary.boundingBox();
  assert.ok(primaryBox && primaryBox.height >= 48, `Primary CTA height expected >= 48, got ${primaryBox?.height}`);
  assert.ok(secondaryBox && secondaryBox.height >= 48, `Secondary CTA height expected >= 48, got ${secondaryBox?.height}`);

  const styles = await Promise.all([
    primary.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, color: cs.color, fw: cs.fontWeight };
    }),
    secondary.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { bg: cs.backgroundColor, color: cs.color, fw: cs.fontWeight };
    }),
  ]);
  assert.equal(styles[0].bg, "rgb(212, 175, 87)", `Expected #D4AF57 bg, got ${styles[0].bg}`);
  assert.equal(styles[0].color, "rgb(7, 27, 51)", `Expected #071B33 text, got ${styles[0].color}`);
  assert.equal(styles[1].bg, "rgba(0, 0, 0, 0)", `Expected transparent bg on secondary CTA, got ${styles[1].bg}`);
  assert.equal(styles[1].color, "rgb(255, 255, 255)", `Expected white text on secondary CTA, got ${styles[1].color}`);
  return styles;
}

async function main() {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();

  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  const acceptBtn = page.getByRole("button", { name: "Accept all" });
  if (await acceptBtn.isVisible().catch(() => false)) {
    await acceptBtn.click();
  }

  const slideFiles = [
    "slide-1-conferences.png",
    "slide-2-executive-education.png",
    "slide-3-awards.png",
    "slide-4-membership.png",
  ];

  const carousel = page.locator('section[aria-label="GIRSD Programme Highlights"]');
  await carousel.scrollIntoViewIfNeeded();

  for (let i = 0; i < slideFiles.length; i++) {
    await carousel.locator('button[role="tab"]').nth(i).click();
    await page.waitForTimeout(350);
    await carousel.screenshot({ path: path.join(OUT_DIR, slideFiles[i]) });

    if (i === 1) {
      const primary = carousel.getByRole("link", { name: /Explore Executive Portfolio/i });
      const secondary = carousel.getByRole("link", { name: /Speak to a Programme Advisor/i });
      assert.equal(await primary.getAttribute("href"), "/courses#portfolio");
      assert.ok((await secondary.getAttribute("href"))?.includes("/contact?enquiry=advisor"));
      const styles = await verifyButtonPair(primary, secondary);
      console.log("✔ Homepage Slide 2 Executive Education buttons verified:", styles);
    }
  }

  // Verify /courses hero buttons
  await page.goto(`${BASE_URL}/courses`, { waitUntil: "networkidle" });
  const coursesPrimary = page.getByRole("link", { name: /Explore Executive Portfolio/i }).first();
  const coursesSecondary = page.getByRole("link", { name: /Speak to a Programme Advisor/i }).first();
  const coursesStyles = await verifyButtonPair(coursesPrimary, coursesSecondary);
  await page.screenshot({ path: path.join(OUT_DIR, "courses-hero-buttons.png") });
  console.log("✔ /courses hero Executive Education buttons verified:", coursesStyles);

  // Mobile 390x844 screenshot of Slide 2
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/`, { waitUntil: "networkidle" });
  const mobileCarousel = page.locator('section[aria-label="GIRSD Programme Highlights"]');
  await mobileCarousel.scrollIntoViewIfNeeded();
  await mobileCarousel.locator('button[role="tab"]').nth(1).click();
  await page.waitForTimeout(350);
  await mobileCarousel.screenshot({ path: path.join(OUT_DIR, "slide-2-executive-education-mobile.png") });

  // Verify /contact?enquiry=advisor auto-selects Course enquiry and preserves context
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE_URL}/contact?enquiry=advisor`, { waitUntil: "networkidle" });
  const subjectVal = await page.locator("#subject").inputValue();
  const messageVal = await page.locator("#message").inputValue();
  assert.equal(subjectVal, "Course enquiry", `Expected Course enquiry selected, got ${subjectVal}`);
  assert.ok(messageVal.includes("Executive Education Advisory Enquiry"), "Expected advisory context in message");
  await page.screenshot({ path: path.join(OUT_DIR, "advisor-contact-form.png") });
  console.log("✔ /contact?enquiry=advisor verified:", subjectVal);

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

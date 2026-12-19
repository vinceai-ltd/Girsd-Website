import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const OUT_DIR = path.join(process.cwd(), "docs/audit/visual-review");
fs.mkdirSync(OUT_DIR, { recursive: true });

const PAGES = [
  { name: "home", path: "/" },
  { name: "about", path: "/about" },
  { name: "conferences", path: "/events/conferences" },
  { name: "bangkok-2027", path: "/events/icmrisd-2027" },
  { name: "oxford-2027", path: "/events/oxford-2027" },
  { name: "tbilisi-2027", path: "/events/icgietsd-2027" },
  { name: "courses", path: "/courses" },
  { name: "course-ai-governance", path: "/courses/caig-certificate-in-ai-governance" },
  { name: "course-business-analysis", path: "/courses/ciba-certificate-in-business-analysis" },
  { name: "membership", path: "/membership" },
  { name: "awards", path: "/awards" },
  { name: "workshops", path: "/events/workshops" },
  { name: "internship", path: "/internship" },
  { name: "partner", path: "/partner" },
  { name: "verify-certificate", path: "/verify-certificate" },
  { name: "contact", path: "/contact" },
  { name: "login", path: "/login" },
  { name: "register", path: "/register" },
  { name: "checkout-prelogin", path: "/checkout?type=course&course=caig-certificate-in-ai-governance" },
];

const VIEWPORTS = [320, 375, 390, 414, 768, 1024, 1440, 1920];

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();

const consoleErrors = [];
page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(`${page.url()}: ${msg.text()}`);
});

const report = { pages: [], viewports: [], axe: [] };

for (const p of PAGES) {
  await page.setViewportSize({ width: 1440, height: 900 });
  const res = await page.goto(`${BASE}${p.path}`, { waitUntil: "networkidle" });
  const status = res?.status() ?? 0;
  await page.screenshot({ path: path.join(OUT_DIR, `${p.name}-desktop.png`), fullPage: false });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT_DIR, `${p.name}-mobile.png`), fullPage: false });

  report.pages.push({ name: p.name, path: p.path, status });
}

// Full-page homepage screenshots (desktop + mobile)
await page.setViewportSize({ width: 1440, height: 900 });
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
await page.screenshot({ path: path.join(OUT_DIR, "home-desktop-full.png"), fullPage: true });
await page.setViewportSize({ width: 375, height: 812 });
await page.waitForTimeout(200);
await page.screenshot({ path: path.join(OUT_DIR, "home-mobile-full.png"), fullPage: true });

// Short browser recording of interactive features (conference map, course search, membership calculator)
const recContext = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: OUT_DIR, size: { width: 1280, height: 800 } },
});
const recPage = await recContext.newPage();
await recPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
await recPage.getByRole("button", { name: /Oxford/i }).first().click();
await recPage.waitForTimeout(400);
await recPage.goto(`${BASE}/courses`, { waitUntil: "networkidle" });
await recPage.fill("#course-search", "AI");
await recPage.waitForTimeout(400);
await recPage.goto(`${BASE}/membership`, { waitUntil: "networkidle" });
await recPage.selectOption("#calc-tier", "member-industry");
await recPage.waitForTimeout(400);
await recContext.close();

// Reduced-motion check
const rmContext = await browser.newContext({ reducedMotion: "reduce" });
const rmPage = await rmContext.newPage();
await rmPage.goto(`${BASE}/`, { waitUntil: "networkidle" });
await rmContext.close();

// Responsive overflow checks on homepage across all 8 viewports
await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
for (const w of VIEWPORTS) {
  await page.setViewportSize({ width: w, height: 800 });
  await page.waitForTimeout(100);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  report.viewports.push({ width: w, horizontalOverflow: overflow });
}

// Axe accessibility checks on core pages
for (const p of ["/", "/events/conferences", "/courses", "/membership", "/verify-certificate", "/checkout?type=course&course=caig-certificate-in-ai-governance"]) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${BASE}${p}`, { waitUntil: "networkidle" });
  const results = await new AxeBuilder({ page }).analyze();
  report.axe.push({
    path: p,
    violations: results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length })),
  });
}

await browser.close();

const indexLines = [
  "# Visual Review Screenshot Index",
  "",
  `Captured ${PAGES.length * 2} screenshots (desktop 1440px & mobile 375px) across ${PAGES.length} routes.`,
  "",
  "| Page | Route | HTTP Status | Desktop | Mobile |",
  "| :--- | :--- | :--- | :--- | :--- |",
  ...report.pages.map(
    (p) => `| ${p.name} | \`${p.path}\` | ${p.status} | \`${p.name}-desktop.png\` | \`${p.name}-mobile.png\` |`
  ),
  "",
  "## Responsive Horizontal Overflow Check (Homepage)",
  ...report.viewports.map((v) => `- ${v.width}px: ${v.horizontalOverflow ? "OVERFLOW" : "OK (no overflow)"}`),
  "",
  "## Accessibility (Axe) Summary",
  ...report.axe.map((a) => `- \`${a.path}\`: ${a.violations.length} violation(s) ${a.violations.map((v) => `[${v.impact}: ${v.id} (${v.nodes})]`).join(", ")}`),
  "",
  `## Console Errors: ${consoleErrors.length}`,
  ...consoleErrors.map((e) => `- ${e}`),
];

fs.writeFileSync(path.join(OUT_DIR, "INDEX.md"), indexLines.join("\n"));
console.log(JSON.stringify({ pages: report.pages.length, viewports: report.viewports, axe: report.axe, consoleErrors: consoleErrors.length }, null, 2));

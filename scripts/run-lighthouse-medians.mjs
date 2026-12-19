import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3001";
const OUT_DIR = path.join(process.cwd(), "docs/audit/lighthouse");
fs.mkdirSync(OUT_DIR, { recursive: true });

const ROUTES = [
  { name: "home", path: "/" },
  { name: "conferences", path: "/events/conferences" },
  { name: "courses", path: "/courses" },
  { name: "membership", path: "/membership" },
  { name: "awards", path: "/awards" },
  { name: "verify-certificate", path: "/verify-certificate" },
];

function median(arr) {
  const s = [...arr].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

const summary = [];

for (const r of ROUTES) {
  const perf = [];
  const a11y = [];
  const bp = [];
  const seo = [];
  for (let run = 1; run <= 3; run++) {
    const outFile = path.join(OUT_DIR, `${r.name}-run${run}.json`);
    execFileSync(
      "npx",
      [
        "lighthouse",
        `${BASE}${r.path}`,
        "--chrome-flags=--headless --no-sandbox",
        "--only-categories=performance,accessibility,best-practices,seo",
        "--output=json",
        `--output-path=${outFile}`,
        "--quiet",
      ],
      { stdio: "inherit" }
    );
    const data = JSON.parse(fs.readFileSync(outFile, "utf8"));
    perf.push(Math.round(data.categories.performance.score * 100));
    a11y.push(Math.round(data.categories.accessibility.score * 100));
    bp.push(Math.round(data.categories["best-practices"].score * 100));
    seo.push(Math.round(data.categories.seo.score * 100));
  }
  summary.push({
    route: r.path,
    runs: { perf, a11y, bp, seo },
    median: {
      performance: median(perf),
      accessibility: median(a11y),
      bestPractices: median(bp),
      seo: median(seo),
    },
  });
}

fs.writeFileSync(path.join(OUT_DIR, "medians.json"), JSON.stringify(summary, null, 2));
console.log(JSON.stringify(summary, null, 2));

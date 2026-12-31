// Renders docs/themes.png and updates the theme count in README.md from the
// built-in palettes: node scripts/theme-gallery.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { palettes } from "../src/themes/palettes.js";

const card = (p) => `
  <div class="card" style="background:${p.bg};color:${p.text};border-color:${p.line}">
    <div class="bar" style="background:${p.panel};border-color:${p.line}">
      <span class="dot" style="background:${p.accent}"></span>
      <b>${p.name}</b>
    </div>
    <div class="body">
      <div class="row" style="background:${p.raised};border-color:${p.line}">
        <span class="tag" style="background:${p.accent};color:${p.bg}">Task</span>
        <span>Ship the thing</span>
      </div>
      <div class="row" style="background:${p.raised};border-color:${p.line}">
        <span class="tag" style="background:${p.accent2};color:${p.bg}">Bug</span>
        <span style="color:${p.accent}">Fix the other thing</span>
      </div>
    </div>
  </div>`;

const html = `<style>
  *{box-sizing:border-box}
  body{margin:0;padding:24px;background:#fff;font:14px -apple-system,Segoe UI,sans-serif;
    display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:max-content;align-items:start;gap:16px;width:960px}
  .card{border:1px solid;border-radius:10px;overflow:hidden}
  .bar{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid}
  .dot{width:10px;height:10px;border-radius:50%}
  .body{padding:10px;display:grid;gap:6px}
  .row{display:flex;gap:8px;align-items:center;padding:6px 8px;border:1px solid;border-radius:6px}
  .tag{font-size:11px;font-weight:600;padding:1px 6px;border-radius:4px}
</style>${palettes.map(card).join("")}`;

const browser = await chromium.launch({ channel: "chromium" });
const page = await browser.newPage({ viewport: { width: 960, height: 800 }, deviceScaleFactor: 2 });
await page.setContent(html);
await page.screenshot({ path: "docs/themes.png", fullPage: true });
await browser.close();

// DevOps 2077 is a hand-written theme, so it is not in the palettes list.
const sentence = `Pick one of ${palettes.length + 1} built-in themes (DevOps 2077 plus the ${palettes.length} palettes below), or save your own:`;
const readme = readFileSync("README.md", "utf8").replace(
  /(<!-- themes-count -start -->).*?(<!-- themes-count -end -->)/,
  `$1${sentence}$2`,
);
writeFileSync("README.md", readme);

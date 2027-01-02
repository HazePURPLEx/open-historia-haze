/*! Open Historia — takes pictures of the superweapons one steers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node shootCraft.mjs <folder for pictures> <weapon,weapon|all> <side,close,bridge> [width] [height] [more, as JSON: { sun, seconds, from, near, power }]
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out, which, views = "side", w = "1920", h = "1080", more = "{}"] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url));
const made = await build({ entryPoints: [path.join(here, "craft.js")], bundle: true, write: false, format: "iife", target: "es2022", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }), "process.env.NODE_ENV": '"production"' }, logLevel: "warning", nodePaths: [path.join(here, "../../../node_modules")] });
fs.mkdirSync(out, { recursive: true }); const keys = which === "all" ? ["sunderer", "rookery", "winter", "legion", "comets", "stone", "flare", "dark", "thief", "seed"] : which.split(","), left = [...keys];
await Promise.all([0, 1, 2].map(async () => {
  for (let key = left.shift(); key; key = left.shift()) {
    const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage(), its = key; page.on("pageerror", (e) => console.log(its, "ERROR", e.message)); page.on("console", (m) => { if (!/GPU stall|ReadPixels|Failed to load/.test(m.text())) console.log(its, m.type(), m.text().slice(0, 1500)); });
    await page.setContent("<body></body>"); await page.addScriptTag({ content: made.outputFiles[0].text });
    for (const view of views.split(",")) { const { url, ...told } = await page.evaluate(([a, b, c, d, e]) => window.shot(a, b, c, d, e), [key, view, Number(w), Number(h), JSON.parse(more)]); fs.writeFileSync(path.join(out, `${key}-${view}.jpg`), Buffer.from(url.split(",")[1], "base64")); console.log(key, view, JSON.stringify(told)); }
    await browser.close();
  }
}));

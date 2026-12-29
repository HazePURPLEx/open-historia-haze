/*! Open Historia — takes pictures of the new superweapons as the game draws them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node shootGame.mjs <folder for pictures> card|act|ship <weapon,weapon|all> [seconds,seconds] [width] [height]
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out, what, which, at = "3", w = "736", h = "336"] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url));
const made = await build({ entryPoints: [path.join(here, "game.js")], bundle: true, write: false, format: "iife", target: "es2022", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }), "process.env.NODE_ENV": '"production"' }, logLevel: "warning", nodePaths: [path.join(here, "../../../node_modules")] });
fs.mkdirSync(out, { recursive: true }); const keys = which === "all" ? ["storm", "knell", "maw", "scythe", "grasp", "hush"] : which.split(",");
await Promise.all(keys.map(async (key) => {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage({ viewport: { width: 800, height: 500 } });
  page.on("pageerror", (e) => console.log(key, "ERROR", e.message)); page.on("console", (m) => { if (!/GPU stall|ReadPixels|Failed to load/.test(m.text())) console.log(key, m.type(), m.text().slice(0, 1500)); }); await page.setContent("<body></body>"); await page.addScriptTag({ content: made.outputFiles[0].text });
  for (const s of at.split(",")) { const t = Date.now(), url = await page.evaluate(([f, a, b, c, d]) => window[f](a, b, c, d), [what, key, Number(w), Number(h), Number(s)]); fs.writeFileSync(path.join(out, `${what}-${key}${at.includes(",") || what === "act" ? `-${s}` : ""}.${what === "card" ? "png" : "jpg"}`), Buffer.from(url.split(",")[1], "base64")); console.log(key, s, `${((Date.now() - t) / 1000).toFixed(1)} s`); }
  await browser.close();
}));

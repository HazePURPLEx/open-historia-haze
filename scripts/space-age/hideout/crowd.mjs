/*! Open Historia — takes the pictures of the pirates seen from afar in their hideout © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Each of src/Game/Space/hideout/crowd.js CAST, from sixteen sides, as crew.js dresses them: public/space-age/pirates/crowd.webp (their colours) and crowd-ways.webp (which way each place faces). Only run again when CAST, `dressed`
// or the scene maker's people change. Needs Chromium (playwright):   node scripts/space-age/hideout/crowd.mjs
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import sharp from "sharp";
import { CELL, SIDES } from "../../../src/Game/Space/hideout/crowd.js";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = fs.mkdtempSync(path.join(os.tmpdir(), "crowd-")), { chromium } = createRequire("/")("playwright");
await build({ entryPoints: [path.join(here, "crowd-page.js")], outfile: path.join(out, "page.js"), bundle: true, nodePaths: [path.join(root, "node_modules")], format: "esm", target: "es2022", define: { "import.meta.env": '{"BASE_URL":"/"}' }, logLevel: "warning" });
fs.writeFileSync(path.join(out, "index.html"), '<!doctype html><script type="module" src="/page.js"></script>');
const serve = http.createServer((ask, give) => { const to = decodeURI(ask.url.split("?")[0]); for (const from of [out, path.join(root, "public"), path.join(root, "public/scene-maker")]) { const file = path.join(from, to === "/" ? "index.html" : to); if (fs.existsSync(file) && fs.statSync(file).isFile()) { give.setHeader("content-type", file.endsWith("html") ? "text/html" : file.endsWith("js") ? "text/javascript" : "application/octet-stream"); give.end(fs.readFileSync(file)); return; } } give.statusCode = 404; give.end(); }).listen(0);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage(); page.on("pageerror", (error) => console.log("error", error.message)); await page.goto(`http://localhost:${serve.address().port}/`); await page.waitForFunction("window.many");
const many = await page.evaluate("window.many"), W = CELL.wide * SIDES, H = CELL.high, wide = W * CELL.row, high = H * Math.ceil(many / CELL.row), sheets = [Buffer.alloc(wide * high * 4), Buffer.alloc(wide * high * 4)];
for (let n = 0; n < many; n += 1) {
  const got = await page.evaluate((k) => window.one(k), n); console.log(n + 1, "of", many);
  for (const kind of [0, 1]) {
    const { data } = await sharp(Buffer.from(got[kind], "base64")).resize(W, H, { kernel: "lanczos3" }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    // What is clear takes the colour of what is beside it, so that no dark rim shows.
    let edge = []; const full = new Uint8Array(W * H); for (let k = 0; k < W * H; k += 1) if (data[k * 4 + 3] > 100) { full[k] = 1; edge.push(k); }
    while (edge.length) { const next = []; for (const k of edge) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = (k % W) + dx, y = Math.floor(k / W) + dy, to = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || full[to] || Math.floor(x / CELL.wide) !== Math.floor((k % W) / CELL.wide)) continue; full[to] = 1; data[to * 4] = data[k * 4]; data[to * 4 + 1] = data[k * 4 + 1]; data[to * 4 + 2] = data[k * 4 + 2]; next.push(to); } edge = next; }
    const left = (n % CELL.row) * W, top = Math.floor(n / CELL.row) * H; for (let y = 0; y < H; y += 1) data.copy(sheets[kind], ((top + y) * wide + left) * 4, y * W * 4, (y + 1) * W * 4);
  }
}
await browser.close(); serve.close(); fs.rmSync(out, { recursive: true });
for (const [kind, name] of [[0, "crowd"], [1, "crowd-ways"]]) { const to = path.join(root, "public/space-age/pirates", `${name}.webp`), made = sharp(sheets[kind], { raw: { width: wide, height: high, channels: 4 } }); await (kind ? made.removeAlpha() : made).webp({ quality: kind ? 80 : 84, alphaQuality: 90, exact: true }).toFile(to); console.log(name, wide, high, Math.round(fs.statSync(to).size / 1024), "KB"); }

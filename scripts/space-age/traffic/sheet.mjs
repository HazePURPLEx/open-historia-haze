/*! Open Historia — photographs single ships © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/traffic/sheet.mjs <out.jpg> <key,key,…> ['{"w":700,…}' as sheet.js has it]    PLAYWRIGHT: where that is, if not among the modules.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out, keys, more = "{}"] = process.argv.slice(2);
const js = (await build({ entryPoints: [path.join(here, "sheet.js")], bundle: true, format: "esm", write: false, define: { "import.meta.env": "undefined" }, nodePaths: [path.join(root, "node_modules")], logLevel: "error" })).outputFiles[0].text;
const server = http.createServer((ask, answer) => { const at = ask.url.split("?")[0]; if (at === "/page.js") { answer.setHeader("content-type", "text/javascript"); return answer.end(js); } if (at === "/") { answer.setHeader("content-type", "text/html"); return answer.end('<body><canvas id="c"></canvas><script type="module" src="/page.js"></script>'); } const file = path.join(root, "public", path.normalize(at)); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } return answer.end(fs.readFileSync(file)); }).listen(0, "127.0.0.1"); await new Promise((go) => { server.once("listening", go); });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage(); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|ReadPixels|Failed to load/.test(m.text())) console.log(m.text().slice(0, 1200)); });
await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.ready"); fs.writeFileSync(out, Buffer.from((await page.evaluate((ask) => window.sheet(ask), { keys: keys.split(","), ...JSON.parse(more) })).split(",")[1], "base64")); await browser.close(); server.close();

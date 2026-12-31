/*! Open Historia — a planet's political map: takes its pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node map.mjs <folder> [names]      Not part of the game. The pictures and what is said on them: pictures.js.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { browse } from "../../shoot.mjs";
import { chrome, PICTURES } from "./pictures.js";

const [, , out, names = ""] = process.argv, here = path.dirname(fileURLToPath(import.meta.url)), tmp = fs.mkdtempSync("/tmp/atlas-"); fs.mkdirSync(out, { recursive: true });
await build({ entryPoints: [path.join(here, "mapPage.js")], outdir: tmp, entryNames: "page", bundle: true, format: "esm", loader: { ".woff2": "file", ".json": "json" }, define: { "import.meta.env": "undefined" }, logLevel: "error" });
fs.writeFileSync(path.join(tmp, "index.html"), `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="page.css"><style>${fs.readFileSync(path.join(here, "chrome.css"), "utf8")}</style><body class="oh-flat"><canvas id="map"></canvas><div id="over"></div><script type="module" src="page.js"></script>`);
const kinds = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2" }, server = http.createServer((ask, answer) => { const file = path.join(tmp, path.normalize(ask.url.split("?")[0]).replace(/^\/$/, "/index.html")); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", kinds[file.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const browser = await browse(), page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 }); page.setDefaultTimeout(110000); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (m.type() === "error") console.log(m.text().slice(0, 400)); }); await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.ready");
for (const one of PICTURES.filter(({ name }) => new RegExp(names).test(name))) {
  await page.evaluate((html) => { document.getElementById("over").innerHTML = html; }, chrome(one)); const said = await page.evaluate(async (map) => window.map(map), one.map);
  await page.screenshot({ path: path.join(out, `${one.name}.png`) }); console.log(one.name, JSON.stringify(said).slice(0, 900));
}
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

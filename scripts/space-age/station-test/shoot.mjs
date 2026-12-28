/*! Open Historia — photographs the stations © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/station-test/shoot.mjs <folder> [names, as a pattern] [how much of the size, 1 by default]   (the pictures of shots.json; those with `aboard` are of a station from inside)
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out = "station-shots", names = "", part = "1"] = process.argv.slice(2);
const made = async (name) => (fs.existsSync(path.join(here, name)) ? (await build({ entryPoints: [path.join(here, name)], bundle: true, format: "esm", write: false, define: { "import.meta.env": "undefined" }, alias: { ship: path.join(root, "src/Game/Space/fly/ships.js") }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" })).outputFiles[0].text : ""), js = { page: await made("page.js"), inside: await made("inside.js") };
const { features } = JSON.parse(fs.readFileSync(path.join(root, "server/seed/default/cities.geojson"), "utf8")), towns = JSON.stringify(features.map(({ geometry, properties }) => [...geometry.coordinates, properties.population || 0]));
const TYPES = { webp: "image/webp", json: "application/json", js: "text/javascript" };
const server = http.createServer((ask, answer) => {
  const at = decodeURIComponent(ask.url.split("?")[0]), name = at.slice(1).split(".")[0]; if (js[name]) { answer.setHeader("content-type", TYPES.js); return answer.end(js[name]); } if (at === "/earth/towns.json") return answer.end(towns);
  if (at.startsWith("/see/")) { answer.setHeader("content-type", "text/html"); return answer.end(`<base href="/"><body><canvas id="c"></canvas><script type="module" src="/${at.slice(5)}.js"></script>`); }
  const file = ["public", "public/scene-maker"].map((from) => path.join(root, from, path.normalize(at))).find((one) => fs.existsSync(one) && fs.statSync(one).isFile()); if (!file) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[file.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(file));
}).listen(0); await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const one of JSON.parse(fs.readFileSync((process.env.SHOTS || path.join(here, "shots.json")), "utf8")).filter((each) => new RegExp(names).test(each.name))) {
  const from = Date.now(), page = await browser.newPage(); page.on("pageerror", (e) => console.log(e.message)); page.on("console", (m) => { if (["error", "warning", "info"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels/.test(m.text())) console.log(m.text().slice(0, 1800)); });
  await page.goto(`http://127.0.0.1:${server.address().port}/see/${one.aboard ? "inside" : "page"}`); await page.waitForFunction("window.ready"); const k = Number(part), url = await page.evaluate((shot) => window.shoot(shot), { ...one, w: Math.round(one.w * k), h: Math.round(one.h * k) });
  fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(url.split(",")[1], "base64")); console.log(one.name, `${((Date.now() - from) / 1000).toFixed(1)} s`); await page.close();
}
await browser.close(); server.close();

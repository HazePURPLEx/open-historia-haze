/*! Open Historia — photographs what lives at other stars © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/wonder-film/star.mjs <folder> <list.json> [names, as a pattern]
// The list: [{ name, place, w?, h?, dots?, craft?, light?, does: [{ run: seconds, held?, pointer? } | { look: [x, y, z], goes? } | { snap: "name" } | { film: "name", seconds, fps?, quick?, held?, pointer? } | { ask: "a script" }] }]    (`quick`: how many times as quickly the film goes by.)
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out, list, names = ""] = process.argv.slice(2);
const js = (await build({ entryPoints: [path.join(here, "star.js")], bundle: true, format: "esm", write: false, define: { "import.meta.env": "undefined" }, logLevel: "error" })).outputFiles[0].text;
const server = http.createServer((ask, answer) => {
  const at = decodeURIComponent(ask.url.split("?")[0]); if (at === "/star.js") { answer.setHeader("content-type", "text/javascript"); return answer.end(js); } if (at === "/") { answer.setHeader("content-type", "text/html"); return answer.end('<body style="margin:0"><canvas id="c"></canvas><script type="module" src="/star.js"></script>'); }
  const file = path.join(root, "public", path.normalize(at)); if (!fs.existsSync(file) || !fs.statSync(file).isFile()) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", { webp: "image/webp", json: "application/json", js: "text/javascript" }[file.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(file));
}).listen(0, "127.0.0.1"); await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const put = (name, url) => fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64"));
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) {
  const from = Date.now(), said = (name) => console.log(name, `${((Date.now() - from) / 1000).toFixed(1)} s`), page = await browser.newPage(); page.setDefaultTimeout(0); page.on("pageerror", (e) => console.log("ERROR", e.message, e.stack?.slice(0, 700))); page.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels/.test(m.text())) console.log(m.text().slice(0, 1500)); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.ready"); said(`${one.name} ${JSON.stringify(await page.evaluate((shot) => window.open_(shot), { w: 1280, h: 720, ...one }))}`);
  for (const does of one.does) {
    if (does.run) await page.evaluate(([s, held, pointer]) => window.run(s, held, pointer), [does.run, does.held, does.pointer]);
    if (does.look) await page.evaluate(([to, goes]) => window.look(to, !goes), [does.look, does.goes]);
    if (does.ask) console.log(JSON.stringify(await page.evaluate(does.ask)));
    if (does.snap) { put(does.snap, await page.evaluate(() => window.snap())); said(does.snap); }
    if (does.film) { const fps = does.fps || 24, quick = does.quick || 1, folder = path.join(out, does.film); fs.mkdirSync(folder, { recursive: true }); for (let n = 0; n < (does.seconds * fps) / quick; n += 1) { if (quick > 1) await page.evaluate(([s, held, pointer]) => window.run(s, held, pointer), [(quick - 1) / fps, does.held, does.pointer]); put(`${does.film}/${String(n).padStart(4, "0")}`, await page.evaluate(([dt, held, pointer]) => window.snap(dt, held, pointer), [1 / fps, does.held, does.pointer])); } said(does.film); }
  }
  await page.close();
}
await browser.close(); server.close();

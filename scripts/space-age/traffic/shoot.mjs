/*! Open Historia — photographs the ships that travel about a people's home © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/traffic/shoot.mjs <folder> <list.json> [names, as a pattern]    PLAYWRIGHT: where that is, if not among the modules.
// The list: [{ name, place, none?, w?, h?, dots?, craft?, light?, does: [{ run: seconds, held?, pointer? } | { stand: { by, at, to, seconds } } | { snap: "name" } | { film: "name", seconds, fps?, held?, pointer? } | { ask: "a script" } | { pan: "name", by, at: [from, to], to: [from, to], seconds, fps? }] }]
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out, list, names = ""] = process.argv.slice(2);
const js = (await build({ entryPoints: [path.join(here, "page.js")], bundle: true, format: "esm", write: false, define: { "import.meta.env": "undefined" }, nodePaths: [path.join(root, "node_modules")], logLevel: "error" })).outputFiles[0].text;
const server = http.createServer((ask, answer) => {
  const at = decodeURIComponent(ask.url.split("?")[0]); if (at === "/page.js") { answer.setHeader("content-type", "text/javascript"); return answer.end(js); } if (at === "/") { answer.setHeader("content-type", "text/html"); return answer.end('<body><canvas id="c"></canvas><script type="module" src="/page.js"></script>'); }
  const file = ["public", "public/scene-maker"].map((from) => path.join(root, from, path.normalize(at))).find((one) => fs.existsSync(one) && fs.statSync(one).isFile()); if (!file) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", { webp: "image/webp", json: "application/json", js: "text/javascript" }[file.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(file));
}).listen(0, "127.0.0.1"); await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const put = (name, url) => fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(url.split(",")[1], "base64"));
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) {
  const from = Date.now(), page = await browser.newPage(); page.setDefaultTimeout(0); page.on("pageerror", (e) => console.log("ERROR", e.message, e.stack?.slice(0, 700))); page.on("console", (m) => { if (["error", "warning", "info"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels/.test(m.text())) console.log(m.text().slice(0, 1500)); });
  await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.ready"); console.log(one.name, JSON.stringify(await page.evaluate((shot) => window.open_(shot), { w: 1280, h: 720, ...one })), `${((Date.now() - from) / 1000).toFixed(1)} s`);
  for (const does of one.does) {
    if (does.run) await page.evaluate(([s, held, pointer]) => window.run(s, held, pointer), [does.run, does.held, does.pointer]);
    if (does.stand) await page.evaluate((it) => window.stand(it), does.stand);
    if (does.beside) await page.evaluate((it) => window.beside(it), does.beside);
    if (does.ask) console.log(JSON.stringify(await page.evaluate(does.ask)));
    if (does.snap) { /* (Twice: which shape a ship is drawn in goes by how large the picture before was.) */ put(does.snap, await page.evaluate(() => (window.snap(), window.snap()))); console.log(does.snap, JSON.stringify(await page.evaluate("window.cost")), `${((Date.now() - from) / 1000).toFixed(1)} s`); }
    if (does.film) { const fps = does.fps || 24, folder = path.join(out, does.film); fs.mkdirSync(folder, { recursive: true }); for (let n = 0; n < does.seconds * fps; n += 1) put(`${does.film}/${String(n).padStart(4, "0")}`, await page.evaluate(([dt, held, pointer]) => window.snap(dt, held, pointer), [1 / fps, does.held, does.pointer])); console.log(does.film, `${((Date.now() - from) / 1000).toFixed(1)} s`); }
    if (does.pan) { const fps = does.fps || 24, many = Math.round(does.seconds * fps), folder = path.join(out, does.pan); fs.mkdirSync(folder, { recursive: true }); for (let n = 0; n < many; n += 1) put(`${does.pan}/${String(n).padStart(4, "0")}`, await page.evaluate((it) => window.pan(it), { by: does.by, at: does.at, to: does.to, k: n / Math.max(1, many - 1), dt: 1 / fps })); console.log(does.pan, `${((Date.now() - from) / 1000).toFixed(1)} s`); }
  }
  await page.close();
}
await browser.close(); server.close();

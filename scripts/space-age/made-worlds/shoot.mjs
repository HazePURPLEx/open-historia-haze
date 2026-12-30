/*! Open Historia — photographs worlds made from a description © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/shoot.mjs <folder> <shots.json> [names, as a pattern]   or, for the same views of any world on one sheet:
// node scripts/space-age/made-worlds/shoot.mjs <folder> <the world's file name in src/Game/Space/made/worlds, without .js>
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

export const TYPES = { js: "text/javascript", webp: "image/webp", bin: "application/octet-stream", json: "application/json", html: "text/html" };
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../..");
/** The page, bundled as the game's builder would, with its worker beside it, and served. */
export const serve = async (dir, page = "page.js") => {
  await build({ entryPoints: [path.join(here, page)], outdir: dir, entryNames: "page", bundle: true, format: "esm", splitting: true, define: { "import.meta.env": "undefined" }, nodePaths: [path.join(root, "node_modules")], logLevel: "warning" });
  await build({ entryPoints: ["laying-worker", "mixing-worker"].map((name) => path.join(root, "src/SceneMaker/js/people", `${name}.js`)), outdir: dir, bundle: true, format: "esm", define: { "import.meta.env": "undefined" }, logLevel: "warning" });
  const worker = path.join(root, "src/Game/Space/made/landWorker.js"); if (fs.existsSync(worker)) await build({ entryPoints: [worker], outdir: dir, bundle: true, format: "esm", logLevel: "warning" });
  const server = http.createServer((ask, answer) => {
    const at = decodeURIComponent(ask.url.split("?")[0]); if (at === "/") { answer.setHeader("content-type", TYPES.html); return answer.end('<style>body{margin:0;background:#000}</style><body><canvas id="c"></canvas><script type="module" src="/page.js"></script>'); }
    const file = [dir, path.join(root, "public")].map((from) => path.join(from, path.normalize(at))).find((one) => fs.existsSync(one) && fs.statSync(one).isFile()); if (!file) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[file.split(".").pop()] || "application/octet-stream"); return answer.end(fs.readFileSync(file));
  }).listen(0); await new Promise((go) => { server.once("listening", go); }); return { server, url: `http://127.0.0.1:${server.address().port}/` };
};
export const browse = async () => createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright").chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
export const watched = async (browser, url) => { const page = await browser.newPage(); page.setDefaultTimeout(600000); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (["error", "warning", "info"].includes(m.type()) && !/Failed to load|GPU stall|ReadPixels/.test(m.text())) console.log(m.text().slice(0, 1800)); }); await page.goto(url); await page.waitForFunction("window.ready"); return page; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , out = "made-shots", list = path.join(here, "shots.json"), names = ""] = process.argv; fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "made-")), { server, url } = await serve(tmp), browser = await browse(), page = await watched(browser, url);
  if (!list.endsWith(".json")) { const { first, said, url: picture } = await page.evaluate((world) => window.views(world), list); fs.writeFileSync(path.join(out, `${list}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log("first", JSON.stringify(first)); for (const { name, at, calls, triangles } of said) console.log(name, `at ${at}`, `${(triangles / 1e6).toFixed(1)} million triangles in ${calls} pieces`); }
  else for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const from = Date.now(), { url: picture, said } = await page.evaluate((shot) => window.shoot(shot), one); fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(one.name, JSON.stringify(said), `${((Date.now() - from) / 1000).toFixed(1)} s`); }
  await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });
}

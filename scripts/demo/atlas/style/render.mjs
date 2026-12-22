// Run from the repository root. Requires external Playwright and Chromium, see style.md.
import { createServer } from "node:http";
import { readFile, mkdir } from "node:fs/promises";
import { district } from "./district.mjs";
import { world } from "./world.mjs";

const { chromium } = await import(process.env.ATLAS_PLAYWRIGHT || "playwright");
const chrome = process.env.ATLAS_CHROME ? (await import(process.env.ATLAS_CHROME)).default : null;
const browser = await chromium.launch(chrome ? { executablePath: await chrome.executablePath(), args: chrome.args } : {});
const out = process.env.ATLAS_OUT || "/tmp/atlas-style";
await mkdir(out, { recursive: true });
const tiles = district();
const regions = await world();
const server = createServer(async (req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  const send = (type, data) => res.writeHead(200, { "Content-Type": type }).end(data);
  try {
    if (path === "/") return send("text/html", `<!doctype html><meta charset="utf-8">
      <link rel="stylesheet" href="/lib/maplibre-gl.css">
      <div id="map" style="position:fixed;inset:0"></div><script type="module" src="/scene.mjs"></script>`);
    if (Object.hasOwn(regions, path.slice(1))) return send("application/json", JSON.stringify(regions[path.slice(1)]));
    const tile = path.match(/^\/tiles\/(\d+)\/(\d+)\/(\d+)\.pbf$/);
    if (tile) return send("application/x-protobuf", tiles(...tile.slice(1).map(Number)));
    if (/^\/relief\/\d+\/\d+\/\d+\.jpg$/.test(path))
      return send("image/jpeg", await readFile("public/offline-" + path.slice(1)));
    if (/^\/fonts\/[\w-]+\.woff2$/.test(path)) return send("font/woff2", await readFile("public" + path));
    const file = /^\/lib\/maplibre-gl[\w-]*\.(css|mjs)$/.test(path) ? "node_modules/maplibre-gl/dist/" + path.slice(5)
      : /^\/style\/\w+\.js$/.test(path) ? "src/Game/Map/atlas" + path
        : path === "/scene.mjs" ? new URL("./scene.mjs", import.meta.url) : null;
    if (file) return send(path.endsWith(".css") ? "text/css" : "text/javascript", await readFile(file));
    res.writeHead(404).end();
  } catch (err) { console.error(err); res.writeHead(500).end(); }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
// 1A subset of the shared camera list. No imitation landmarks or real street claims.
const views = [
  ["world", [15, 18], 2.25], ["britain", [-3.2, 54.4], 5.25],
  ["london-wide", [-0.120711, 51.523245], 9], ["thames", [-0.106, 51.506], 12],
  ["hackney", [-0.055, 51.545], 14], ["hackney-street", [-0.055, 51.545], 16],
];
const errors = [];
try {
  console.log("Chromium", browser.version());
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  page.on("console", m => { if (m.type() === "error") { errors.push(m.text()); console.error(m.text()); } });
  page.on("pageerror", e => { errors.push(e.message); console.error(e); });
  await page.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  for (const [id, center, zoom] of views) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(id)) continue;
    await page.setViewportSize({ width: 1536, height: 1024 });
    await page.addInitScript(initial => { window.initial = initial; }, { center, zoom });
    await page.goto(origin + (zoom >= 9 ? "/?district" : "/"));
    await page.waitForFunction(() => window.ready, null, { timeout: 45000 });
    for (const phone of [false, true]) {
      if (phone) {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.evaluate(() => { window.scene.resize(); });
      }
      await page.waitForFunction(() => window.scene.loaded());
      const counts = await page.evaluate(() => {
        const map = window.scene;
        return [map.getZoom(), map.getCenter().toArray(), ...["water", "bridge-street", "footprints", "names"]
          .map(id => { const layer = id === "names" ? id : "atlas-fixture-" + id;
            return map.getLayer(layer) ? map.queryRenderedFeatures({ layers: [layer] }).length : 0; })];
      });
      const name = id + (phone ? "-phone" : "");
      console.log(name, JSON.stringify(counts));
      if (Math.abs(counts[0] - zoom) > 0.001 || counts[1].some((c, i) => Math.abs(c - center[i]) > 0.001))
        throw Error("Camera mismatch at " + name);
      await page.screenshot({ path: out + "/" + name + ".jpg", quality: 92 });
    }
  }
  if (errors.length) throw Error(errors[0]);
} finally {
  await browser.close();
  server.close();
}

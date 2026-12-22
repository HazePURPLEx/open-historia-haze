// Developer-only browser check. Pass an external PMTiles path and an empty evidence directory.
import { createServer } from "node:http";
import { createReadStream, readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { build } from "esbuild";
import assert from "node:assert/strict";
import { inspect, samples } from "./inspect.mjs";


const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const [, , path, output] = process.argv;
const { pack, views } = samples.get(process.argv[4] ?? "london");
await inspect(path, { pack, views });
mkdirSync(output, { recursive: true });
// Optional unmodified provider from a separate local style checkout.
const style = process.env.ATLAS_STYLE;
const banner = style ? (await build({
  entryPoints: [style], bundle: true, write: false, format: "iife", globalName: "atlasPreview",
})).outputFiles[0].text : "";
const app = await build({
  banner: { js: banner ? banner + "\nwindow.atlasPreview = atlasPreview;" : "" },
  entryPoints: ["scripts/demo/atlas/data/view.js"], bundle: true, write: false, format: "esm",
  define: { "import.meta.env": "{}" },
  plugins: [{
    name: "worker-url",
    setup(build) {
      build.onResolve({ filter: /worker\.mjs\?url$/ }, () => ({ path: "worker", namespace: "demo" }));
      build.onLoad({ filter: /.*/, namespace: "demo" }, () => ({ contents: 'export default "/maplibre-gl-worker.mjs"' }));
    },
  }],
});
const index = `<!doctype html><meta charset="utf-8"><style>
body{margin:0}#map{position:absolute;inset:0;overflow:hidden}
header,footer{position:absolute;background:#fffef9ed;color:#30382e;padding:8px 12px;font:15px sans-serif}
header{left:12px;top:12px}footer{bottom:0;right:0}a{color:inherit}
</style><div id="map"></div><header></header><footer></footer><script type=module src="/app.js"></script>`;
const key = "/assets/atlas/" + pack.assetKey + ".pmtiles";
const requests = [];
const server = createServer((req, res) => {
  if (req.url === "/") return res.writeHead(200, { "Content-Type": "text/html" }).end(index);
  if (req.url === "/app.js") return res.writeHead(200, { "Content-Type": "text/javascript" }).end(app.outputFiles[0].contents);
  if (["/maplibre-gl-worker.mjs", "/maplibre-gl-shared.mjs"].includes(req.url)) {
    return res.writeHead(200, { "Content-Type": "text/javascript" }).end(readFileSync("node_modules/maplibre-gl/dist" + req.url));
  }
  if (req.url !== key) return res.writeHead(404).end();
  const range = /^bytes=(\d+)-(\d+)$/.exec(req.headers.range);
  const start = range ? Number(range[1]) : 0;
  const end = range ? Math.min(pack.bytes - 1, Number(range[2])) : pack.bytes - 1;
  if (start > end) return res.writeHead(416).end();
  requests.push(end - start + 1);
  if (range) res.setHeader("Content-Range", "bytes " + start + "-" + end + "/" + pack.bytes);
  res.writeHead(range ? 206 : 200, { "Accept-Ranges": "bytes", "Content-Length": end - start + 1 });
  createReadStream(path, { start, end }).pipe(res);
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME, args: ["--no-proxy-server", "--enable-unsafe-swiftshader"],
  });
  console.log("Chromium", browser.version());
  const context = await browser.newContext({ viewport: { width: 1536, height: 1024 }, deviceScaleFactor: 1 });
  const external = [];
  await context.route("**/*", route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  const page = await context.newPage();
  page.on("pageerror", error => console.error(error.message));
  page.on("console", msg => { if (msg.type() === "error") console.error(msg.text()); });
  await page.goto(origin);
  const baseline = new Map();
  for (const mode of ["range", "whole"]) {
    if (mode === "whole") await page.evaluate(key => window.stage(key), key);
    for (let i = 0; i < 3; i++) {
      await page.reload();
      requests.length = 0;
      if (mode === "whole") await context.setOffline(true);
      const timing = await page.evaluate(args => window.probe(...args), [pack, mode, views]);
      console.log(mode, i, timing, "reads", requests.slice());
      if (mode === "whole") assert.equal(requests.length, 0);
      else assert.ok(requests.length && requests.every(n => n < pack.bytes));
      await context.setOffline(false);
    }
    requests.length = 0;
    await page.evaluate(args => window.render(...args), [pack, views]);
    for (const view of views) {
      const counts = await page.evaluate(view => window.visit(view), view);
      console.log(mode, view.id, counts);
      if (mode === "range") baseline.set(view.id, counts);
      else assert.deepEqual(counts, baseline.get(view.id));
      assert.ok(counts.road > 0 && counts.green > 0 && counts.water > 0);
      if (view.id === "thames") assert.ok(counts.bridge && counts.water && counts.tunnel && counts.rail);
      if (view.id === "hackney-street") assert.ok(counts.blocks > 100);
      if (mode === "range") await page.screenshot({ path: join(output, view.id + ".jpg"), quality: 85 });
    }
    assert.ok(await page.evaluate(() => window.detach()));
    console.log("map file requests", requests.length, "bytes", requests.reduce((a, b) => a + b, 0));
    if (mode === "whole") assert.equal(requests.length, 0);
  }
  assert.deepEqual(external, []);
  console.log("PASS · both paths, detached, no external browser requests");
} finally {
  await browser?.close();
  server.close();
}

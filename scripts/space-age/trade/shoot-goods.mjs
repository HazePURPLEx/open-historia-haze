// The pictures of the goods, public/space-age/goods/<key>.webp:   node scripts/space-age/trade/shoot-goods.mjs [names, as a pattern]
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, "../../.."), out = path.join(root, "public/space-age/goods"), { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), fits = new RegExp(process.argv[2] || "");
const js = (await build({ entryPoints: [path.join(here, "goods-page.js")], bundle: true, format: "esm", write: false, logLevel: "warning" })).outputFiles[0].text;
fs.mkdirSync(out, { recursive: true }); const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage(); page.on("pageerror", (e) => console.log(e.message));
await page.setContent("<body></body>"); await page.addScriptTag({ content: js, type: "module" }); await page.waitForFunction("window.ready");
for (const key of (await page.evaluate("window.goods")).filter((one) => fits.test(one))) { const url = await page.evaluate((one) => window.shoot(one), key), file = Buffer.from(url.split(",")[1], "base64"); fs.writeFileSync(path.join(out, `${key}.webp`), file); console.log(key, file.length); }
await browser.close();

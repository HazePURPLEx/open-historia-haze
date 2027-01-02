/*! Open Historia — photographs creatures, many on one sheet © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/creatures/sheet.mjs <out.jpg> <world> <seeds: 1-12 or 3,7> [plan,plan … or -] [views: front,side,head,walk]      (W, H, ACROSS, FINE=0|1|2, T)
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { browse, watched } from "../made-worlds/shoot.mjs";
import { WORLDS } from "../../../src/Game/Space/made/creatures/kinds.js";

const [, , out, world, seeds_, plans_ = "-", view = "front"] = process.argv, here = path.dirname(fileURLToPath(import.meta.url)), seeds = seeds_.includes("-") ? (([a, b]) => Array.from({ length: b - a + 1 }, (_, n) => a + n))(seeds_.split("-").map(Number)) : seeds_.split(",").map(Number), plans = plans_ === "-" ? [null] : plans_ === "all" ? [...WORLDS[world].plans, ...(WORLDS[world].more || [])].filter((one) => one !== "crawler") : plans_.split(",");
const text = (await build({ entryPoints: [path.join(here, "sheetPage.js")], bundle: true, write: false, format: "iife", define: { "import.meta.env": "undefined", "import.meta.url": "undefined" }, logLevel: "error" })).outputFiles[0].text, server = http.createServer((ask, answer) => { answer.setHeader("content-type", ask.url === "/p.js" ? "text/javascript" : "text/html"); answer.end(ask.url === "/p.js" ? text : '<body><canvas id="c"></canvas><script src="/p.js"></script>'); }).listen(0); await new Promise((go) => { server.once("listening", go); });
const jobs = plans.flatMap((plan) => seeds.map((seed) => [world, seed, plan])), browser = await browse(), page = await watched(browser, `http://127.0.0.1:${server.address().port}/`), { told, url } = await page.evaluate(([a, b]) => window.sheet(a, b), [jobs, { view, w: Number(process.env.W) || 480, h: Number(process.env.H) || 360, across: Number(process.env.ACROSS) || 4, fine: Number(process.env.FINE) || 0, t: Number(process.env.T) || 0 }]);
fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); console.log(out, told.join(" ")); await browser.close(); server.close();

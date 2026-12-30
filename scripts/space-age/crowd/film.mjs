/*! Open Historia — photographs a crowd in the city, films it, and measures what it costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/crowd/film.mjs <folder> <shot.json> <how many pictures> [so many a second]   or: … <shot.json> cost   or only one picture for each `views` of the shot: … <shot.json> one
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out, list, many, each = "12"] = process.argv, shot = JSON.parse(fs.readFileSync(list, "utf8")); fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync("/tmp/crowd-"), { server, url } = await serve(tmp, "../crowd/page.js"), browser = await browse(), page = await watched(browser, url); console.log(JSON.stringify(await page.evaluate((one) => window.open_(one), shot.open || {})).slice(0, 900));
if (many === "one") for (const view of shot.views) { const { url: picture, ...said } = await page.evaluate((one) => (one.rows ? window.line(one) : window.shoot(one)), { ...shot, ...view }); fs.writeFileSync(path.join(out, `${view.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(view.name, JSON.stringify(said)); if (view.jam) console.log(JSON.stringify(await page.evaluate((one) => window.jam(one), view.jam))); }
else if (many === "cost") for (const n of [0, 50, 200, 500, 1000, 1500]) { await page.evaluate((one) => window.shoot(one), { ...shot, many: n, run: 2, fresh: true }); console.log(n, JSON.stringify(await page.evaluate(() => window.cost()))); }
else { await page.evaluate((one) => window.shoot(one), shot); const from = Date.now(); for (let n = 0; n < Number(many); n += 1) fs.writeFileSync(path.join(out, `${String(n).padStart(4, "0")}.jpg`), Buffer.from((await page.evaluate(([one, dt, k]) => window.next(one, dt, k), [shot, 1 / Number(each), n])).split(",")[1], "base64")); console.log(`${((Date.now() - from) / Number(many)).toFixed(0)} ms each`); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

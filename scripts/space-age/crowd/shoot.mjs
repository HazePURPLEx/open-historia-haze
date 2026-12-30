/*! Open Historia — photographs a crowd © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/crowd/shoot.mjs <folder> <shots.json>   (each shot: { name, eye, to, fov, many, run }, see page.js)
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out, list] = process.argv; fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync("/tmp/crowd-"), { server, url } = await serve(tmp, "../crowd/page.js"), browser = await browse(), page = await watched(browser, url), shots = JSON.parse(fs.readFileSync(list, "utf8")); console.log(JSON.stringify(await page.evaluate((one) => window.open_(one), shots[0].open || {})));
for (const one of shots) { const from = Date.now(), { url: picture, ...said } = await page.evaluate((shot) => window.shoot(shot), one); fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(one.name, `${((Date.now() - from) / 1000).toFixed(1)} s`, JSON.stringify(said)); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

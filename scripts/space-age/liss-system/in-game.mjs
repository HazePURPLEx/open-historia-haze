/*! Open Historia — photographs the portal and the works of the Liss on the map of space and in the flight © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-system/in-game.mjs <folder> <shots.json> [names, as a pattern]      a shot: { name, map: {…} } or { name, fly: {…} }, see in-game-page.js.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out = "works-shots", list, names = ""] = process.argv; fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "ring-")), { server, url } = await serve(tmp, "../liss-system/in-game-page.js"), browser = await browse(), page = await watched(browser, url);
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const { w = 1600, h = 900 } = one; await page.setViewportSize({ width: w, height: h }); const said = await page.evaluate(({ map, fly, w, h }) => (map ? window.map({ ...map, w, h }) : window.fly({ ...fly, w, h })), { ...one, w, h }); await page.screenshot({ path: path.join(out, `${one.name}.jpg`), quality: 93, type: "jpeg" }); console.log(one.name, JSON.stringify(said)); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

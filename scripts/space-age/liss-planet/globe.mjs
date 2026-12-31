/*! Open Historia — photographs the Liss' world from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-planet/globe.mjs <folder> <shots.json> [names, as a pattern]      a shot: { name, at: [lng, lat], R, w, h, sun, marks }; `marks: true` writes the places on it.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out = "globe-shots", list, names = ""] = process.argv; fs.mkdirSync(out, { recursive: true });
const places = path.resolve("src/Game/Space/made/planet/liss.js"), { PLACES = [] } = fs.existsSync(places) ? await import(places) : {}, marks = PLACES.map(({ name, at }) => [name, ...at]);
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "globe-")), { server, url } = await serve(tmp, "../liss-planet/globe-page.js"), browser = await browse(), page = await watched(browser, url);
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const { url: picture, said } = await page.evaluate((shot) => window.shoot(shot), { ...one, marks: one.marks === true ? marks : one.marks || [] }); fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(one.name, JSON.stringify(said)); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

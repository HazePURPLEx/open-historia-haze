/*! Open Historia — photographs the portals and the works of the Liss in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-system/shoot.mjs <folder> <shots.json> [names, as a pattern]      a shot: see page.js `stage` and `scenes`.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out = "liss-system-shots", list, names = ""] = process.argv; fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "system-")), { server, url } = await serve(tmp, "../liss-system/page.js"), browser = await browse(), page = await watched(browser, url);
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const from = Date.now(), { url: picture, said } = await page.evaluate((shot) => window.shoot(shot), one); fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(one.name, JSON.stringify(said), `${((Date.now() - from) / 1000).toFixed(1)} s`); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

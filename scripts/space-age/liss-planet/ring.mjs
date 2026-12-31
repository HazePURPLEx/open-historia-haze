/*! Open Historia — photographs the ring of docks round the Liss' world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-planet/ring.mjs <folder> <shots.json> [names, as a pattern]      a shot: see ring-page.js.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out = "ring-shots", list, names = ""] = process.argv; fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "ring-")), { server, url } = await serve(tmp, "../liss-planet/ring-page.js"), browser = await browse(), page = await watched(browser, url);
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const { url: picture, said } = await page.evaluate((shot) => window.shoot(shot), one); fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(one.name, JSON.stringify(said)); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

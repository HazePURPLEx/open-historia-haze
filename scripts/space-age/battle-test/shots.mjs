/*! Open Historia — photographs a battle in space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/battle-test/shots.mjs <folder> <shots.json> [names, as a pattern]      a shot: see shots-page.js. NODE_PATH or PLAYWRIGHT: where Playwright is, if not here.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out = "battle-shots", list, names = "", pageFile = "shots-page.js"] = process.argv; fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "battle-")), { server, url } = await serve(tmp, `../battle-test/${pageFile}`), browser = await browse(), page = await watched(browser, url);
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const from = Date.now(), { url: picture, said } = await page.evaluate((shot) => window.shoot(shot), one); fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(one.name, JSON.stringify(said), `${((Date.now() - from) / 1000).toFixed(1)} s`); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

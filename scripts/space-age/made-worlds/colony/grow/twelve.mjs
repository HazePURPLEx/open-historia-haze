/*! Open Historia — draws today's buildings standing in the red town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node twelve.mjs <folder> <shots.json> <street.bin of the town> [names, as a pattern]
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../../shoot.mjs";

const [, , out, list, street, names = ""] = process.argv, tmp = fs.mkdtempSync("/tmp/twelve-"), into = path.join(tmp, "space-age/made/street/colony-town"); fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(into, { recursive: true }); fs.copyFileSync(street, path.join(into, "street.bin")); const { server, url } = await serve(tmp, "colony/grow/twelvePage.js"), browser = await browse(), page = await watched(browser, url);
try { for (const { name, ...one } of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const t = Date.now(), { url: picture, ...said } = await page.evaluate((a) => window.stand(a), one); fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(name, JSON.stringify(said), `${((Date.now() - t) / 1000).toFixed(0)} s`); } } finally { await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }

/*! Open Historia — photographs the trial street of the Ordin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/ordin/shoot.mjs <folder> [names, as a pattern] [shots.json]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const here = path.dirname(fileURLToPath(import.meta.url)), [, , out = "ordin-shots", names = "", list = path.join(here, "shots.json")] = process.argv; fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "ordin-")), { server, url } = await serve(tmp, "../ordin/page.js"), browser = await browse(), page = await watched(browser, url);
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) { const from = Date.now(), { url: picture, said } = await page.evaluate((shot) => window.shoot(shot), one); fs.writeFileSync(path.join(out, `${one.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(one.name, `${(said.triangles / 1e6).toFixed(2)} million triangles in ${said.calls} pieces, ${said.programs} programs`, `${((Date.now() - from) / 1000).toFixed(1)} s`); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

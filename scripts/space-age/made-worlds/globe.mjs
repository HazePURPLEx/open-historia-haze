/*! Open Historia — photographs a world from space as the game's map draws it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/globe.mjs <file.png> <planet> [lng,lat in the middle] [where the light comes from: right,up,to him] [how many points wide]
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "./shoot.mjs";

const [, , out, place, middle = "0,0", sun = "-0.62,0.34,0.71", size = "540"] = process.argv, [lng, lat] = middle.split(",").map(Number), tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "globe-")), { server, url } = await serve(tmp, "globePage.js"), browser = await browse();
try { const page = await watched(browser, url), picture = await page.evaluate(([a, b]) => window.globe(a, b), [place, { lng, lat, sun: sun.split(",").map(Number), size: Number(size) }]); fs.writeFileSync(out, Buffer.from(picture.split(",")[1], "base64")); console.log(out); } finally { await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }

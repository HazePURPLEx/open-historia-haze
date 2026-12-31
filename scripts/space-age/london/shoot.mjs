/*! Open Historia — London: photographs the places of the opening © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/london/shoot.mjs <folder with the made files> <folder for pictures> <names, by commas> [width] [height] [changes as JSON]
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";
const [, , files, out, names, w = 1280, h = 720, change = "{}"] = process.argv, tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "london-")); fs.mkdirSync(out, { recursive: true }); fs.symlinkSync(path.resolve(files), path.join(tmp, "london"));
const { server, url } = await serve(tmp, "../london/page.js"), browser = await browse(), page = await watched(browser, url); await page.waitForFunction(() => window.ready);
for (const name of names.split(",")) { const { url: picture, said } = await page.evaluate((one) => window.shoot(one), { name, w: Number(w), h: Number(h), change: JSON.parse(change) }); fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(name, JSON.stringify(said)); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

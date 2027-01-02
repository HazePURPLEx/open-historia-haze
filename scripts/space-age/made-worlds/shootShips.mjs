/*! Open Historia — photographs the ships of a made city by themselves © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/shootShips.mjs <folder> [names, as a pattern]: each kind near, by day and by night.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "./shoot.mjs";
const [, , out = "made-ships", names = ""] = process.argv, VIEWS = { ray: 7.4, pearl: 7, ferry: 34, carrier: 64, great: 250, minnow: 6.5, turtle: 17, whale: 44 }; fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "made-")), { server, url } = await serve(tmp, "shipsPage.js"), browser = await browse();
for (const hour of ["day", "night"]) { const page = await watched(browser, url); for (const [name, d] of Object.entries(VIEWS)) if (new RegExp(names).test(`${name}-${hour}`)) { const y = 120, from = Date.now(), { url: picture, said } = await page.evaluate((one) => window.shoot(one), { hour, eye: [d * 0.95, y + (/minnow|turtle|whale/.test(name) ? d * 0.95 : -d * 0.42), -d * 0.95], to: [0, y, 0], at: [[name, 0, y, 0, 0.12, 0.10, 0.05]], fov: 42 }); fs.writeFileSync(path.join(out, `${name}-${hour}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(name, hour, JSON.stringify(said), `${((Date.now() - from) / 1000).toFixed(1)} s`); } await page.close(); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

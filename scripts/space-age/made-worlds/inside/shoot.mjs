/*! Open Historia — photographs a shop alone © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/inside/shoot.mjs <folder> <shop> [names, as a pattern]: from the street, from the door, at the counter, along the shelves, close, and from far off.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../shoot.mjs";

const VIEWS = { street: [[0, 1.65, -4.5], [0, 1.9, 4]], door: [[3, 1.65, 2.6], [-1.5, 1.4, 8]], counter: [[0, 1.6, 4.4], [0, 1.35, 9]], shelves: [[-1.5, 1.6, 4.5], [-5, 1.5, 6]], other: [[1.5, 1.6, 5.2], [5, 1.5, 3.6]], back: [[1.5, 1.65, 8.6], [-1, 1.4, 1]], close: [[0.2, 1.4, 5.9], [-1, 0.95, 7.2]], edge: [[-1.0, 1.65, 9.0], [-0.6, 1.0, 7.5]], corner: [[-1.2, 1.6, 4.6], [-3.6, 1.2, 7.6]], pane: [[-6, 1.65, -20], [0, 1.9, 2]], far: [[14, 1.65, -48], [0, 2.4, 0]] };
const [, , out, shop, names = "."] = process.argv; fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "inside-")), { server, url } = await serve(tmp, "insidePage.js"), browser = await browse(), page = await watched(browser, url);
for (const [name, [eye, to]] of Object.entries(VIEWS)) if (new RegExp(names).test(name)) { const { url: picture, said } = await page.evaluate((one) => window.shoot(one), { shop, eye, to, fov: name === "far" ? 20 : name === "pane" ? 35 : 65 }); fs.writeFileSync(path.join(out, `${shop}-${name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(name, JSON.stringify(said)); }
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

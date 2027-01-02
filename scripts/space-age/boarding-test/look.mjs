/*! Open Historia — photographs the deck one boards © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/boarding-test/look.mjs <folder> [names, as a pattern] [look] [graphics]
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";
const SHOTS = { lock: [[0, 1.66, 36], [0, 1.4, 20]], hold: [[2, 1.66, 28.6], [-4, 1.5, 12]], hold2: [[-9, 1.66, 9.5], [5, 1.4, 26]], spine: [[0.6, 1.66, 6], [0, 1.5, -12]], bunks: [[-3, 1.66, 5.6], [-9, 1.1, -8]], power: [[3, 1.66, 5.8], [9, 2, -6]], bridge: [[0.8, 1.66, -15], [-0.4, 1.5, -30]], bridge2: [[-8, 1.66, -30], [5, 1.2, -18]], crate: [[1.7, 1.5, 22.4], [0, 0.7, 20.6]], wall: [[3, 1.66, -23], [9.8, 1.9, -24.5]], doors: [[-3, 1.66, -25], [4, 1.9, -14]], seat: [[1.1, 1.66, -23.9], [0, 0.95, -25.3]], desk: [[-4.2, 1.66, -26.9], [-5.6, 0.9, -28.6]] };
const [, , out = "deck-shots", names = "", look = "worn", graphics = "medium"] = process.argv; fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync("/tmp/deck-"), { server, url } = await serve(tmp, "../boarding-test/look.js"), browser = await browse(), page = await watched(browser, url);
await Promise.all([0].map(async () => { for (const [name, [eye, to]] of Object.entries(SHOTS)) if (new RegExp(names).test(name)) { const { url: picture, said } = await page.evaluate((one) => window.shoot(one), { eye, to, look, graphics }); fs.writeFileSync(path.join(out, `${name}-${look}-${graphics}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(name, JSON.stringify(said)); } }));
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

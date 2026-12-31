/*! Open Historia — films a walk through a made world out of his own eyes © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node film.mjs <folder> <walk.json> [nth of]      walk.json: { world, way: [spots by name or [x, z, how long he stands there]], fps, w, h, fov, crowd, … } as page.js `walked` has them. Start it two or three times with 0 3, 1 3, 2 3 and they share the pictures; then: ffmpeg -framerate <fps> -i <folder>/%05d.jpg film.mp4
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "./shoot.mjs";

const [, , dir, list, nth = "0", of = "1"] = process.argv; fs.mkdirSync(dir, { recursive: true }); const tmp = fs.mkdtempSync("/tmp/film-"), { server, url } = await serve(tmp), browser = await browse(), page = await watched(browser, url), from = Date.now(); let drawn = 0;
await page.exposeFunction("put_", (n, picture) => { drawn += 1; fs.writeFileSync(path.join(dir, `${String(n).padStart(5, "0")}.jpg`), Buffer.from(picture.split(",")[1], "base64")); });
const many = await page.evaluate((one) => window.walked(one, window.put_), { ...JSON.parse(fs.readFileSync(list, "utf8")), nth: +nth, of: +of }); console.log(`${drawn} of ${many} pictures in ${Math.round((Date.now() - from) / 1000)} s`);
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

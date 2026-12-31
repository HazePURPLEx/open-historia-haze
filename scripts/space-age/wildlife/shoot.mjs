/*! Open Historia — photographs and films the animals of made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/wildlife/shoot.mjs <folder> <shots.json> [names, as a pattern]. A shot with `frames` becomes a film (ffmpeg), 30 pictures a second.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../made-worlds/shoot.mjs";

const [, , out, list, names = ""] = process.argv; fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "wild-")), { server, url } = await serve(tmp, "../wildlife/page.js"), browser = await browse(), page = await watched(browser, url), save = (file, data) => fs.writeFileSync(file, Buffer.from(data.split(",")[1], "base64"));
for (const one of JSON.parse(fs.readFileSync(list, "utf8")).filter((each) => new RegExp(names).test(each.name))) {
  const from = Date.now(), { url: picture, said } = await page.evaluate((shot) => window.shoot(shot), one); if (picture) save(path.join(out, `${one.name}.jpg`), picture);
  if (one.frames) { const dir = path.join(tmp, one.name); fs.mkdirSync(dir); for (let n = 0; n < one.frames; n += 1) save(path.join(dir, `${String(n).padStart(4, "0")}.jpg`), await page.evaluate((k) => window.frame(k), n / Math.max(1, one.frames - 1))); execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", "30", "-i", path.join(dir, "%04d.jpg"), "-pix_fmt", "yuv420p", "-crf", "19", path.join(out, `${one.name}.mp4`)]); }
  console.log(one.name, JSON.stringify(said), `${((Date.now() - from) / 1000).toFixed(1)} s`);
}
await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

/*! Open Historia — made worlds: one spot from one hour to another, picture by picture, and whether anything jumps, is made or is compiled on the way © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/day.mjs <folder for pictures> <view.json> <from> <to> <how many>
// The view is a shot as page.js has it (world, eye, to, w, h, `folk` people); the hours are numbers, `to` may be over 24. Between two pictures the people walk on for a twelfth of a second, so that the pictures side by side are a film at twelve a second.
// Says at the end how many programs, shapes and pictures the graphics card had before and after, the most that one picture had to draw, and between which two pictures the most changed (the mean of all dots, 0 to 255).
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "./shoot.mjs";

const [out, file, from, to, many] = process.argv.slice(2), view = JSON.parse(fs.readFileSync(file, "utf8")), n = Number(many); fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "day-")), { server, url } = await serve(tmp, "../city-life/page.js"), browser = await browse(), page = await watched(browser, url);
await page.evaluate((one) => window.shoot(one), { ...view, graphics: view.graphics || "high", time: Number(from) }); const began = await page.evaluate(() => { const { programs, memory } = window.it().renderer.info; return [programs.length, memory.geometries, memory.textures]; });
let most = [0, 0, 0], change = [0, 0], drawn = [];
for (let k = 0; k < n; k += 1) {
  const time = Number(from) + ((Number(to) - Number(from)) * k) / Math.max(1, n - 1), got = await page.evaluate(({ time, w, h }) => {
    const it = window.it(), crowd = window.life_crowd?.(), { x, z } = it.camera.position; it.time = time; if (crowd) { for (let s = 0; s < 3; s += 1) crowd.step(1 / 36, { x, y: 0, z }); crowd.show(1 / 12); it.all.seconds.value = crowd.mind.seconds; } else it.all.seconds.value += 1 / 12; it.follow(x, z);
    const { calls, triangles } = it.render(); it.renderer.getContext().finish(); const pen = (window.pen_ ||= Object.assign(document.createElement("canvas"), { width: 160, height: 90 }).getContext("2d", { willReadFrequently: true })); pen.drawImage(it.renderer.domElement, 0, 0, w, h, 0, 0, 160, 90); const { data } = pen.getImageData(0, 0, 160, 90); let off = 0; if (window.was_) for (let i = 0; i < data.length; i += 4) off += Math.abs(data[i] - window.was_[i]) + Math.abs(data[i + 1] - window.was_[i + 1]) + Math.abs(data[i + 2] - window.was_[i + 2]); window.was_ = data;
    return { url: it.renderer.domElement.toDataURL("image/jpeg", 0.92), calls, triangles, off: off / (160 * 90 * 3) };
  }, { time, w: view.w, h: view.h });
  fs.writeFileSync(path.join(out, `${String(k).padStart(4, "0")}.jpg`), Buffer.from(got.url.split(",")[1], "base64")); drawn.push(got.triangles); if (got.triangles > most[1]) most = [got.calls, got.triangles, +time.toFixed(2)]; if (got.off > change[0]) change = [+got.off.toFixed(2), +time.toFixed(2)];
}
const ended = await page.evaluate(() => { const { programs, memory } = window.it().renderer.info; return [programs.length, memory.geometries, memory.textures]; }); drawn.sort((a, b) => a - b);
console.log(JSON.stringify({ "programs, shapes, pictures before": began, after: ended, "most in one picture (pieces, triangles, hour)": most, "usual triangles": drawn[Math.floor(drawn.length / 2)], "greatest change (mean, hour)": change })); await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

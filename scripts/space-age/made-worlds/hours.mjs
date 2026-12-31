/*! Open Historia — made worlds: does an hour that comes while he is there end as the same picture as a world opened at that hour? © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/hours.mjs <folder for pictures> [world] [light | high]
// One view; from day to dusk to night to day, at the start, on the way and at the end of each (`change-…`), and the same view in a world opened at each hour (`own-…`). Says how far each end is from its own (the mean of what two
// pictures differ by, 0 to 255), the longest single picture on the way, and how many programs were made for it.
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "./shoot.mjs";

const [out, world = "liss-city", graphics = "high"] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "hours-")), { server, url } = await serve(tmp), browser = await browse(), page = await watched(browser, url);
const got = await page.evaluate(async ({ world, graphics }) => {
  const VIEW = { kind: "made", world, graphics, eye: [12, 1.9, -470], to: [4, 26, -700], fov: 70, w: 640, h: 360 }, all = {}, canvas = document.getElementById("c"), pen = Object.assign(document.createElement("canvas"), { width: 640, height: 360 }).getContext("2d", { willReadFrequently: true }), keep = (name) => { const it = window.it(); for (let n = 0; n < 8; n += 1) it.render(); it.renderer.getContext().finish(); pen.drawImage(canvas, 0, 0, 640, 360); all[name] = { data: pen.getImageData(0, 0, 640, 360).data, url: canvas.toDataURL("image/jpeg", 0.92) }; }, off = (a, b) => { let sum = 0; for (let n = 0; n < a.length; n += 4) sum += Math.abs(a[n] - b[n]) + Math.abs(a[n + 1] - b[n + 1]) + Math.abs(a[n + 2] - b[n + 2]); return +(sum / (a.length * 0.75)).toFixed(2); };
  const opened = async (hour) => { window.of_ = ""; await window.shoot({ ...VIEW, hour }); };
  for (const hour of ["dusk", "night", "day"]) { await opened(hour); window.it().all.seconds.value = 200; keep(`own-${hour}`); }
  const it = window.it(), said = {}; it.all.seconds.value = 12;
  for (const hour of ["dusk", "night", "day"]) {
    const programs = it.renderer.info.programs.length; it.hour = hour; await new Promise((go) => { setTimeout(go, 1500); }); it.render(); const from = it.all.seconds.value; let longest = 0; for (let n = 1; n <= 11; n += 1) { it.all.seconds.value = from + n * 2; const t = performance.now(); it.render(); it.renderer.getContext().finish(); longest = Math.max(longest, performance.now() - t); console.info(`${hour} ${n * 2} s ${Math.round(performance.now() - t)} ms`); if (n === 4 || n === 6) keep(`change-${hour}-${n * 2}`); }
    const was = it.all.seconds.value; it.all.seconds.value = 200; keep(`change-${hour}-end`); it.all.seconds.value = was; said[hour] = { off: off(all[`change-${hour}-end`].data, all[`own-${hour}`].data), longest: Math.round(longest), programs: it.renderer.info.programs.length - programs };
  }
  return { said, pictures: Object.fromEntries(Object.entries(all).map(([name, one]) => [name, one.url])) };
}, { world, graphics });
for (const [name, one] of Object.entries(got.pictures)) fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(one.split(",")[1], "base64")); for (const [hour, one] of Object.entries(got.said)) console.log(hour, JSON.stringify(one)); await browser.close(); server.close();

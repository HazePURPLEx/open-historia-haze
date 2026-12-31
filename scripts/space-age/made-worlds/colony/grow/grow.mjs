/*! Open Historia — how a colony grows: draws it from the air and from space © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node grow.mjs <folder> [air,near,ball,night,day] [40,5000,500000,20000000]
import fs from "node:fs";
import path from "node:path";
import { browse, serve, watched } from "../../shoot.mjs";

const [, , out, what = "air,near,ball,night,day", sizes = "40,5000,500000,20000000"] = process.argv, tmp = fs.mkdtempSync("/tmp/grow-"); fs.mkdirSync(out, { recursive: true }); const { server, url } = await serve(tmp, "colony/grow/growPage.js"), browser = await browse(), page = await watched(browser, url);
const AIR = { eye: [300, 2000, 2500], to: [0, 0, -500], fov: 52 }, NEAR = { eye: [-190, 150, 330], to: [10, 0, -10], fov: 46, w: 720, h: 480, wide: 330, near: true }, WIDE = 150;
// (`ball`: all of it, the colony just inside the night. `night`, `day`: a piece 150 km wide round the colony.)
const CLOSE = { 40: { eye: [-34, 22, 66], to: [0, 2, 0], fov: 40, wide: 75 }, 500000: { eye: [-250, 400, 1050], to: [120, 0, -300], fov: 50, wide: 1300 }, 20000000: { eye: [3800, 400, -3000], to: [4800, 130, -4100], fov: 50, wide: 1700 } };
const ABOVE = { eye: [120, 420, 420], to: [0, 0, 10], fov: 50, wide: 560, near: true, many: 37 };
const SHOTS = { "set-whole": ["air", { ...ABOVE, fine: 0 }], "set-far": ["air", { ...ABOVE, fine: 0.15 }], "set-none": ["air", { ...ABOVE, many: 1, fine: 0.15 }], air: ["air", AIR], open: ["air", { ...AIR, open: true }], near: ["air", NEAR], "open-near": ["air", { ...NEAR, open: true }], ball: ["ball", { size: 720, R: 330, at: [95, 40], sun: [-1, 0.12, 0.02] }], night: ["ball", { size: 480, R: (7110 * 480) / WIDE, at: [0, 0], sun: [-1, 0.1, -0.3] }], day: ["ball", { size: 480, R: (7110 * 480) / WIDE, at: [0, 0], sun: [-0.7, 0.35, 0.62] }] };
try { for (const people of sizes.split(",").map(Number)) for (const one of what.split(",")) { const [how, say] = SHOTS[one], t = Date.now(), { url: picture, ...said } = await page.evaluate(([f, a]) => window[f](a), [how, { ...say, people, ...(/near/.test(one) ? CLOSE[people] : how === "air" && people > 5e6 ? { eye: [1500, 2000, -300], to: [3300, 0, -2900], wide: 4200 } : {}) }]), end = how === "air" ? "jpg" : "png"; fs.writeFileSync(path.join(out, `${one}-${people}.${end}`), Buffer.from(picture.split(",")[1], "base64")); console.log(one, people, JSON.stringify(said), `${((Date.now() - t) / 1000).toFixed(0)} s`); } } finally { await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }

/*! Open Historia — photographs the rover on empty made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/drive.mjs <folder> <shots.json> <planet>[=kind] …      shots: [{ "name", "keys", "from", "at", "fov", "get" }], see drivePage.js   (GRAPHICS=low|medium|maximum, RATIO=2 for a sharp one)
import fs from "node:fs";
import path from "node:path";
import { madeOf } from "../../../src/Game/Space/made/ofPlace.js";
import { browse, serve, watched } from "./shoot.mjs";

const [, , out, shots, ...rest] = process.argv, jobs = rest.map((one) => one.split("=")), list = JSON.parse(fs.readFileSync(shots, "utf8")); fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "drive-")), { server, url } = await serve(tmp, "drivePage.js");
const one = async () => { while (jobs.length) { const [place, kind] = jobs.shift(), browser = await browse(); try { const page = await watched(browser, url), say = madeOf(place, kind); console.log(say.name, say.pull, JSON.stringify(await page.evaluate(([a, b, c]) => window.open_(a, b, c), [say, process.env.GRAPHICS || "maximum", Number(process.env.RATIO) || 1]))); for (const shot of list) { const { url: picture, ...told } = await page.evaluate((a) => window.shot(a), shot); fs.writeFileSync(path.join(out, `${say.name.toLowerCase().replaceAll(" ", "-")}-${shot.name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(say.name, shot.name, JSON.stringify(told)); } } catch (error) { console.log(place, "FAILED", error.message.slice(0, 1200)); } finally { await browser.close(); } } };
await Promise.all([one(), one()]); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

/*! Open Historia — photographs the special made worlds © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/special.mjs <folder> <views, with commas> <planet> …     (HOUR=night, AT=lng,lat and WIDE=1920 as wanted; each view is a picture of its own)
import fs from "node:fs";
import path from "node:path";
import { specialOf } from "../../../src/Game/Space/made/special/index.js";
import { browse, serve, watched } from "./shoot.mjs";

const [, , out, views, ...jobs] = process.argv, w = Number(process.env.WIDE) || 1280; fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "special-")), { server, url } = await serve(tmp, "specialPage.js");
const one = async () => { while (jobs.length) { const place = jobs.shift(), say = specialOf(place, process.env.AT?.split(",").map(Number)); if (!say) { console.log(place, "is not special"); continue; } const browser = await browse(); try { const page = await watched(browser, url), { pictures, ...told } = await page.evaluate(([a, b, c]) => window.pictures(a, b, c), [say, views.split(","), { w, h: Math.round((w * 9) / 16), hour: process.env.HOUR || "day" }]), name = place.replaceAll(":", "-").slice(2); for (const [view, picture] of pictures) fs.writeFileSync(path.join(out, `${name}-${view}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(name, JSON.stringify(told)); } catch (error) { console.log(place, "FAILED", error.message.slice(0, 1500)); } finally { await browser.close(); } } };
await Promise.all([one(), one(), one()]); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

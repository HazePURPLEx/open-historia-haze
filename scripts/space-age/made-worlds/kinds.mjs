/*! Open Historia — photographs the empty made worlds, several at once © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/kinds.mjs <folder> [views, with commas] <planet>[=kind] …      as p:sirius:2 or p:sirius:2="salt flats"   (GRAPHICS=high: with the high graphics, HOUR=night: by night, AT=lng,lat: at that place of it)
import fs from "node:fs";
import path from "node:path";
import { madeOf } from "../../../src/Game/Space/made/ofPlace.js";
import { browse, serve, watched } from "./shoot.mjs";

const [, , out, ...rest] = process.argv, views = rest[0]?.includes(":") ? null : rest.shift().split(","), jobs = rest.map((one) => one.split("=")); fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "kinds-")), { server, url } = await serve(tmp, "kindsPage.js"), one = async () => { while (jobs.length) { const [place, kind] = jobs.shift(), say = madeOf(place, kind, process.env.AT?.split(",").map(Number)); if (!say) { console.log(place, "has no kind yet"); continue; } const browser = await browse(); try { const page = await watched(browser, url), { url: picture, ...told } = await page.evaluate(([a, b, c, d]) => window.sheet(a, b, { graphics: c, hour: d }), [say, views, process.env.GRAPHICS || "light", process.env.HOUR || "day"]), name = `${say.name.toLowerCase().replaceAll(" ", "-")}-${place.replaceAll(":", "-").slice(2)}`; fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(picture.split(",")[1], "base64")); console.log(name, JSON.stringify(told)); } catch (error) { console.log(place, "FAILED", error.message.slice(0, 900)); } finally { await browser.close(); } } };
await Promise.all([one(), one(), one()]); server.close(); fs.rmSync(tmp, { recursive: true, force: true });

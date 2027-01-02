/*! Open Historia — photographs the animals of a made world © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/beasts.mjs <folder> <shots.js: export default async (page, save) => { … }> [planet]     (HOUR=night, WIDE=1920 as wanted)
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { specialOf } from "../../../src/Game/Space/made/special/index.js";
import { browse, serve, watched } from "./shoot.mjs";

const [, , out, shots, place = "p:delta-pavonis:3"] = process.argv, w = Number(process.env.WIDE) || 1280; fs.mkdirSync(out, { recursive: true }); const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || "/tmp", "beasts-")), { server, url } = await serve(tmp, "beastPage.js"), browser = await browse();
try { const page = await watched(browser, url); console.log((await page.evaluate(([a, b]) => window.open_(a, b), [specialOf(place), { w, h: Math.round((w * 9) / 16), hour: process.env.HOUR || "day", lives: process.env.LIVES ? { world: process.env.LIVES.split("/")[0], seed: Number(process.env.LIVES.split("/")[1]), plans: process.env.LIVES.split("/")[2].split(",") } : null }])).join(", ")); await (await import(pathToFileURL(path.resolve(shots)).href)).default(page, (name, got) => { fs.writeFileSync(path.join(out, `${name}.jpg`), Buffer.from(got.url.split(",")[1], "base64")); const { url: _, ...rest } = got; console.log(name, JSON.stringify(rest)); }); } finally { await browser.close(); server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }

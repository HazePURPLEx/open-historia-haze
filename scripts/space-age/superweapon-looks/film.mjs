/*! Open Historia — makes a film of each new superweapon at work © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node film.mjs <folder> <weapon> [frames a second, 24] [width, 960] [height, 540]   Needs ffmpeg. The frames are held one by one, so it says nothing of the speed in the game.
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [out, key, rate = "24", w = "960", h = "540"] = process.argv.slice(2), here = path.dirname(fileURLToPath(import.meta.url)); fs.mkdirSync(out, { recursive: true });
const made = await build({ entryPoints: [path.join(here, "game.js")], bundle: true, write: false, format: "iife", target: "es2022", define: { "import.meta.env": JSON.stringify({ BASE_URL: "./" }), "process.env.NODE_ENV": '"production"' }, logLevel: "warning", nodePaths: [path.join(here, "../../../node_modules")] });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage(); page.on("pageerror", (e) => console.log(key, "ERROR", e.message)); await page.setContent("<body></body>"); await page.addScriptTag({ content: made.outputFiles[0].text });
const film = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", rate, "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", path.join(out, `${key}.mp4`)], { stdio: ["pipe", "inherit", "inherit"] }), lasts = key === "grasp" ? 16 : 15;
for (let n = 0; n < lasts * Number(rate); n += 1) { const url = await page.evaluate(([a, b, c, d]) => window.act(a, b, c, d), [key, Number(w), Number(h), n / Number(rate)]); if (!film.stdin.write(Buffer.from(url.split(",")[1], "base64"))) await new Promise((go) => { film.stdin.once("drain", go); }); }
film.stdin.end(); await new Promise((go) => { film.on("close", go); }); await browser.close();

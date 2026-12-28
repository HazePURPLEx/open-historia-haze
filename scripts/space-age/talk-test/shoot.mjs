/*! Open Historia — plays the test page for talking in a city through, and photographs it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/talk-test/shoot.mjs <built folder> <folder for pictures> [hours, as 11,20,23] [width height ratio]   (WHO=Mia: with somebody else; ONLY: which pictures; NEAR=1: two more)
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || "playwright"), [from, out, hours = "11,20,23", w = "1280", h = "720", ratio = "1"] = process.argv.slice(2), TYPES = { js: "text/javascript", css: "text/css", html: "text/html", webp: "image/webp", json: "application/json" };
const server = http.createServer((ask, answer) => { const at = decodeURIComponent(ask.url.split("?")[0]), file = path.join(from, path.normalize(at === "/" ? "/index.html" : at)); if (!fs.existsSync(file)) { answer.statusCode = 404; return answer.end(); } answer.setHeader("content-type", TYPES[path.extname(file).slice(1)] || "application/octet-stream"); return answer.end(fs.readFileSync(file)); }).listen(0); await new Promise((go) => { server.once("listening", go); });
fs.mkdirSync(out, { recursive: true }); const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), only = process.env.ONLY && new RegExp(process.env.ONLY);
const SAYS = { 11: null, 20: "Buy me a drink?", 23: "Come on, do me a better price. I'm here every week." };
await Promise.all(hours.split(",").map(async (hour) => {
  const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, deviceScaleFactor: Number(ratio) }); page.setDefaultTimeout(150000); page.on("pageerror", (e) => console.log("ERROR", e.message)); page.on("console", (m) => { if (m.type() === "error" && !m.text().includes("Failed to load")) console.log("ERROR", m.text().slice(0, 700)); });
  const shot = async (name) => { if (only && !only.test(name)) return; await page.screenshot({ path: path.join(out, `${hour}${process.env.WHO || ""}-${name}.jpg`), type: "jpeg", quality: 92, timeout: 120000 }); console.log(hour, name); }, draw = (dt = 0.05, times = 1) => page.evaluate(([a, b]) => { for (let n = 0; n < b; n += 1) window.talked.draw(a); }, [dt, times]);
  await page.addInitScript(() => { window.talked = { still: true }; }); await page.goto(`http://127.0.0.1:${server.address().port}/`); await page.waitForFunction("window.talked.go"); await page.evaluate((n) => { void window.talked.go(n); }, Number(hour)); await page.waitForFunction(() => window.talked.town.current?.walker, null, { timeout: 280000 }); await page.waitForTimeout(400);
  await draw(0.05, 3); await shot("0-start");
  const folk = await page.evaluate(() => window.talked.town.current.folk.map(({ name, kind, x, z, turn, says, spot }) => ({ name, kind, x, z, turn, says, at: spot.at }))); console.log(hour, JSON.stringify(folk));
  const main = folk.find((one) => process.env.WHO ? one.name.startsWith(process.env.WHO) : one.kind === { 11: "stranger", 20: "friend", 23: "dealer" }[hour]), stand = async (one, far) => { await page.evaluate(([p, d]) => { const x = p.x + Math.sin(p.turn) * d, z = p.z + Math.cos(p.turn) * d; window.talked.place({ x, z, turn: Math.atan2(p.x - x, z - p.z) }); }, [one, far]); await draw(0.05, 3); };
  if (process.env.NEAR) { await stand(main, 4); await shot("1-near"); } await stand(main, 2.3); await shot("2-hint"); await page.keyboard.press("KeyE"); await page.waitForSelector(".oh-talk"); await draw(0.12, 12); await shot("3-open");
  await page.keyboard.type(process.env.SAY || SAYS[hour] || "What's it like living here?"); await page.keyboard.press("Enter"); await page.waitForTimeout(150); if (process.env.NEAR) await shot("4-waits"); await page.waitForFunction(() => document.querySelectorAll(".oh-talk li[data-from=them]:not([data-waits])").length >= (document.querySelectorAll(".oh-talk li[data-from=him]").length), null, { timeout: 60000 }); await page.waitForTimeout(100); await draw(0.12, 12); await shot("5-answered");
  if (hour === "23") { await page.click(".oh-talk-goods li:nth-child(1) button"); await page.waitForTimeout(100); console.log("cash", await page.textContent(".oh-talk-goods p b"), "|", (await page.locator(".oh-talk li").allTextContents()).join(" | ")); await draw(0.05); await shot("6-bought"); }
  await page.keyboard.press("Escape"); await page.waitForTimeout(100); console.log(hour, "Esc walks on:", (await page.locator(".oh-talk").count()) === 0); await page.close();
}));
await browser.close(); server.close();

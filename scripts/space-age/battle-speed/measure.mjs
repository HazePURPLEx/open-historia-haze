/*! Open Historia — measures what a battle in space costs © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/battle-speed/measure.mjs <folder build.mjs made> [small,mid,big,fly-saturn] [folder for pictures]
// Of each battle, for parts of it one after the other: the time our own code takes for a picture (the graphics card is left out), draws, triangles, how much is sent to the card, programs made after the start, and memory made.
// The last number is the battle itself (where every ship and shot is): the same in two versions means the same battle.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright"), [folder, sizes = "small,mid,big", pictures = ""] = process.argv.slice(2), kinds = { ".js": "text/javascript", ".html": "text/html", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg" };
const server = http.createServer((ask, answer) => { const file = path.join(folder, decodeURIComponent(new URL(ask.url, "http://x").pathname).replace(/\/$/, "/index.html")); fs.readFile(file, (error, data) => { answer.writeHead(error ? 404 : 200, { "content-type": kinds[path.extname(file)] || "application/octet-stream" }); answer.end(error ? "" : data); }); }).listen(0);
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), page = await browser.newPage(); page.on("pageerror", (error) => console.log("ERROR", error.message)); page.on("response", (one) => { if (one.status() > 399) console.log(one.status(), one.url()); }); page.on("console", (one) => { if (one.type() === "error") console.log("page:", one.text().slice(0, 300)); }); page.setDefaultTimeout(0);
await page.goto(`http://localhost:${server.address().port}/`); await page.waitForFunction(() => document.title === "ready"); const cdp = await page.context().newCDPSession(page);
const heaviest = (profile) => { const all = new Map(), walk = (one) => { const { functionName: name, lineNumber: line } = one.callFrame; const key = `${name || "(no name)"}:${line + 1}`; all.set(key, (all.get(key) || 0) + one.selfSize); one.children.forEach(walk); }; walk(profile.head); return [...all].sort((a, b) => b[1] - a[1]); };
for (const size of sizes.split(",")) {
  // (Plain flight: fly-saturn, fly-earth and so on.)
  if (size.startsWith("fly-")) {
    await page.evaluate((one) => S.flight(one), size.slice(4)); console.log(`\n${size}`);
    for (const many of [120, 600]) { await cdp.send("HeapProfiler.startSampling", { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); await page.evaluate(() => S.cruise(60)); const { profile } = await cdp.send("HeapProfiler.stopSampling"), top = heaviest(profile); console.log(JSON.stringify({ ...await page.evaluate((n) => S.cruise(n), many), kb: Math.round(top.reduce((sum, [, n]) => sum + n, 0) / 60 / 1024) }), "\n   memory:", top.slice(0, 8).map(([key, n]) => `${key} ${(n / 60 / 1024).toFixed(0)}`).join(", ")); if (pictures) { fs.mkdirSync(pictures, { recursive: true }); fs.writeFileSync(path.join(pictures, `${size}-${many}.png`), Buffer.from((await page.evaluate(() => S.shot())).split(",")[1], "base64")); } }
    continue;
  }
  const made = await page.evaluate((one) => S.start(one), size); console.log(`\n${size}: made ready in ${made} ms`);
  for (const [name, many] of [["warm up", 60], ["at his fleet", 60], ["they meet", 240], ["in the fight", 600], ["later", 540]]) {
    await page.evaluate((on) => S.back(on), name === "at his fleet");
    await cdp.send("HeapProfiler.startSampling", { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); await page.evaluate((n) => S.go(n > 60 ? 60 : n), many); const { profile } = await cdp.send("HeapProfiler.stopSampling"), top = heaviest(profile), kb = Math.round(top.reduce((sum, [, n]) => sum + n, 0) / 60 / 1024);
    const told = await page.evaluate((n) => S.go(n), many); console.log(name.padEnd(13), JSON.stringify({ ...told, kb })); if (name === "in the fight") console.log("   memory:", top.slice(0, 14).map(([key, n]) => `${key} ${(n / 60 / 1024).toFixed(0)}`).join(", "));
    if (pictures) { fs.mkdirSync(pictures, { recursive: true }); fs.writeFileSync(path.join(pictures, `${size}-${told.frame}.png`), Buffer.from((await page.evaluate(() => S.picture())).split(",")[1], "base64")); }
    if (process.env.CPU && name === "in the fight") { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Profiler.start"); await page.evaluate(() => S.go(300)); const { profile: p } = await cdp.send("Profiler.stop"), self = new Map(), gap = (p.endTime - p.startTime) / p.samples.length, at = new Map(p.nodes.map((one) => [one.id, one])); for (const id of p.samples) { const { functionName: f, lineNumber: l } = at.get(id).callFrame, key = `${f || "(no name)"}:${l + 1}`; self.set(key, (self.get(key) || 0) + gap); } console.log("   time (ms a picture):", [...self].sort((a, b) => b[1] - a[1]).slice(0, 28).map(([key, n]) => `${key} ${(n / 300000).toFixed(2)}`).join(", ")); }
  }
}
await browser.close(); server.close();

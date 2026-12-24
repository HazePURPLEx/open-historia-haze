// The little pictures on the maker's page (app/js/page/stills), made again from the people as they are now.
//   node tools/serve.mjs &   node work/a1/stills.mjs   then   python3 work/a1/stills.py
import { createRequire } from "node:module"; import { execSync } from "node:child_process"; import fs from "node:fs"; import { CELLS } from "../../app/js/page/stills/cells.js"; import { CAST } from "../../app/js/page/cast.js";
const puppeteer = createRequire(new URL("../../app/package.json", import.meta.url))("puppeteer-core"), OUT = "/tmp/stills/"; fs.mkdirSync(OUT, { recursive: true });
const b = await puppeteer.launch({ executablePath: execSync("which google-chrome").toString().trim(), headless: true, protocolTimeout: 600000, args: ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const want = process.argv.slice(2), on = (n) => !want.length || want.includes(n), HOST = "http://127.0.0.1:3300/";
const open = async (url, w, h) => { const p = await b.newPage(); await p.evaluateOnNewDocument(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 })); await p.setViewport({ width: w, height: h }); p.on("pageerror", (e) => console.log("!", e.message)); await p.goto(HOST + url, { timeout: 120000 }); return p; };

if (["wear-her", "wear-him", "extras"].some(on)) {
  const p = await open("work/a1/stills.html", 256, 256); await p.waitForFunction("window.all", { timeout: 180000 });
  for (const sheet of ["wear-her", "wear-him", "extras"]) if (on(sheet)) for (const [i, key] of CELLS[sheet].entries()) { await p.evaluate((s, k) => window.cell(s, k), sheet, key); await p.screenshot({ path: `${OUT}${sheet}.${i}.png` }); }
  await p.close();
}
if (on("cast")) { const p = await open("work/a1/stills.html?place=living", 448, 560); await p.waitForFunction("window.all", { timeout: 180000 }); for (const c of CAST) { await p.evaluate((x) => window.portrait(x), c); await p.screenshot({ path: `${OUT}cast-${c.key}.png` }); } await p.close(); }
for (const [name, pose, away, yaw, low, tilt] of [["talk", 1, 3.3, 0, -.42, 6], ["hug", 2, 3.7, 0, -.60, 4], ["dance", 1, 3.7, 0, -.60, 4], ["kiss", 2, 3.7, 0, -.60, 4]]) if (on(name)) {
  const p = await open("?try=1", 800, 1000); await p.waitForFunction("window.makerForTests", { timeout: 180000 }); const wait = (t) => new Promise((r) => setTimeout(r, t)); await p.waitForFunction((n) => [...document.querySelectorAll(".maker button")].some((x) => x.textContent.trim().toLowerCase().startsWith(n)), { timeout: 60000 }, name === "hug" ? "close" : name); await wait(1500);
  await p.evaluate((n) => { const all = [...document.querySelectorAll(".maker button")]; (n === "hug" ? all.find((x) => x.textContent.trim() === "Close") : all.find((x) => x.textContent.trim().toLowerCase().startsWith(n))).click(); }, name);   // (the page opens with the hug) await wait(3500);
  await p.evaluate(() => [...document.querySelectorAll(".maker button")].find((x) => x.textContent.trim() === "Stop")?.click()); await wait(1500);
  await p.evaluate((n) => [...document.querySelectorAll(".maker button")].find((x) => x.textContent.trim().startsWith(n))?.click(), String(pose)); await wait(2500);
  await p.evaluate((d, y, dy, t) => { const K = window.makerForTests, h = ["her", "him"].map((w) => K.crew.people[w].bones.head.matrixWorld.elements); for (let e = K.stage.canvas ?? document.querySelector(".maker canvas"); e && e !== document.body; e = e.parentElement) for (const s of e.parentElement.children) if (s !== e) s.style.visibility = "hidden"; K.stage.lookAt([(h[0][12] + h[1][12]) / 2, Math.max(h[0][13], h[1][13]) + dy, (h[0][14] + h[1][14]) / 2], d, y, t); K.stage.snap(); K.stage.render(0); }, away, yaw, low, tilt); await wait(400);
  await p.screenshot({ path: `${OUT}${name}.png` }); await p.close(); console.log(name);
}
await b.close();

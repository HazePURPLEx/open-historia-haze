/*! Open Historia — pictures of the trial map © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/alive-map/shoot.mjs <built folder> <folder for the pictures>
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright"), [from, to] = process.argv.slice(2).map((one) => path.resolve(one)), TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp" };
fs.mkdirSync(to, { recursive: true });
const server = http.createServer((ask, answer) => { const file = path.join(from, ask.url === "/" ? "index.html" : decodeURIComponent(ask.url.split("?")[0])); if (!file.startsWith(from) || !fs.existsSync(file)) { answer.writeHead(404).end(); return; } answer.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" }); fs.createReadStream(file).pipe(answer); }).listen(0);
await new Promise((done) => server.once("listening", done));
const browser = await chromium.launch(), address = `http://localhost:${server.address().port}/`;
const openOn = async (width, height) => {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("console", (line) => { if (["error", "warning"].includes(line.type())) console.log(line.type(), line.text()); }); page.on("pageerror", (error) => console.log("ERROR", error.message));
  await page.addInitScript(() => { window.__ALIVE_SHOOT__ = (its) => { window.S = its; }; });
  await page.route(/googleapis|gstatic/, (route) => route.abort());
  await page.goto(address); await page.waitForFunction(() => window.S, null, { timeout: 30000 }); await page.evaluate(() => window.S.press(false)); await page.waitForTimeout(1200);
  return page;
};
const shot = (page, name) => page.screenshot({ path: path.join(to, `${name}.png`) });
const wide = async () => {
  const page = await openOn(1600, 900);
  await page.evaluate(() => window.S.to(4)); await page.waitForTimeout(300); await shot(page, "1-world");
  console.log("a picture takes", await page.evaluate(() => window.S.cost()), "ms");
  await page.evaluate(() => window.S.to(16)); await page.evaluate(() => window.S.fly(-2, 46, 0.3)); await page.waitForTimeout(900); await shot(page, "2-near");
  const tag = await page.evaluate(() => { const one = window.S.tags().find(({ id }) => id === "hale"); return one && [one.x, one.y]; });
  if (tag) { await page.mouse.click(...tag); await page.waitForTimeout(400); await shot(page, "3-event"); }
  await page.evaluate(() => window.S.to(23.6)); await page.keyboard.press("Escape"); await page.click("#whole"); await page.waitForTimeout(900); await page.click("#people"); await page.waitForTimeout(300); await shot(page, "4-list");
  await page.click("#people"); const lone = await page.evaluate(() => { const one = window.S.marks().find(({ rows }) => rows.length === 1 && rows[0].id === "nadia") || window.S.marks().find(({ rows }) => rows[0].id === "kenji"); return one && [one.x, one.y]; });
  if (lone) { await page.mouse.click(...lone); await page.waitForTimeout(400); await shot(page, "5-person"); }
  await page.close();
};
const small = async () => { const page = await openOn(390, 800); await page.evaluate(() => window.S.to(4)); await page.waitForTimeout(300); await shot(page, "6-phone"); await page.close(); };
await Promise.all([wide(), small()]);
await browser.close(); server.close();

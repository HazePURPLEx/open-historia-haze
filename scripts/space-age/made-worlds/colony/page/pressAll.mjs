/*! Open Historia — opens the page of a colony with every kind of colony and presses everything on it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node pressAll.mjs <folder made by tryPage.mjs> <folder for pictures>
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { KINDS } from "./kinds.js";

const { chromium } = createRequire(import.meta.url)("playwright"), [, , from, out] = process.argv, browser = await chromium.launch(); fs.mkdirSync(out, { recursive: true }); let wrong = 0, pressed = 0;
const names = (page) => page.$$eval("main button:not(:disabled)", (all) => all.map((one) => one.innerText.replace(/\s+/g, " ").trim() || one.getAttribute("aria-label")));
for (const kind of Object.keys(KINDS)) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } }), faults = []; page.on("pageerror", (e) => faults.push(e.message)); page.on("console", (m) => { if (m.type() === "error") faults.push(m.text().slice(0, 200)); });
  const open = async () => { await page.goto(`about:blank`); await page.goto(`file://${path.resolve(from)}/index.html#${encodeURIComponent(kind)}`); await page.waitForSelector("main"); }; await open(); await page.screenshot({ path: path.join(out, `${kind.replace(/\W+/g, "-")}.jpg`), type: "jpeg", quality: 85, fullPage: true });
  const all = await names(page), says = [], strange = (await page.innerText("main")).match(/undefined|NaN|\[object|null|Infinity/); if (strange) faults.push(`says ${strange[0]}`);
  for (let n = 0; n < all.length; n += 1) {
    await open(); const was = await page.evaluate(() => JSON.stringify(window.shown.world)), one = page.locator("main button:not(:disabled)").nth(n), stood = await one.evaluate((e) => Boolean(e.closest(".oh-town-stands"))); await one.click(); pressed += 1; let then = "";
    if (all[n] === "Build something else" || stood) { const kinds = page.locator(".oh-town-kinds button"); if (await kinds.count()) { await kinds.nth(2).click(); then = await page.innerText(".oh-town-wide").catch(() => ""); if (then) await page.click(".oh-town-wide"); } }
    if (all[n] === "Rename") { await page.fill("main input", "New Name"); await page.keyboard.press("Enter"); }
    const now = await page.evaluate(() => JSON.stringify(window.shown.world)), said = await page.innerText("[role=status]"), odd = (await page.innerText("main")).match(/undefined|NaN|\[object|null|Infinity/); if (odd) faults.push(`after ${all[n]} says ${odd[0]}`); says.push(`${all[n]}${then ? ` > ${then}` : ""}: ${was === now ? "same" : "changed"}${said ? ` (${said})` : ""}`);
  }
  if (await page.locator("main select").count()) { await open(); await page.selectOption("main select", { index: 1 }); pressed += 1; says.push(`calling: ${await page.$eval("main select", (e) => e.value)}`); }
  await open(); for (let n = 0; n < 12; n += 1) await page.click("footer button:last-child"); const later = (await page.innerText("main")).match(/undefined|NaN|\[object|Infinity/); if (later) faults.push(`a year later says ${later[0]}`);
  wrong += faults.length; console.log(`== ${kind}${faults.length ? `  WRONG: ${[...new Set(faults)].join(" | ")}` : ""}\n   ${says.join("\n   ")}`); await page.close();
}
console.log(`${Object.keys(KINDS).length} kinds, ${pressed} presses, ${wrong} wrong`); await browser.close();

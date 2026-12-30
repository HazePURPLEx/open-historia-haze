/*! Open Historia — plays the page of the trial battle as somebody would, with keys and mouse, and says what went wrong © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/swarm-trial/play.mjs <folder for pictures> [many] [seconds] [phone]
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { make } from "./build.mjs";
import { open } from "./shoot.mjs";

const [, , out, many = "300", seconds = "12", phone = ""] = process.argv, tmp = fs.mkdtempSync(path.join(os.tmpdir(), "swarm-")); fs.mkdirSync(out, { recursive: true }); await make(tmp, false);
const { page, close } = await open(tmp, phone ? { wide: 800, high: 380, touch: true } : {}), shot = (name) => page.screenshot({ path: path.join(out, `${name}.jpg`), type: "jpeg", quality: 85 }), text = (id) => page.evaluate((key) => document.getElementById(key).textContent.replace(/\s+/g, " ").trim(), id);
await shot("begin"); if (process.env.LAST) { await page.locator(`label:has(input[value="last"])`).click(); await page.locator(`label:has(input[value="normal"])`).click(); } console.log("nothing of the tests in it:", await page.evaluate("window.trial === undefined")); await page.locator(`label:has(input[value="${many}"])`).click(); await page.locator("#go").click(); await page.waitForTimeout(1500);
if (phone) { const hand = await page.context().newCDPSession(page), touch = (type, points) => hand.send("Input.dispatchTouchEvent", { type, touchPoints: points }); await shot("phone"); await touch("touchStart", [{ x: 120, y: 260 }]); await touch("touchMove", [{ x: 120, y: 180 }]); await page.waitForTimeout(2500); await touch("touchEnd", []); await page.locator(".next").click(); await page.waitForTimeout(800); console.log("weapon:", await text("rounds")); await shot("phone-later"); }
else {
  await page.keyboard.down("KeyW"); await page.waitForTimeout(1500); await page.keyboard.up("KeyW"); await page.mouse.move(640, 360); await page.mouse.down(); for (let n = 0; n < Number(seconds) * 2; n += 1) { await page.mouse.move(640 + ((n * 37) % 200) - 100, 360 + (n % 3) * 4); await page.waitForTimeout(500); } await page.mouse.up(); console.log("told:", await text("told"), "| gun:", await text("gun"), "|", await text("healthSaid")); await shot("play");
  for (const key of ["Digit3", "Digit2"]) { await page.keyboard.press(key); await page.waitForTimeout(900); console.log(key, await text("rounds")); } await page.keyboard.press("Escape"); await page.waitForTimeout(400); console.log("paused:", await page.locator("#halt").isVisible()); await shot("paused"); await page.locator("#on").click(); await page.waitForTimeout(700); console.log("goes on:", !(await page.locator("#halt").isVisible()), await text("told"));
}
await close(); fs.rmSync(tmp, { recursive: true, force: true });

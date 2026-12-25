import { createRequire } from "node:module"; const require = createRequire("/opt/npm-tools/node_modules/"); const { chromium } = require("playwright"); import fs from "node:fs";
export const errs = [];
export const open = async ({ w = 1280, h = 760, touch = false, q = "", state = null, wait = true, dpr = 1 } = {}) => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--use-angle=vulkan", "--ignore-gpu-blocklist", "--no-sandbox"] });
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, deviceScaleFactor: dpr }); if (state) await ctx.addInitScript((s) => { if (!sessionStorage.seeded) { sessionStorage.seeded = 1; for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); } }, state);
  const p = await ctx.newPage(); let step = "open"; p.step = (s) => { step = s; };
  p.on("pageerror", (e) => { errs.push([step, "PAGEERROR " + (e.stack || e.message).slice(0, 700)]); console.log("!!", step, errs.at(-1)[1]); });
  p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver|swiftshader|favicon|\[vite\]|GroupMarker/i.test(m.text())) { errs.push([step, m.type() + " " + m.text().slice(0, 700)]); console.log("!!", step, errs.at(-1)[1]); } });
  p.on("crash", () => console.log("!! CRASH", step)); p.on("requestfailed", (r) => console.log("!! req", r.url().slice(0, 120)));
  await p.goto("http://localhost:5199/scene-maker-try.html" + q); if (wait) await p.waitForFunction("window.app !== undefined", null, { timeout: 240000 });
  p.b = b; p.shot = (n) => p.screenshot({ path: `/tmp/maker-try/${n}.png`, timeout: 120000 }); p.press = (label, scope = "") => p.evaluate(([l, s]) => { const x = [...document.querySelectorAll((s || ".maker") + " button")].filter((e) => e.offsetParent !== null).find((e) => (e.getAttribute("aria-label") || e.textContent).trim() === l) || [...document.querySelectorAll((s || ".maker") + " button")].filter((e) => e.offsetParent !== null).find((e) => e.textContent.trim().startsWith(l)); if (!x) return false; x.click(); return true; }, [label, scope]);
  p.said = () => p.evaluate(() => document.querySelector(".said")?.textContent || ""); return p;
};

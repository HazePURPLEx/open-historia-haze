// A browser that stays open and does what it is sent, so the built game can be played a step at a time.   node browser.mjs [port] [folder]
//   curl -s --noproxy '*' --data-binary 'await S.open("http://localhost:4112"); return S.text()' http://localhost:4600/
// What is sent is the body of an async function: `page` (Playwright), `S` (below), `sleep(ms)`, `shot("name")` (<folder>/shots/name.png), `fs`.
// The answer is what it returns, then what went wrong on the page since. It says yes to every "are you sure?" by itself.
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const port = Number(process.argv[2]) || 4600, folder = path.resolve(process.argv[3] || "browser");
fs.mkdirSync(`${folder}/shots`, { recursive: true });
const context = await chromium.launchPersistentContext(`${folder}/profile`, { viewport: { width: 1600, height: 900 }, args: ["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
// The pretend AI, unless another was chosen here before (pretend-ai.mjs).
await context.addInitScript(() => { if (localStorage.getItem("ai_fallback_list") || !location.port) return; for (const [key, value] of Object.entries({ api_provider: "openai-compatible", openai_compatible_endpoint: "http://localhost:4556/v1", openai_compatible_model: "pretend", openai_compatible_api_key: "x" })) localStorage.setItem(key, value); });
const page = context.pages()[0] || await context.newPage(), log = [];
page.on("console", (said) => { if (said.type() === "error") log.push(said.text().slice(0, 400)); });
page.on("pageerror", (error) => log.push(`PAGE ERROR ${String(error.stack || error).slice(0, 700)}`));
page.on("dialog", (dialog) => { log.push(`ASKED ${dialog.message()}`); dialog.accept(); });
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const shot = async (name) => { await page.screenshot({ path: `${folder}/shots/${name}.png`, timeout: 90000 }); return `${folder}/shots/${name}.png`; };
const S = {
  // The last button on the screen with exactly this name; one that only begins with it with `begins`. By the page's own click: Playwright's waits for the map to stand still.
  press: async (name, { begins = false, ms = 800 } = {}) => {
    const said = await page.evaluate(([name, begins]) => {
      const of = (one) => (one.getAttribute("aria-label") || one.innerText || "").replace(/\s+/g, " ").trim();
      const button = [...document.querySelectorAll("button,[role=button],[role=tab],[role=radio],[role=menuitem]")].filter((one) => one.getClientRects().length && (begins ? of(one).startsWith(name) : of(one) === name)).at(-1);
      if (!button) return `no "${name}" here`; if (button.disabled) return `"${name}" is off`; button.click(); return "";
    }, [name, begins]);
    await sleep(ms); return said;
  },
  // The game's front page, past the vault door and the notice, and into the last game.
  open: async (address) => { await page.goto(address, { waitUntil: "domcontentloaded" }); await sleep(6500); await S.press("Open", { ms: 2000 }); await page.keyboard.press("Escape"); await sleep(400); return S.press("Resume", { ms: 7000 }); },
  // A skip by its choice in the Timeline ("1 week"), and so long for it to land.
  skip: async (choice, ms = 10000) => { await page.mouse.click(1567, 37); await sleep(900); const said = await page.evaluate((choice) => { const button = [...document.querySelectorAll("button")].filter((one) => one.getClientRects().length && one.innerText.endsWith(`\n${choice}`)).at(-1); if (!button) return `no "${choice}" here`; button.click(); return ""; }, choice); await sleep(ms); return said; },
  // What the open window says, or the whole page; and the names of every button there is.
  text: () => page.evaluate(() => ([...document.querySelectorAll(".oh-window,[role=dialog]")].filter((one) => one.getClientRects().length).at(-1) || document.body).innerText.replace(/\n+/g, " | ").slice(0, 6000)),
  buttons: () => page.evaluate(() => [...document.querySelectorAll("button,[role=button],[role=radio],input,textarea")].filter((one) => one.getClientRects().length).map((one) => (one.getAttribute("aria-label") || one.innerText || one.placeholder || "").replace(/\s+/g, " ").slice(0, 40)).join(" | ")),
};
const Task = Object.getPrototypeOf(async () => {}).constructor;
http.createServer((request, reply) => {
  let body = "";
  request.on("data", (part) => { body += part; });
  request.on("end", async () => {
    const from = log.length; let out;
    try { out = await new Task("page", "S", "sleep", "shot", "fs", body)(page, S, sleep, shot, fs); } catch (error) { out = `ERROR ${String(error.stack || error).slice(0, 900)}`; }
    // (The world's map tiles aren't reached here: that is not a fault.)
    const wrong = [...new Set(log.slice(from))].filter((one) => !/arcgis|pmtiles|TUNNEL|404 \(Not|403|Failed to fetch/.test(one)).slice(0, 25);
    reply.end(`${typeof out === "string" ? out : JSON.stringify(out, null, 1) ?? "done"}${wrong.length ? `\n-- wrong --\n${wrong.join("\n")}` : ""}\n`);
  });
}).listen(port, "127.0.0.1", () => console.log(`ready on ${port}`));

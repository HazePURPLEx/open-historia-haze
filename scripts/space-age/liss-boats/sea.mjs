/*! Open Historia — the crossing of the open sea by itself, for pictures © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-boats/sea.mjs <built folder> <folder for pictures> [day|dusk|night] [low|medium|maximum] [seconds, … at which a picture is taken]
// The folder is city-life/build.mjs's. It is drawn in the page here, so that time goes only as this script says.
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import { browse } from "../made-worlds/shoot.mjs";
import { serve } from "../city-life/build.mjs";

const [, , dir, out, hour = "dusk", graphics = "medium", when = "1,4,7"] = process.argv, root = path.resolve(import.meta.dirname, "../../.."); fs.mkdirSync(out, { recursive: true });
await build({ stdin: { contents: 'import { createCrossing } from "./src/Game/Space/boat/crossing.js"; window.createCrossing = createCrossing;', resolveDir: root }, outfile: path.join(dir, "sea.js"), bundle: true, format: "esm", target: "es2022", define: { "import.meta.env": "undefined" }, logLevel: "error" });
fs.writeFileSync(path.join(dir, "sea.html"), '<!DOCTYPE html><style>body{margin:0;background:#000}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas><script type="module" src="sea.js"></script>');
const { server, url } = await serve(dir), browser = await browse(), page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), from = Date.now(); page.on("pageerror", (e) => console.log("ERROR", String(e.stack || e).slice(0, 600))); page.on("console", (m) => { if (m.type() === "error") console.log(m.text().slice(0, 500)); }); page.setDefaultTimeout(200000);
await page.goto(`${url}sea.html`); await page.waitForFunction(() => window.createCrossing); console.log(await page.evaluate(async ([hour_, tier]) => { const canvas = document.querySelector("canvas"), t = performance.now(), sea = window.sea = window.createCrossing({ canvas, hour: hour_, graphics: tier, base: "./", worker: () => new Worker("./landWorker.js", { type: "module" }) }); sea.size(1280, 720, 1); await sea.ready(); return `ready ${Math.round(performance.now() - t)} ms`; }, [hour, graphics]));
let at = 0; for (const to of when.split(",").map(Number)) { const said = await page.evaluate(async ([much, right]) => { for (let n = 0; n < much * 30; n += 1) { window.sea.step(1 / 30, { right: right > 0 && n > much * 20, left: right < 0 && n > much * 20 }); if (n % 6 === 0) { window.sea.made.follow(window.sea.it.x, window.sea.it.z, true); await new Promise((go) => { setTimeout(go, 16); }); } } window.sea.draw(0.033); window.sea.step(1 / 30, {}); window.sea.draw(0.033); const { x, z, ahead, lean } = window.sea.it; return { x, z, ahead, lean, rings: window.sea.passed }; }, [to - at, Math.round(to) % 2 ? 1 : -1]); at = to; await page.screenshot({ path: path.join(out, `sea-${hour}-${to}.jpg`), type: "jpeg", quality: 90 }); console.log(to, JSON.stringify(said), `${Math.round((Date.now() - from) / 1000)} s`); }
await browser.close(); server.close();

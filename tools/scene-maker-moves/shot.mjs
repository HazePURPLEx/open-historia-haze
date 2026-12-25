// node shot.mjs <game folder> <spec.json> <out.png> [w] [h] [cols]   spec: [{ scene, pair, t, on: [x,y,z] added to the middle between them (or "him"|"her" part), far, yaw, pitch, say }]
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process"; import { createRequire } from "node:module"; import os from "node:os"; import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT || "playwright"), HERE = path.dirname(fileURLToPath(import.meta.url)), TMP = os.tmpdir();
const [dir, specFile, out, cw = 360, ch = 440, cols = 0] = process.argv.slice(2), spec = JSON.parse(fs.readFileSync(specFile, "utf8")), W = +cw, H = +ch;
const TYPES = { ".js": "text/javascript", ".mjs": "text/javascript", ".html": "text/html", ".webp": "image/webp", ".json": "application/json" };
const PAIRS = fs.readFileSync(path.join(HERE, "lab.mjs"), "utf8").match(/export const PAIRS = (\{[\s\S]*?\n\});/)[1];
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0;background:#1a1714"><canvas id="c" style="width:${W}px;height:${H}px;display:block"></canvas><script type="module">
import { createStage } from "/src/SceneMaker/js/stage/stage.js"; import { loadPeople } from "/src/SceneMaker/js/people/people.js"; import { createMover, blankAnimation } from "/src/SceneMaker/js/move/move.js"; import { SCENES } from "/lab/scenes.mjs";
const PAIRS = ${PAIRS};
const canvas = document.getElementById("c"), stage = await createStage(canvas, { base: "/public/scene-maker/assets/", quality: "high" }), cast = await loadPeople({ base: "/public/scene-maker/assets/" });
let now = {}, clips = {}; window.shoot = async (one) => {
  if (now.pair !== one.pair) { for (const w of ["him","her"]) if (now[w]) { stage.setPerson(w, null); now[w].dispose(); } now = { pair: one.pair }; clips = {}; for (const w of ["him","her"]) { const p = cast.create(w); p.setShape(PAIRS[one.pair][w].shape); await p.setLook(PAIRS[one.pair][w].look); await p.settled; p.root.visible = true; now[w] = p; stage.setPerson(w, p); } now.m = null; }
  const S = SCENES[one.scene]; stage.setPlace(S.place); if (!now.m) { now.m = createMover({ ground: stage.ground, places: () => stage.places }); now.m.attach("him", now.him).attach("her", now.her); } const m = now.m; m.places_ = () => (typeof stage.places === "function" ? stage.places() : stage.places);
  if (!clips[one.scene]) { const c = m.compile(S.make(m, blankAnimation)); c.prepare(); clips[one.scene] = c; } const c = clips[one.scene];
  for (let k = 12; k >= 0; k--) { c.sample(Math.max(0, one.t - k / 30)); now.him.update(1 / 30); now.her.update(1 / 30); }
  const A = m.pair.b[0], B = m.pair.b[1], who = one.at?.startsWith("him") ? A : B, on = one.at ? { hand0: who.palmAt[0], hand1: who.palmAt[1], head: who.eye, hips: who.H, chest: who.P[5], foot: who.ankle[0], knee: who.knee[0] }[one.at.split(".")[1]] : [(A.H[0] + B.H[0]) / 2, (A.H[1] + B.H[1]) / 2 - .05, (A.H[2] + B.H[2]) / 2], o = one.on || [0, 0, 0];
  stage.lookAt([on[0] + o[0], on[1] + o[1], on[2] + o[2]], one.far || 3.4, one.yaw ?? 20, one.pitch ?? 6); stage.snap(); stage.render(0); await new Promise((r) => setTimeout(r, 30)); stage.snap(); stage.render(.016); return canvas.toDataURL("image/png"); };
window.ready = true;
</script>`;
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") { r.setHeader("content-type", "text/html"); return r.end(page); } const f = u.startsWith("/lab/") ? path.join(HERE, u.slice(5)) : path.join(dir, u); try { const d = fs.readFileSync(f); r.setHeader("content-type", TYPES[path.extname(f)] || "application/octet-stream"); r.end(d); } catch { r.statusCode = 404; r.end(); } }).listen(0, "127.0.0.1"); await new Promise((r) => server.once("listening", r));
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
p.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 600))); p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader|GL Driver/i.test(m.text())) console.log(m.type(), m.text().slice(0, 400)); });
await p.addInitScript(() => Object.defineProperty(navigator, "hardwareConcurrency", { get: () => 8 }));   // (or a small machine is shown the lighter clothes, which he isn't)
await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction("window.ready", null, { timeout: 180000 });
const files = []; for (const [i, one] of spec.entries()) { const url = await p.evaluate((o) => window.shoot(o), one), f = `${TMP}/s-${process.pid}-${i}.png`; fs.writeFileSync(f, Buffer.from(url.split(",")[1], "base64")); files.push(f); }
await b.close(); server.close();
fs.writeFileSync(`${TMP}/s-${process.pid}.json`, JSON.stringify({ files, say: spec.map((s) => s.say || `${s.pair} ${s.scene} ${s.t}`), cols: +cols || 5, out }));
execSync(`python3 "${HERE}/sheet.py" ${TMP}/s-${process.pid}.json`, { stdio: "inherit" }); for (const f of files) fs.rmSync(f, { force: true }); process.exit(0);

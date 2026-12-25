// As look3.mjs, but plainer and lighter (no room, low quality, one dot for one), and it carries on after the browser falls over for want of memory. DPR=1.5 for finer pictures.
// CHROME: a browser of your own, drawn by Vulkan (ten times as quick here). THREE: the folder with node_modules/three in it, if the game's has none. QUALITY: low or high. KEEP: a file to write the pictures' names to, instead of one sheet.
// Photographs people of the scene maker, from any copy of the game.
//   node tools/scene-maker-wear/lite.mjs <game folder> <spec.json> <out.png> [cell width 420] [cell height 520] [columns]
// spec.json: [{ who:"her"|"him", shape:{}, look:{}, face:{} , place:"living"|"studio"|"bedroom", view:"face"|"faceside"|"face34"|"back"|"bust"|"body"|"bodyside"|"bodyback", say:"words under it" }]
// pose: "stand" and so on; on: a bone to look from, instead of the head.
// PLAYWRIGHT: where playwright is, if it is not installed here.   cam (from the head): [x, y, z, how far, yaw, pitch], yaw 0 front, 38 three-quarter, 88 side.
// One browser at a time for everybody (a lock), as there are two processor cores and no graphics card. Prints page errors.
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
const require = createRequire(import.meta.url), { chromium } = require(process.env.PLAYWRIGHT || "playwright");
const [dir, specFile, out, cw = 420, ch = 520, cols = 0] = process.argv.slice(2), spec = JSON.parse(fs.readFileSync(specFile, "utf8")), W = +cw, H = +ch;
const LOCK = "/tmp/look.lock"; for (;;) { try { fs.mkdirSync(LOCK); break; } catch { try { const pid = +fs.readFileSync(LOCK + "/pid", "utf8"); process.kill(pid, 0); } catch (e) { if (e.code === "ESRCH") { fs.rmSync(LOCK, { recursive: true, force: true }); continue; } } await new Promise((r) => setTimeout(r, 1500)); } } fs.writeFileSync(LOCK + "/pid", String(process.pid));
const free = () => fs.rmSync(LOCK, { recursive: true, force: true }); process.on("exit", free); for (const s of ["SIGINT", "SIGTERM"]) process.on(s, () => process.exit(1));
const TYPES = { ".js": "text/javascript", ".html": "text/html", ".webp": "image/webp", ".json": "application/json" };
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0;background:#1a1714"><canvas id="c" style="width:${W}px;height:${H}px;display:block"></canvas><script type="module">
import { createStage } from "/src/SceneMaker/js/stage/stage.js"; import { loadPeople } from "/src/SceneMaker/js/people/people.js"; import { createMover } from "/src/SceneMaker/js/move/move.js";
import * as THREE_ from "three";
const canvas = document.getElementById("c"), stage = await createStage(canvas, { base: "/public/scene-maker/assets/", quality: "${process.env.QUALITY || "low"}" }).then((s) => { s.renderer.debug.checkShaderErrors = true; return s; }), cast = await loadPeople({ base: "/public/scene-maker/assets/" });
window.shoot = async (one) => {
  const who = one.who || "her", p = cast.create(who); stage.setPlace(one.place || "plain"); stage.setPerson(who, p); const m = createMover({ ground: stage.ground, places: () => stage.places }); m.attach(who, p);
  p.setShape(one.shape || {}); await Promise.resolve(p.setLook(one.look || {})); await p.settled; if (one.face) p.setFace?.(one.face); p.root.visible = true; p.root.updateMatrixWorld(true);
  if (one.pose) { m.ready(one.pose, who); p.root.updateMatrixWorld(true); p.update?.(0); p.root.updateMatrixWorld(true); }
  if (one.do) await (new (Object.getPrototypeOf(async function(){}).constructor)("stage", "p", "THREE", one.do))(stage, p, THREE_);
  const b = p.bones, V = b.head.position.clone(); b[one.on || "head"].getWorldPosition(V);
  const h = V.y, z = V.z, x = V.x;
  // [on, far, yaw, pitch]
  const at = { face: [[x, h + .085, z + .05], .95, 0, 2], face34: [[x, h + .085, z + .04], .95, 38, 2], faceside: [[x, h + .085, z + .02], .95, 88, 2], back: [[x, h + .02, z], 1.35, 180, 4], bust: [[x, h - .12, z], 1.9, 18, 3], body: [[x, h * .56, z], 4.6, 12, 4], bodyside: [[x, h * .56, z], 4.6, 88, 4], bodyback: [[x, h * .56, z], 4.6, 180, 4] }[one.view || "face"];
  stage.lookAt(...(one.cam ? [[x + one.cam[0], h + one.cam[1], z + one.cam[2]], ...one.cam.slice(3)] : at)); stage.snap(); for (let i = 0; i < 3; i++) { p.update?.(0); stage.render(0); } await new Promise((r) => setTimeout(r, 60)); stage.snap(); stage.render(.016);
  const url = canvas.toDataURL("image/png"); m.dispose?.(); stage.setPerson(who, null); p.dispose(); return url; };
window.ready = true;
</script>`;
const server = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split("?")[0]); if (u === "/") { r.setHeader("content-type", "text/html"); return r.end(page); } const f = path.join(process.env.THREE && u.startsWith("/node_modules/three/") ? process.env.THREE : dir, u); try { const d = fs.readFileSync(f); r.setHeader("content-type", TYPES[path.extname(f)] || "application/octet-stream"); r.end(d); } catch { r.statusCode = 404; r.end(); } }).listen(0, "127.0.0.1"); await new Promise((r) => server.once("listening", r));
const files = spec.map((_, i) => `/tmp/shot-${process.pid}-${i}.png`); let at = 0, falls = 0;
while (at < spec.length && falls < 8) { let b; try {
  b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ["--use-angle=vulkan", "--ignore-gpu-blocklist", "--no-sandbox"] } : { args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }); const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +(process.env.DPR || 1) });
  p.on("pageerror", (e) => console.log("PAGEERROR", e.message.slice(0, 600))); p.on("console", (m) => { if (["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader|GL Driver/i.test(m.text())) console.log(m.type(), m.text().slice(0, 400)); });
  await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.waitForFunction("window.ready", null, { timeout: 180000 });
  while (at < spec.length) { const url = await p.evaluate((o) => window.shoot(o), spec[at]); fs.writeFileSync(files[at], Buffer.from(url.split(",")[1], "base64")); at++; }
} catch (e) { falls++; console.log("fell at", at, e.message.slice(0, 60)); } try { await b?.close(); } catch {} } server.close(); free(); files.length = at; if (process.env.KEEP) { fs.writeFileSync(process.env.KEEP, JSON.stringify(files)); process.exit(0); }
fs.writeFileSync(`/tmp/look-${process.pid}.json`, JSON.stringify({ files, say: spec.map((s) => s.say || ""), cols: +cols || Math.min(5, Math.ceil(Math.sqrt(files.length * 1.6))), out }));
execSync(`python3 "${path.join(path.dirname(fileURLToPath(import.meta.url)), "sheet.py")}" /tmp/look-${process.pid}.json`, { stdio: "inherit" }); process.exit(0);

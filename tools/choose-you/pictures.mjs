// The small pictures of the screen where he chooses who he is (src/Game/GameUI/choose/ChooseYou.jsx): public/choose-you/faces.webp, every face with the
// hair it comes with, and public/choose-you/hair-<n>.webp, face n with each of the haircuts. Drawn by the Editor's own figure, with nothing behind him.
// Draw them again when the faces or haircuts on offer (src/runtime/chooseYou.js), or the Editor's heads or hair, change:
//   node tools/choose-you/pictures.mjs [faces] [n …]        try: node tools/choose-you/pictures.mjs --look <file.png> <n>   (him as the screen shows him)
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { dressedAs, FACES, figureChosen, HAIRS } from "../../src/runtime/chooseYou.js";

const { chromium } = createRequire(import.meta.url)("playwright"), root = fileURLToPath(new URL("../../", import.meta.url)), out = `${root}public/choose-you/`, SIDE = 176, COLUMNS = 4;
const args = process.argv.slice(2), look = args[0] === "--look" ? args[1] : "", wanted = look ? [] : args, TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".json": "application/json" };
const FACE = { far: .47, low: .062, yaw: 10, pitch: 0 }, HAIR = { ...FACE, yaw: 24, pitch: 2 };
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0"><div id="c" style="width:${look ? 1200 : 200}px;height:${look ? 1080 : 200}px"></div><script type="module">
import { openStand } from "/src/Game/GameUI/choose/stand.js";
const stand = await openStand(document.getElementById("c"), { base: "/public/scene-maker/assets/", small: ${!look} }), { stage, Color } = stand, S = ${SIDE};
const over = async (colour, w, h, at) => { stage.scene.background = new Color(colour); const i = new Image(); i.src = stage.picture(w, h, { who: "him", at, type: "image/png", unseen: true }); await i.decode(); const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); g.drawImage(i, 0, 0); return g.getImageData(0, 0, w, h); };
// Before black and before white: what differs is what one sees through.
const cut = async (w, h, at) => { const k = await over("#000", w, h, at), l = await over("#fff", w, h, at), B = k.data, V = l.data, most = V[0] - B[0], made = new ImageData(w, h); for (let i = 0; i < B.length; i += 4) { const a = Math.min(1, Math.max(0, 1 - ((V[i] - B[i]) + (V[i + 1] - B[i + 1]) + (V[i + 2] - B[i + 2])) / (3 * most))); if (a < .02) continue; for (let c = 0; c < 3; c += 1) made.data[i + c] = Math.min(255, B[i + c] / a); made.data[i + 3] = a * 255; } return createImageBitmap(made); };
window.sheet = async (figures, view) => { const c = document.createElement("canvas"); c.width = S * ${COLUMNS}; c.height = S * Math.ceil(figures.length / ${COLUMNS}); const g = c.getContext("2d"); g.imageSmoothingQuality = "high"; for (const [n, one] of figures.entries()) { await stand.show(one, view); g.drawImage(await cut(S * 2, S * 2, stand.at(view)), (n % ${COLUMNS}) * S, Math.floor(n / ${COLUMNS}) * S, S, S); } return c.toDataURL("image/webp", .86); };
window.look = async (figure) => { await stand.show(figure); const c = document.createElement("canvas"); c.width = 1200; c.height = 1080; const { VIEW } = await import("/src/Game/GameUI/choose/stand.js"), g = c.getContext("2d"); g.fillStyle = "#7a5a48"; g.fillRect(0, 0, 1200, 1080); g.drawImage(await cut(1200, 1080, stand.at(VIEW)), 0, 0); return c.toDataURL("image/png"); };
window.ready = true;</script>`;
const server = http.createServer((ask, answer) => {
  const at = decodeURIComponent(ask.url.split("?")[0]), file = path.join(root, at);
  if (at === "/") { answer.setHeader("content-type", "text/html"); answer.end(page); return; }
  if (!file.startsWith(root) || !fs.existsSync(file)) { answer.statusCode = 404; answer.end(); return; }
  answer.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream"); answer.end(fs.readFileSync(file));
}).listen(0, "127.0.0.1");
await new Promise((done) => server.once("listening", done));
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), tab = await browser.newPage({ viewport: { width: 1200, height: 1080 } });
tab.on("pageerror", (error) => console.log(error.message.slice(0, 300)));
await tab.goto(`http://127.0.0.1:${server.address().port}/`); await tab.waitForFunction("window.ready", null, { timeout: 120000 });
// (In a plain dark jumper: only its collar is seen.)
const CLOTHES = { possessions: [{ name: "Jumper", slot: "top", wearing: true, looks: { piece: "jumper", colour: look ? "grey" : "charcoal" } }] };
const figure = (pick) => dressedAs(figureChosen(pick), CLOTHES), keep = (file, url) => fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64"));
if (look) keep(look, await tab.evaluate((one) => window.look(one), figure(FACES[Number(args[2]) || 0])));
else {
  fs.mkdirSync(out, { recursive: true });
  if (!wanted.length || wanted.includes("faces")) { keep(`${out}faces.webp`, await tab.evaluate(([all, view]) => window.sheet(all, view), [FACES.map(figure), FACE])); console.log("drawn: the faces"); }
  for (const [n, face] of FACES.entries()) if (!wanted.length || wanted.includes(String(n))) { keep(`${out}hair-${n}.webp`, await tab.evaluate(([all, view]) => window.sheet(all, view), [HAIRS.map((hair) => figure({ ...face, hair: hair.key })), HAIR])); console.log("drawn: the haircuts on face", n); }
}
await browser.close(); server.close();

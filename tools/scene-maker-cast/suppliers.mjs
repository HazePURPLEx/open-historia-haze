// The six suppliers' faces (src/runtime/turf/supplierList.js), for wherever their initials would be: public/suppliers/<id>.webp, drawn by the scene
// maker itself. Each is who their name, age and country make them there (people/newcomer.js), so they look the same in a scene. Draw them again when
// one of the six or the maker's faces change:   node tools/scene-maker-cast/suppliers.mjs [id …]
import fs from "node:fs"; import http from "node:http"; import path from "node:path"; import { createRequire } from "node:module"; import { fileURLToPath } from "node:url";
import { resolveStockCountryCode } from "../../src/runtime/polityIdentity.js";
import { SUPPLIERS } from "../../src/runtime/turf/supplierList.js";
import { newcomer } from "../../src/SceneMaker/js/people/newcomer.js";

const { chromium } = createRequire(import.meta.url)("playwright"), root = fileURLToPath(new URL("../../", import.meta.url)), out = `${root}public/suppliers/`, SIZE = 720, SMALL = 256;
const DARKER = new Set(["dark", "deep"]), wanted = SUPPLIERS.filter((one) => process.argv.length < 3 || process.argv.includes(one.id)), TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".json": "application/json" };
const page = `<!doctype html><script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script><body style="margin:0"><canvas id="c" style="width:${SIZE}px;height:${SIZE}px;display:block"></canvas><script type="module">
import { createStage } from "/src/SceneMaker/js/stage/stage.js"; import { loadPeople } from "/src/SceneMaker/js/people/people.js"; import { Vector3 } from "three";
const c = document.getElementById("c"), base = "/public/scene-maker/assets/", stage = await createStage(c, { base, quality: "high" }), cast = await loadPeople({ base }), both = {};
for (const who of ["him", "her"]) stage.setPerson(who, both[who] = cast.create(who));
stage.setPlace("cafe"); // (where the light is best on every skin)
window.draw = async ({ who, shape, look, light }) => {
  const one = both[who], alone = () => { for (const each in both) both[each].root.visible = each === who; };
  one.setShape(shape); await one.setLook(look); alone();
  for (const bone of Object.values(one.bones)) bone.quaternion.identity();
  one.setFace({ smile: 0.12 }); one.root.updateMatrixWorld(true); one.update(0);
  const head = one.bones.head.getWorldPosition(new Vector3()); stage.lookAt([head.x, head.y - 0.02, head.z + 0.03], 0.6, 16, 2);
  for (let n = 0; n < 2; n += 1) { stage.snap(); stage.render(n / 60); await new Promise((done) => setTimeout(done, 60)); alone(); }
  stage.snap(); stage.render(0.03);
  const small = document.createElement("canvas"); small.width = small.height = ${SMALL}; const g = small.getContext("2d"), side = Math.min(c.width, c.height);
  g.imageSmoothingQuality = "high"; g.filter = "brightness(" + light + ")"; g.drawImage(c, (c.width - side) / 2, (c.height - side) / 2, side, side, 0, 0, ${SMALL}, ${SMALL});
  return small.toDataURL("image/webp", 0.86);
};
window.ready = true;</script>`;
const server = http.createServer((ask, answer) => {
  const at = decodeURIComponent(ask.url.split("?")[0]), file = path.join(root, at);
  if (at === "/") { answer.setHeader("content-type", "text/html"); answer.end(page); return; }
  if (!file.startsWith(root) || !fs.existsSync(file)) { answer.statusCode = 404; answer.end(); return; }
  answer.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream"); answer.end(fs.readFileSync(file));
}).listen(0, "127.0.0.1");
await new Promise((done) => server.once("listening", done));
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] }), tab = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
tab.on("pageerror", (error) => console.log(error.message.slice(0, 300)));
await tab.goto(`http://127.0.0.1:${server.address().port}/`); await tab.waitForFunction("window.ready", null, { timeout: 120000 });
fs.mkdirSync(out, { recursive: true });
for (const { id, name, who, age, country } of wanted) {
  const made = newcomer(who, name, { age, from: resolveStockCountryCode(country) || "" });
  const picture = await tab.evaluate((one) => window.draw(one), { who, ...made, light: DARKER.has(made.look.skin) ? 1.3 : 1 }); // (a dark skin is lost in a small round otherwise)
  fs.writeFileSync(`${out}${id}.webp`, Buffer.from(picture.split(",")[1], "base64")); console.log("drawn:", name);
}
await browser.close(); server.close();

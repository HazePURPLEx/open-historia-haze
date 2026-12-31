/*! Open Historia — packs the shaped things small and puts them where the game finds them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// GLTFPACK=<path to gltfpack> node scripts/space-age/things/pack.mjs <folder of what the .py files made> [names, as a pattern]. Writes public/space-age/things/<id>.glb and a line in src/Game/Space/things/shaped.json.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { THINGS } from "../../../src/runtime/space/age/things.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../.."), [, , from, names = "."] = process.argv, out = path.join(root, "public/space-age/things"), list = path.join(root, "src/Game/Space/things/shaped.json"), want = new RegExp(names), all = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, "utf8")) : {}, r = (v) => Math.round(v * 1e4) / 1e4;
fs.mkdirSync(path.join(out, "small"), { recursive: true });
// How a closed hand holds it (arms/hands.js): `grip`, what it closes round, in the thing's own metres; `fist`, how the hand is turned; `lies`, how the thing is. Said in centimetres, z up, by the .py files.
const down = [0.62, 0.12, r(Math.PI / 2)], heldAs = (held, { size: [w, h, d], low, high }, weight) => {
  const [how, at] = held || []; const mid = [(low[0] + high[0]) / 2, 0, (low[2] + high[2]) / 2];
  if (how === "stem") return { grip: [0, r(at / 100), 0], fist: [0.12, 0.1, 0.1], lies: [0, 2.5, 0.06] };
  if (how === "bar") return { grip: [r(at[0] / 100), r(at[2] / 100), r(-at[1] / 100)], fist: down, lies: [0, -0.25, 0] };
  if (how === "hung") return { grip: [r(at[0] / 100), r(at[2] / 100), r(-at[1] / 100)], fist: down, lies: [r(Math.PI / 2), 0, 0] };
  if (how === "page") return { grip: [r(high[0] - Math.min(0.02, w * 0.1)), r((low[1] + high[1]) / 2), r(mid[2] + d * 0.12)], fist: [0.5, 0.5, 0.5], lies: [1.05, -0.12, 0] };
  if (how === "palm" || (!how && weight < 12 && Math.max(w, h, d) < 0.42)) return { grip: [r(mid[0]), r(low[1] - 0.034), r(mid[2])], fist: [0.2, 0.25, 0.12], lies: [0.35, -0.35, 0] };
  return null; // (Too heavy or too large for one hand.)
};
for (const file of fs.readdirSync(from).filter((one) => one.endsWith(".glb")).sort()) {
  const id = file.slice(0, -4); if (!want.test(id)) continue; const thing = THINGS[id]; if (!thing) { console.log("not on the list:", id); continue; }
  const raw = fs.readFileSync(path.join(from, file)), json = JSON.parse(raw.subarray(20, 20 + raw.readUInt32LE(12))), low = [1e9, 1e9, 1e9], high = [-1e9, -1e9, -1e9]; for (const mesh of json.meshes) for (const { attributes } of mesh.primitives) { const { min, max } = json.accessors[attributes.POSITION]; min.forEach((v, k) => { low[k] = Math.min(low[k], v); }); max.forEach((v, k) => { high[k] = Math.max(high[k], v); }); }
  if (!json.nodes.some(({ name }) => name.endsWith("-far"))) { console.log("nothing for further off, run far.mjs and small.py:", id); continue; }
  execFileSync(process.env.GLTFPACK || "gltfpack", ["-i", path.join(from, file), "-o", path.join(out, file), "-cc", "-kn", "-km", "-si", "1", "-vp", "14", "-vt", "12", "-vn", "9"], { stdio: ["ignore", "ignore", "inherit"] });
  // (The light one for shelves, small.py.)
  const light = path.join(from, "small", file); if (fs.existsSync(light)) execFileSync(process.env.GLTFPACK || "gltfpack", ["-i", light, "-o", path.join(out, "small", file), "-cc", "-kn", "-km", "-si", "1", "-vp", "12", "-vt", "11", "-vn", "8"], { stdio: ["ignore", "ignore", "inherit"] }); else console.log("no light version, run small.py:", id);
  const has = (skin) => json.materials.some(({ name }) => name === skin), said = JSON.parse(fs.readFileSync(path.join(from, `${id}.json`), "utf8")), size = high.map((v, k) => v - low[k]), held = heldAs(said.held, { size, low, high }, thing.kind === "trade" ? 1000 : thing.weight); all[id] = { ...(said.glow && has("glow") ? { glow: said.glow } : {}), ...(said.glass && has("glass") ? { glass: said.glass } : {}), held };
}
fs.writeFileSync(list, `{\n${Object.keys(all).sort().map((id) => `  ${JSON.stringify(id)}: ${JSON.stringify(all[id])}`).join(",\n")}\n}\n`); console.log(Object.keys(all).length, "have a shape");

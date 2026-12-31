/*! Open Historia — a colony's glasshouse, turned: the light of all its turns in one file © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node turns.mjs <folder with 0/laid.npz, 45/laid.npz, … 315/laid.npz> <folder for street.bin and turns.bin>
// (Each from: SCENE=house WAY=<degrees> python3 bake.py lay <folder>/<degrees>. The sun stays where it is, so a house that looks elsewhere is lit otherwise. Its points come in the same order however it is turned: so one shape will do, and for each turn four bytes a point and the picture of the sand round it. trial/glasshouse.js mixes the two turns that lie beside the one it has.)
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { whole } from "../../../../src/Game/Space/made/street/unpack.js";

const [, , from, to] = process.argv, here = path.dirname(fileURLToPath(import.meta.url)), TURNS = [0, 45, 90, 135, 180, 225, 270, 315], lights = [], grounds = []; let head = null; fs.mkdirSync(to, { recursive: true });
for (const turn of TURNS) {
  const tmp = path.join(to, `packed-${turn}`); fs.mkdirSync(tmp, { recursive: true }); fs.copyFileSync(path.join(from, `${turn}/laid.npz`), path.join(tmp, "laid.npz")); execFileSync("python3", ["bake.py", "pack", tmp], { cwd: here, env: { ...process.env, SCENE: "house", WAY: "0" }, stdio: "ignore" }); if (!turn) fs.copyFileSync(path.join(tmp, "street.bin"), path.join(to, "street.bin"));
  const file = await whole(new Response(fs.readFileSync(path.join(tmp, "street.bin")))), long = new Uint32Array(file, 0, 1)[0], say = JSON.parse(new TextDecoder().decode(new Uint8Array(file, 4, long))), begins = 4 + long, [, , , , w, h] = say.ground.size; head ||= { turns: TURNS, w, h, many: say.parts.map(({ many }) => many) };
  // (Column after column, each number as its step from the one before: that packs to half.)
  for (const { at, many } of say.parts) { const l = new Uint8Array(file, begins + at + many * 16, many * 4), out = new Uint8Array(many * 4); for (let k = 0; k < 4; k += 1) for (let n = 0, was = 0; n < many; n += 1) { out[k * many + n] = l[n * 4 + k] - was; was = l[n * 4 + k]; } lights.push(Buffer.from(out)); }
  const g = new Uint16Array(file, begins + say.ground.at, w * h * 4), three = new Uint16Array(w * h * 3); for (let n = 0; n < w * h; n += 1) for (let k = 0; k < 3; k += 1) three[k * w * h + n] = g[n * 4 + k]; grounds.push(Buffer.from(three.buffer)); fs.rmSync(tmp, { recursive: true });
}
let say = JSON.stringify(head); say += " ".repeat((4 - (say.length % 4)) % 4); const long = Buffer.alloc(4); long.writeUInt32LE(say.length); fs.writeFileSync(path.join(to, "turns.bin"), gzipSync(Buffer.concat([long, Buffer.from(say), ...grounds, ...lights]), { level: 9 })); console.log((fs.statSync(path.join(to, "turns.bin")).size / 1e6).toFixed(1), "MB");

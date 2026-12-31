/*! Open Historia — finds where gliders could rest on a shape of a made world's kit © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/wildlife/tops.mjs <liss|isles> <shape> [step in metres]: looks straight down on the shape and lists its highest places, each [x, height, z] in the shape's own metres, for `on` in a world's `wildlife` (perches.js).
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from "three";
import { KITS, shapesOf } from "../../../src/Game/Space/made/kit.js";
import home from "../../../src/Game/Space/made/worlds/liss.js";

const [, , kit, name, by = "0.25"] = process.argv, all = { ...shapesOf(home.dyes), ...KITS[kit]() }; if (!all[name]) { console.log(Object.keys(all).join(" ")); process.exit(1); }
const g = all[name][0](1); g.computeBoundingBox(); g.computeBoundingSphere(); const { min, max } = g.boundingBox, mesh = new Mesh(g, new MeshBasicMaterial({ side: DoubleSide })), ray = new Raycaster(), step = Math.max(Number(by), (max.x - min.x) / 90, (max.z - min.z) / 90), tops = [];
console.log(name, "from", min.toArray().map((v) => v.toFixed(2)).join(" "), "to", max.toArray().map((v) => v.toFixed(2)).join(" "));
for (let x = min.x + step / 2; x < max.x; x += step) for (let z = min.z + step / 2; z < max.z; z += step) { ray.set(new Vector3(x, max.y + 5, z), new Vector3(0, -1, 0)); const hit = ray.intersectObject(mesh)[0]; if (hit) tops.push([x, hit.point.y, z, Math.abs(hit.face.normal.y)]); }
const most = tops.sort((a, b) => b[1] - a[1]), out = []; for (const one of most) { if (one[3] < 0.3 || out.some((o) => Math.hypot(o[0] - one[0], o[2] - one[2]) < step * 3)) continue; out.push(one); if (out.length >= 14) break; } console.log(out.map((one) => `[${one.slice(0, 3).map((v) => v.toFixed(2)).join(", ")}]`).join(" "));

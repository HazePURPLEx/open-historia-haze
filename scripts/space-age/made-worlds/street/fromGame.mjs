/*! Open Historia — made worlds: hands shapes of the game's own kits to the light bake © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node fromGame.mjs <out.json>      Boats and their landing, as made/kitBoats.js makes them, so that they lie in the baked street with its light. street.py `game` calls this by itself.
import fs from "node:fs";
import { boatShapes, domeAt } from "../../../../src/Game/Space/made/kitBoats.js";

const out = {}, all = (a) => Array.from({ length: a.count * a.itemSize }, (_, n) => +a.getComponent(Math.floor(n / a.itemSize), n % a.itemSize).toFixed(5));
for (const name of ["skiff", "skiffFin0", "skiffFin1", "skiffHelm", "landing", "quaystair"]) { const g = boatShapes()[name][0](1), { position, normal, dye, stuff } = g.attributes; out[name] = { p: all(position), n: all(normal), dye: all(dye), kind: Array.from({ length: stuff.count }, (_, n) => stuff.getX(n)), t: g.index ? [...g.index.array] : Array.from({ length: position.count }, (_, n) => n) }; }
const U = 30, V = 24; out.dome = { U, V, p: Array.from({ length: V + 1 }, (_, j) => Array.from({ length: U + 1 }, (_, i) => domeAt(i / U, 0.012 + (j / V) * 0.80))).flat(2) };
fs.writeFileSync(process.argv[2], JSON.stringify(out)); for (const [name, { p, kind }] of Object.entries(out)) { const low = [9, 9, 9], high = [-9, -9, -9]; p.forEach((v, n) => { low[n % 3] = Math.min(low[n % 3], v); high[n % 3] = Math.max(high[n % 3], v); }); console.log(name, p.length / 3, "points", low.map((v) => v.toFixed(2)).join(" "), "to", high.map((v) => v.toFixed(2)).join(" "), kind ? [...new Set(kind)].join(",") : ""); }

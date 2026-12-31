/*! Open Historia — made worlds: is there a railing wherever what one walks on ends over water or a drop? © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/edges.mjs [all]: goes round every edge of what is paved (squares, streets, footways, bridges) and says where neither a railing nor a wall stands within reach of it. Gaps that are meant (`city.gaps`) are left out.
import { KITS } from "../../../src/Game/Space/made/kit.js";
import { CITY } from "../../../src/Game/Space/made/city.js";
import { createLand } from "../../../src/Game/Space/made/land.js";
import { ROW } from "../../../src/Game/Space/made/spread.js";
import { createStops } from "../../../src/Game/Space/made/stops.js";
import say from "../../../src/Game/Space/made/worlds/liss-city.js";
const kit = KITS[say.kit](), land = createLand(say), { city } = land, stops = createStops(land, (name) => kit[name]?.[3] || 0), rails = [], STEP = 0.5;
const box = [-280, -1380, 280, 200]; for (let i = Math.floor(box[0] / CITY) - 1; i <= box[2] / CITY; i += 1) for (let j = Math.floor(box[1] / CITY) - 1; j <= box[3] / CITY; j += 1) { const rows = Object.entries(city.rowsIn(i, j)); stops.add(`${i},${j}`, rows); for (const [name, list] of rows) if (name === city.say.rail) for (let n = 0; n < list.length; n += ROW) rails.push([list[n], list[n + 2], list[n + 3], list[n + 4] * 2]); }
// (A place on the edge: paved here, nothing half a metre further. A railing that runs along it stands no more than 1.3 away; a wall is what keeps him from getting there at all.)
const open = []; let edge = 0; for (let x = box[0]; x < box[2]; x += STEP) for (let z = box[1]; z < box[3]; z += STEP) {
  const b = city.besides(x, z); if (b > 0 || b < -STEP) continue; edge += 1; const e = 0.05, gx = city.besides(x + e, z) - city.besides(x - e, z), gz = city.besides(x, z + e) - city.besides(x, z - e), l = Math.hypot(gx, gz) || 1, X = x - (gx / l) * 0.9, Z = z - (gz / l) * 0.9, at = stops.clear(X, Z, 0.3, 0); if (at.tight || Math.hypot(at.x - X, at.z - Z) > 0.5) continue;
  if (rails.some(([rx, rz, turn, half]) => { const dx = x - rx, dz = z - rz; if (Math.abs(dx) + Math.abs(dz) > 9) return false; const along = dx * Math.cos(turn) + dz * Math.sin(turn), off = -dx * Math.sin(turn) + dz * Math.cos(turn); return Math.abs(along) < half + 0.6 && Math.abs(off) < 1.3; })) continue;
  if ((city.say.gaps || []).some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) continue; open.push([x, z]);
}
const groups = []; for (const p of open) { const near = groups.filter((g) => g.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.6)); if (!near.length) groups.push([p]); else { near[0].push(p); for (const g of near.slice(1)) { near[0].push(...g); groups.splice(groups.indexOf(g), 1); } } }
console.log(`${edge} places on an edge, ${rails.length} railings; ${open.length} places in ${groups.length} stretches have none`);
for (const g of groups.sort((a, b) => b.length - a.length).slice(0, process.argv[2] ? 999 : 40)) { const xs = g.map((p) => p[0]), zs = g.map((p) => p[1]); console.log(`  x ${Math.min(...xs)} to ${Math.max(...xs)}, z ${Math.min(...zs)} to ${Math.max(...zs)}: ${g.length}`); }
process.exitCode = open.length ? 1 : 0;

/*! Open Historia — walks by the lit way from where one arrives to each place on an island of the Liss, without a browser © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/liss-planet/ways.mjs [islands, by comma]      after every change to an island: it says to which places no way leads, and where he gets stuck on one
import { createTrails } from "../../../src/Game/Space/made/doings/way.js";
import { createWalker } from "../../../src/Game/Space/walk/walker.js";
import { PLACES, standIn } from "./solid.mjs";

let bad = 0; for (const id of (process.argv[2] || PLACES.join(",")).split(",")) {
  const it = await standIn(id), { stops, landIs, city, land: ground, sea } = it, [x0, x1, z0, z1] = city.part; for (let x = x0; x < x1; x += 60) for (let z = z0; z < z1; z += 60) it.near(x, z);
  const ways = createTrails({ land: landIs.height, over: (x, z, y) => { const built = landIs.tread(x, z, y), drawn = stops.floor(x, z, Math.min(y, 1e6)); return drawn > built && drawn > landIs.height(x, z) + 0.02 ? drawn : built; }, least: sea - 0.49, clear: stops.clear, bars: stops.bars, box: city.box }), said = [];
  for (const { name, at: [x, z], y, reach = 2.4 } of city.doings) {
    const way = ways.find([city.start.x, city.start.z], [x, z, y]); if (!way) { bad += 1; said.push(`${name}: no way`); continue; } let hold = null; const walker = createWalker({ x: way[0][0], z: way[0][1], solid: { clear: stops.clear, floor: stops.floor, pockets: true }, ground: stops.carries(ground), sea, air: (a, b) => (hold ? hold(a, b) : { x: a, z: b }) }), { me } = walker; me.y = way[0][2]; hold = stops.stays(me, ground);
    let k = 1, still = 0, last = 1e9; for (let t = 0; t < 400 && k < way.length; t += 1 / 30) { const p = way[k], off = Math.hypot(p[0] - me.x, p[1] - me.z); if (off < 0.35 || (k === way.length - 1 && off < reach * 0.8)) { k += 1; last = 1e9; still = 0; continue; } me.turn = Math.atan2(p[0] - me.x, me.z - p[1]); walker.step(1 / 30, { ahead: true, fast: off > 1.2, jump: still > 20 }); still = off > last - 0.005 ? still + 1 : 0; last = Math.min(last, off); if (still > 120) break; }
    if (k < way.length) { bad += 1; said.push(`${name}: stuck at ${me.x.toFixed(1)}, ${me.z.toFixed(1)}, ${me.y.toFixed(1)} high, before ${way[k].map((v) => v.toFixed(1)).join(", ")}, by ${stops.seen(me.x, me.z, me.y).filter(({ far }) => far < 0.45).map(({ one }) => one.name).join(", ")}`); }
  }
  console.log(`${id}: ${city.doings.length} places${said.length ? `; ${said.join("; ")}` : ", all reached"}`);
}
process.exitCode = bad ? 1 : 0;

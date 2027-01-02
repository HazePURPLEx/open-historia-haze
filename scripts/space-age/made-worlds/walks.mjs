/*! Open Historia — walks along the trodden ways of a made world as a player would, and tells where he can't © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// node scripts/space-age/made-worlds/walks.mjs <world's file name> …      From where he arrives to the end of each `trail` and of each way of its `WALKS`, holding "ahead" and looking to the next point. Also: how many of a hundred ways into fire or off the start end where they shouldn't.
import { KITS, shapesOf } from "../../../src/Game/Space/made/kit.js";
import { createLand } from "../../../src/Game/Space/made/land.js";
import { foundIn, wildIn } from "../../../src/Game/Space/made/spread.js";
import { createStops } from "../../../src/Game/Space/made/stops.js";
import { createWalker } from "../../../src/Game/Space/walk/walker.js";
for (const name of process.argv.slice(2)) {
  const { default: say, WALKS = [] } = await import(`../../../src/Game/Space/made/worlds/${name}.js`), land = createLand(say), shapes = { ...shapesOf(say.dyes), ...(say.kit ? KITS[say.kit](say.dyes) : {}) }, stops = createStops(land, (key) => shapes[key]?.[3] || 0), sea = say.sea?.at ?? -1e9; stops.add("finds", Object.entries(foundIn(land)));
  const been = new Set(), near = (x, z) => { for (const [net, size] of [["mid", 64], ["tall", 128]]) for (let i = Math.floor((x - 12) / size); i <= Math.floor((x + 12) / size); i += 1) for (let j = Math.floor((z - 12) / size); j <= Math.floor((z + 12) / size); j += 1) { const key = `${net},${i},${j}`; if (been.has(key)) continue; been.add(key); stops.add(key, Object.entries(wildIn(land, say.grows.map((one, n) => ({ ...one, id: n })).filter((one) => one.net === net), i, j, size))); } };
  const ground = (x, z, y) => Math.max(land.height(x, z), land.tread(x, z, y)), ways = [...say.land.filter((one) => one.shape === "trail"), ...WALKS.map((along) => ({ along }))]; let from = [say.start.x, say.start.z];
  for (const [n, { along }] of ways.entries()) {
    const start = WALKS.length ? [say.start.x, say.start.z] : n && !along.some(([x, z]) => Math.hypot(x - from[0], z - from[1]) < 40) ? along[0] : from, w = createWalker({ x: start[0], z: start[1], solid: stops, ground, sea }), { me } = w; let stuck = null, long = 0;
    for (const [x, z] of along) { near(me.x, me.z); let t = 0; const most = 14 + Math.hypot(me.x - x, me.z - z) / 1.4; while (near(me.x, me.z), Math.hypot(me.x - x, me.z - z) > 0.7 && t < most) { me.turn = Math.atan2(x - me.x, -(z - me.z)); w.step(1 / 30, { ahead: true }); t += 1 / 30; } long += t; if (t >= most) { stuck = [x, z, me.x, me.z, me.y].map((v) => Math.round(v * 10) / 10); break; } }
    from = [me.x, me.z]; console.log(name, `way ${n + 1}:`, stuck ? `STUCK before ${stuck.slice(0, 2)} at ${stuck.slice(2)}` : `walked in ${Math.round(long)} s, ends ${me.y.toFixed(0)} m up`);
  }
}

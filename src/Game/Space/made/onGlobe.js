/*! Open Historia — made worlds: lakes of lava where the map of the world has them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// From space a world of fire has bright pools, hundreds of kilometres long (zoom/madeMaps.js paints them). The described land lies somewhere on that ball (`at`), so what glows on the map is a lake here, and its shore runs where the map has it; what is finer than the map can say
// is added. For a row of `land`: { shape: "pools", key, style, at: [lng, lat], radius: metres }. Pure.
import { madeGround, MOLTEN } from "../../../runtime/space/age/madeGround.js";
import { clamp, cloudy, mix, soft, step } from "./noise.js";

const DEG = Math.PI / 180, SHORE = 0.4, EVERY = 640, FAR = 24000;
/** How much of the map glows at a place, 0 to 1. */
export const glowOf = ({ key, style }) => { const { at } = madeGround({ key, kind: "lava" }), melt = MOLTEN[style]; return (lng, lat) => { const la = lat * DEG, lo = lng * DEG, r = Math.cos(la), x = r * Math.cos(lo), y = Math.sin(la), z = r * Math.sin(lo); return melt(at(x, y, z), x); }; };
/** The shore of a lake nearest to a place, as [lng, lat]. */
export const shoreNear = (it, [lng, lat]) => {
  const glow = glowOf(it), wide = Math.max(0.2, Math.cos(lat * DEG)); let found = null;
  for (let d = 0.4; d < 60 && !found; d += 0.4) for (let k = 0; k < 48 && !found; k += 1) { const a = (k / 48) * Math.PI * 2, to = [lng + (Math.sin(a) * d) / wide, clamp(lat + Math.cos(a) * d, -78, 78)]; if (glow(...to) > SHORE + 0.15) found = to; }
  if (!found) return [lng, lat]; let a = [lng, lat], b = found; for (let n = 0; n < 26; n += 1) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (glow(...m) > SHORE) b = m; else a = m; } return b;
};

const known = new WeakMap();
// How far out in the lake a place is, in metres (under 0: on land), as the map has it: the same sums every 640 metres, and evenly between them.
const mapOf = (it) => {
  if (known.has(it)) return known.get(it); const glow = glowOf(it), [lng, lat] = it.at, per = DEG * it.radius, wide = per * Math.max(0.2, Math.cos(lat * DEG)), sum = (x, z) => glow(lng + x / wide, lat - z / per), kept = new Map();
  const knot = (i, j) => { const id = i * 65536 + j; let v = kept.get(id); if (v === undefined) { const x = i * EVERY, z = j * EVERY, g = sum(x, z), a = (sum(x + 3000, z) - sum(x - 3000, z)) / 6000, b = (sum(x, z + 3000) - sum(x, z - 3000)) / 6000; v = clamp((g - SHORE) / Math.max(1e-6, Math.hypot(a, b)), -FAR, FAR); if (kept.size > 9000) kept.clear(); kept.set(id, v); } return v; };
  const at = (x, z) => { const X = x / EVERY, Z = z / EVERY, i = Math.floor(X), j = Math.floor(Z), s = X - i, t = Z - j; return mix(mix(knot(i, j), knot(i + 1, j), s), mix(knot(i, j + 1), knot(i + 1, j + 1), s), t); }; known.set(it, at); return at;
};
/** How far out in a lake a place is, in metres, with the bays, capes and islands no map from space can show. */
export const outAt = (x, z, it, seed) => { const d = mapOf(it)(x, z); return Math.abs(d) > 7000 ? d : d + (cloudy(x / 2600, z / 2600, seed, 3) - 0.5) * 6400 + (cloudy(x / 480, z / 480, seed + 5, 3) - 0.5) * 1100 + (cloudy(x / 90, z / 90, seed + 9, 3) - 0.5) * 120; };
/** For land.js: the land goes down to the lake in low cliffs and in places as a beach, and the bed of the lake lies under it. */
export const pools = (x, z, h, it, seed, { sea }) => {
  const out = outAt(x, z, it, seed); if (out < -900) return h; const steep = step(0.40, 0.60, soft(x / 260, z / 260, seed + 14)), lip = mix(0.9, 5.5 + 9 * soft(x / 190, z / 190, seed + 15), steep);
  if (out < 0) { const near = step(-900, -30, out), low = sea + lip + Math.min(h - sea, 60) * mix(0.10, 1, step(0, 620, -out)); return mix(h, Math.min(Math.max(h, sea + lip), low), near); }
  const edge = mix(46, 9, steep); return mix(sea + lip, sea - it.deep, step(0, edge, out));
};

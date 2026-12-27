/*! Open Historia — the borders between the regions of a world, cut as he looks at it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Mars and the Moon have theirs with them (runtime/space/age/lands.js). Any other world's are cut from the heights it is drawn with, so that they run along
// the ridges and shores he sees, and always the same way. For the eye alone: nothing of it is kept, and nothing asks where a border runs. A little at a time.
import { carving } from "../../../runtime/space/age/carve.js";
import { landsOn } from "../../../runtime/space/age/lands.js";
import { heightAt } from "../world/worldMaps.js";

const W = 320, H = 160, POLE = 72;
/** Gives a Map: the id of each region to its border, [[lng, lat], …]. `heights` is that map of worldMaps.js. */
export function* cutLands(place, heights) {
  const all = landsOn(place), out = new Map(); if (all.length < 2) return out;
  const metres = new Float32Array(W * H), wide = heights.w / W, tall = heights.h / H;
  for (let y = 0; y < H; y += 1) { for (let x = 0; x < W; x += 1) { let sum = 0, n = 0; for (let v = Math.floor(y * tall); v < (y + 1) * tall; v += 1) for (let u = Math.floor(x * wide); u < (x + 1) * wide; u += 1) { const at = (v * heights.w + u) * 4; sum += heightAt(heights.data[at], heights.data[at + 1]); n += 1; } metres[y * W + x] = sum / n; } if (y % 16 === 15) yield; }
  // (One at a pole sets out late, or it would have all the round of the world there to itself.)
  const { arcs, rings } = yield* carving({ w: W, h: H, metres, seeds: all.map(({ lng, lat }) => ({ lng, lat, lead: Math.abs(lat) > POLE ? -8 : 0 })), soft: 2, near: 0.35 });
  const points = (n) => { const line = arcs[n < 0 ? -1 - n : n], own = Array.from({ length: line.length / 2 }, (_, k) => [line[k * 2], line[k * 2 + 1]]); return (n < 0 ? own.reverse() : own).slice(0, -1); };
  all.forEach(({ id }, n) => { const edges = rings[n].map((ring) => ring.flatMap(points)); if (edges.length) out.set(id, edges.reduce((best, one) => (one.length > best.length ? one : best))); });
  return out;
}

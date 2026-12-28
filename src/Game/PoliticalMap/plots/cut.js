/*! Open Historia — part of a plot: what is left of it, and as much of it as he wants © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Outlines as the plots have them: rings, flat arrays of the map's kilometres, holes among them. Pure.
import clipping from "polygon-clipping";
import { areaOf, boxOf, inside } from "../geometry.js";

const pairs = (ring) => { const out = []; for (let at = 0; at < ring.length; at += 2) out.push([ring[at], ring[at + 1]]); return out; };
const whole = (rings) => (rings.length > 1 ? clipping.xor(...rings.map((ring) => [pairs(ring)])) : [[pairs(rings[0])]]);
const flat = (shapes) => shapes.flatMap((shape) => shape.map((ring) => ring.flat()));
const sizeOf = (shapes) => shapes.reduce((sum, [outer, ...holes]) => sum + Math.abs(areaOf(outer.flat())) - holes.reduce((all, hole) => all + Math.abs(areaOf(hole.flat())), 0), 0);

// A plot with only part of its land. What stands there is what has its middle in that part; where that isn't known, its share.
const partOf = (plot, shapes, all) => {
  const share = sizeOf(shapes) / all, rings = flat(shapes), part = { ...plot, rings, box: boxOf(rings), m2: Math.round(plot.m2 * share) };
  if (!plot.stands?.length) return { ...part, floor: Math.round(plot.floor * share), buildings: Math.round(plot.buildings * share) };
  const stands = plot.stands.filter(({ x, y }) => inside(rings, x, y)), sum = (key) => stands.reduce((all, one) => all + one[key], 0);
  return { ...part, stands, floor: Math.round(sum("floor")), buildings: sum("count"), built: Math.min(1, sum("m2") / part.m2) };
};
// What is left of a plot beside those he has (`taken`: [{ rings, box }]), or null where that is next to nothing.
const LEAST_M2 = 400;
export const leftOf = (plot, taken) => {
  const near = taken.filter(({ box }) => box[0] < plot.box[2] && box[2] > plot.box[0] && box[1] < plot.box[3] && box[3] > plot.box[1]);
  if (!near.length) return plot;
  const all = whole(plot.rings), left = clipping.difference(all, ...near.map(({ rings }) => whole(rings)));
  if (!left.length) return null;
  const out = partOf(plot, left, sizeOf(all));
  return out.m2 < LEAST_M2 ? null : out;
};
// As much of a plot as he wants, in square metres: the square of it round where he pressed (`at`: [x, y] in the map's kilometres).
export const pieceOf = (plot, at, m2) => {
  if (!(m2 < plot.m2)) return plot;
  const all = whole(plot.rings), size = sizeOf(all), wanted = (size * m2) / plot.m2, cut = (half) => clipping.intersection(all, [[[at[0] - half, at[1] - half], [at[0] + half, at[1] - half], [at[0] + half, at[1] + half], [at[0] - half, at[1] + half], [at[0] - half, at[1] - half]]]);
  let low = 0, high = Math.max(plot.box[2] - plot.box[0], plot.box[3] - plot.box[1]);
  for (let turn = 0; turn < 24; turn += 1) { const half = (low + high) / 2; if (sizeOf(cut(half)) < wanted) low = half; else high = half; }
  return partOf(plot, cut(high), size);
};

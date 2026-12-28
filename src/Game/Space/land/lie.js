/*! Open Historia — what a ship over a city must keep clear of © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How high whatever stands there is, on squares of 4 metres, from the very shapes that are drawn (walk/city.js). Pure.
import { DOME, DOME_HIGH, plotMiddle } from "../walk/plan.js";

const CELL = 4, keyOf = (i, j) => (i + 8192) * 16384 + j + 8192;
/** A district at a time: `parts` as buildCity gives them. Gives { roof(x, z) }: how high over the paving anything stands there, 0 for nothing. */
export const roofsOf = function* (parts, domes = []) {
  const tops = new Map();
  for (const { shape } of parts) {
    const p = shape.attributes.position.array, index = shape.index.array;
    for (let n = 0; n < index.length; n += 3) {
      const a = index[n] * 3, b = index[n + 1] * 3, c = index[n + 2] * 3, top = Math.max(p[a + 1], p[b + 1], p[c + 1]); if (top < 0.3) continue;
      const i1 = Math.floor(Math.max(p[a], p[b], p[c]) / CELL), j0 = Math.floor(Math.min(p[a + 2], p[b + 2], p[c + 2]) / CELL), j1 = Math.floor(Math.max(p[a + 2], p[b + 2], p[c + 2]) / CELL);
      for (let i = Math.floor(Math.min(p[a], p[b], p[c]) / CELL); i <= i1; i += 1) for (let j = j0; j <= j1; j += 1) { const key = keyOf(i, j); if (!(tops.get(key) >= top)) tops.set(key, top); }
    }
    yield;
  }
  return { roof(x, z) { let top = tops.get(keyOf(Math.floor(x / CELL), Math.floor(z / CELL))) || 0; for (const one of domes) { const off = Math.hypot(x - one.x, z - one.z) / DOME; if (off < 1.04) top = Math.max(top, 2 + DOME_HIGH * Math.sqrt(Math.max(0, 1 - off * off))); } return top; } };
};
/** The middle of each of the city's ports, where ships come down. */
export const padsOf = (city) => city.plots.filter((one) => one.what === "port").map((one) => plotMiddle(one.at));

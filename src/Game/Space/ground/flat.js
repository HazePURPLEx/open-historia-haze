/*! Open Historia — the ground of a colony from straight above © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The same land, sea and woods as the 3D one, worked out in plain sums and laid on a picture in a few flat tones, for a machine without 3D and for
// anybody who would rather build on a plan. GroundFlat.jsx puts the plots on it. Pure: gives the points, and draws nothing itself.
import { coldOf, heightOn, MIDDLE, mix, seaOf, SIZE, step, treeNow } from "./land.js";
import { coldAt, iceAt, iceLeft } from "./near.js";
import { soilOf } from "./soils.js";

// What the picture shows, in the land's own measure.
export const FLAT = Object.freeze({ x: -9.6, y: -7.3, w: 19.2, h: 14.6 });
const rgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)), blend = (a, b, t) => a.map((v, n) => mix(v, b[n], t));
const in3 = (v, n) => Math.round(v * n) / n;

// (A few rows at a time, for a browser without workers: it is over a second of work.)
export function* flatRows({ net, bars, place, w = 768, h = 584, ice = null, near = "", seed = 0, home = "" }) {
  if (near === "ice") ice = (x, y) => iceAt(near, x, -y, seed);
  const out = new Uint8ClampedArray(w * h * 4), soil = Object.fromEntries(Object.entries(soilOf(place, home)).filter(([, v]) => typeof v === "string").map(([key, hex]) => [key, rgb(hex)])), sea = seaOf(bars), cold = coldAt(place, bars), dx = FLAT.w / w, dy = FLAT.h / h, OFF = Math.max(1, Math.round(w / 130)), last = [], left = ice ? iceLeft(cold) : 0;
  for (let j = -OFF; j < h; j += 1) {
    const row = new Float32Array(w + OFF); for (let i = 0; i < row.length; i += 1) row[i] = heightOn(net, FLAT.x + (i + 0.5) * dx, FLAT.y + (j + 0.5) * dy);
    const above = last.length < OFF ? row : last.shift(); if (j >= 0) for (let i = 0; i < w; i += 1) {
      const high = row[i], x = FLAT.x + (i + 0.5) * dx, y = FLAT.y + (j + 0.5) * dy, uneven = Math.sin(x * 1.7 + Math.sin(y * 1.3) * 1.4) * Math.sin(y * 1.9 + Math.sin(x * 1.1) * 1.6) * 0.5; let c;
      if (high < sea) { const frozen = cold + uneven * 9 < -8; c = frozen ? soil.rime : blend(soil.shoal, soil.deep, in3(step(0.02, 0.9, sea - high), 4)); }
      else {
        c = blend(soil.sand, soil.rust, in3(0.45 - uneven * 0.55 + step(0.3, 2.4, high) * 0.3, 5)); const near = step(1.5, -0.1, high - sea), green = step(0.05, 0.5, bars.life * 1.3 + uneven * 0.35 - (1 - near) * 0.5) * step(-6, 4, coldOf(bars) - Math.max(0, high - 0.6) * 7);
        c = blend(c, blend(soil.olive, soil.leaf, in3(green, 3)), in3(green, 3)); if (sea > -4 && high - sea < 0.055) c = soil.beach;
        if (step(-9, -19, cold - Math.max(0, high - 0.6) * 7 + uneven * 12) * step(0.1, 0.28, bars.air) * step(0.06, 0.22, bars.water) > 0.5 || (left > 0 && ice(x, y) * left > 0.5)) c = soil.rime;
        // (Lit from the north-west, in a few tones. Over some way, or each cell of the net would show.)
        const slope = (high - row[i + OFF]) / (dx * OFF) + (high - above[i]) / (dy * OFF); c = c.map((v) => v * (slope > 0.42 ? 0.78 : slope > 0.16 ? 0.9 : slope < -0.42 ? 1.16 : slope < -0.16 ? 1.07 : 1));
      }
      const at = (j * w + i) * 4; out[at] = c[0]; out[at + 1] = c[1]; out[at + 2] = c[2]; out[at + 3] = 255;
    }
    last.push(row); if (j % 8 === 7) yield;
  }
  return { w, h, data: out };
}
/** Uint8 rgba, `w` by `h`. `net`: landNet's; `ice(x, y)`: where ice lies by itself, 0 to 1 (near.js). In steps, as a map is: no tone runs into the next. */
export const flatPicture = (net, bars, place, w, h, ice = null, home = "") => { const work = flatRows({ net, bars, place, w, h, ice, home }); for (;;) { const now = work.next(); if (now.done) return now.value; } };
// The trees there are now, as dots: [{ x, y, r }] in the land's measure, at most `most`.
export const flatTrees = (spots, bars, taken, most = 2600) => { if (bars.life < 0.02) return []; const sea = seaOf(bars), out = []; for (const spot of spots) { if (spot.luck * 0.94 > 1 || Math.abs(spot.x) > 9.6 || Math.abs(spot.y) > 7.3) continue; const grown = treeNow(spot, bars.life, sea); if (!grown || taken(spot.x - MIDDLE.x, spot.y - MIDDLE.y)) continue; out.push({ x: spot.x, y: spot.y, r: spot.r * grown * 1.15, dark: spot.kind <= 0.35 }); if (out.length >= most) break; } return out; };
export { MIDDLE, SIZE };

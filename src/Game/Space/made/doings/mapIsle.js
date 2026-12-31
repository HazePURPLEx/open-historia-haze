/*! Open Historia — made worlds: the map of a place that is no city: its land, its water, and what stands there © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// As map.js paints a city from its own words, this paints an island from its land. Lit from the north west, as maps are. The same canvas comes out, so everything in map.js that lays something over it works on both.
import { createLand } from "../land.js";
import { hash } from "../noise.js";
import { LOOK, paintCity } from "./map.js";

const STEPS = [[-9, [10, 54, 72]], [-3, [16, 92, 108]], [-1.2, [38, 142, 150]], [-0.45, [104, 196, 190]], [0, [196, 226, 206]], [0.12, [226, 211, 172]], [1.5, [214, 198, 154]], [2.6, [128, 146, 88]], [14, [92, 118, 70]], [40, [134, 138, 108]], [120, [206, 202, 184]]], FLOOR = [226, 220, 204];
const shade = (h) => { let n = 1; while (n < STEPS.length - 1 && h > STEPS[n][0]) n += 1; const [a, p] = STEPS[n - 1], [b, q] = STEPS[n], k = Math.max(0, Math.min(1, (h - a) / (b - a))); return p.map((v, i) => v + (q[i] - v) * k); };
/** The map of a place (what doings/CityWalk.jsx takes): a city's own, or this one where its description has no city. `houses`: as for a city. */
export const paintPlace = (city, dots = 2) => {
  const { say, box, houses = [], look = LOOK } = city; if (say.city) return paintCity({ city: { ...say.city, pools: city.pools }, houses, box, dots, look });
  const land = createLand(say), [x0, x1, z0, z1] = box, every = Math.max(1, Math.max(x1 - x0, z1 - z0) / 420), w = Math.ceil((x1 - x0) / every), d = Math.ceil((z1 - z0) / every), high = new Float32Array((w + 1) * (d + 1)), sea = land.sea, small = document.createElement("canvas"), c0 = small.getContext("2d"), out = c0.createImageData(w, d);
  for (let j = 0; j <= d; j += 1) for (let i = 0; i <= w; i += 1) high[j * (w + 1) + i] = land.height(x0 + (i + 0.5) * every, z0 + (j + 0.5) * every) - sea;
  for (let j = 0; j < d; j += 1) for (let i = 0; i < w; i += 1) { const at = j * (w + 1) + i, h = high[at], floor = land.tread(x0 + (i + 0.5) * every, z0 + (j + 0.5) * every) - sea, paved = floor > h, lean = h > 0 ? Math.max(-0.5, Math.min(0.5, ((high[at + 1] - h) + (high[at + w + 1] - h)) / every * 0.6)) : 0, k = 1 + lean * 0.7 + (hash(i, j, 5) - 0.5) * 0.03, c = paved ? (floor < 0 ? [98, 178, 176] : FLOOR) : shade(h), o = (j * w + i) * 4; for (let n = 0; n < 3; n += 1) out.data[o + n] = c[n] * k; out.data[o + 3] = 255; }
  small.width = w; small.height = d; c0.putImageData(out, 0, 0); const canvas = document.createElement("canvas"), c = canvas.getContext("2d"); canvas.width = Math.round((x1 - x0) * dots); canvas.height = Math.round((z1 - z0) * dots); c.imageSmoothingQuality = "high"; c.drawImage(small, 0, 0, canvas.width, canvas.height); c.setTransform(dots, 0, 0, dots, -x0 * dots, -z0 * dots);
  for (const [x, z, a, b, turn = 0] of houses) { c.beginPath(); if (b === undefined) c.arc(x, z, a, 0, Math.PI * 2); else { const s = Math.sin(turn), k = Math.cos(turn); for (const [p, q] of [[-a, -b], [a, -b], [a, b], [-a, b]]) c.lineTo(x + p * k - q * s, z + p * s + q * k); c.closePath(); } c.fillStyle = look.stone || "#6f6a58"; c.fill(); c.lineWidth = 0.5; c.strokeStyle = "rgba(30,34,30,.55)"; c.stroke(); }
  // (Past its edge the open sea goes on in the same colour.)
  return { canvas, box, dots, look: Number.isFinite(sea) && sea > -1e3 ? { ...look, water: `rgb(${STEPS[0][1]})` } : look };
};

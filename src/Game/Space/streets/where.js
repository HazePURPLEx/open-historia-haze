/*! Open Historia — which cities of the real Earth have streets to walk in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map knows every town there is. Only those named here are built, from their middle outwards; everywhere else the land is open. A city is added by its middle and by how far its streets go.
import { MANY } from "./pieces.js";

/** `km`: how far from its middle a city is there. */
export const CITIES = Object.freeze([Object.freeze({ name: "London", lng: -0.1195, lat: 51.5045, km: 6 })]);
const AROUND = 40075, RAD = Math.PI / 180, spots = CITIES.map(({ lng, lat, km }) => ({ a: (lng / 360 + 0.5) * MANY, b: (0.5 - Math.atanh(Math.sin(lat * RAD)) / (2 * Math.PI)) * MANY, most: (km * MANY) / (AROUND * Math.cos(lat * RAD)) }));
/** Whether the piece of the map at column `i`, row `j` (pieces.js) is one of a city that is there. */
export const hasStreets = (i, j) => { const at = ((i % MANY) + MANY) % MANY; return spots.some(({ a, b, most }) => Math.hypot(at + 0.5 - a, j + 0.5 - b) <= most); };

// --- Every other city: how brightly a place is lit at night, seen from space (public/earth/lights.webp), says how much of a city there is. Its points lie some nine kilometres apart.
const LEAST = 0.4;
/** `lights`: { w, h, data }, one number a point (zoom/earthMaps.js), or nothing. Gives { much(x, y, z): how bright it is at a place on the globe, 0 to 1; has(i, j): whether that piece of the map lies in a city }. */
export const citiesBy = (lights) => {
  if (!lights) return { much: () => 0, has: () => false }; const { w, h, data } = lights, known = new Map();
  const at = (u, v) => { const x = u * w - 0.5, y = Math.min(h - 1.001, Math.max(0, v * h - 0.5)), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, a = ((i % w) + w) % w, b = (a + 1) % w; return ((data[j * w + a] * (1 - s) + data[j * w + b] * s) * (1 - t) + (data[(j + 1) * w + a] * (1 - s) + data[(j + 1) * w + b] * s) * t) / 255; };
  return {
    much: (x, y, z) => at(Math.atan2(x, z) / (2 * Math.PI) + 0.5, 0.5 - Math.asin(Math.max(-1, Math.min(1, y))) / Math.PI),
    has: (i, j) => { const a = ((i % MANY) + MANY) % MANY, key = j * MANY + a; let is = known.get(key); if (is === undefined) { is = j >= 0 && j < MANY && at((a + 0.5) / MANY, 0.5 - Math.atan(Math.sinh(Math.PI * (1 - (2 * (j + 0.5)) / MANY))) / Math.PI) > LEAST; if (known.size > 20000) known.clear(); known.set(key, is); } return is; },
  };
};

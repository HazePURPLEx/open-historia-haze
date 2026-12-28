/*! Open Historia — what stands in the way of somebody walking through a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Worked out from the very shapes that are drawn, so that what he sees is what stops him: whatever of them lies between his shins and his head, and the edge
// of all water. It is kept as small squares on the ground, and only those that have something on them. Pure, metres, x east and z south (plan.js).
import { ACROSS, DOME, plotMiddle } from "./plan.js";
import { KIND } from "./shapes.js";

export const LOW = 0.3, HIGH = 1.85, WIDE = 0.32;
const CELL = 0.125, SIDE = 64, TILE = CELL * SIDE;

/** Squares of the ground that are taken. */
export const createSolid = () => {
  const tiles = new Map(), tileOf = (i, j) => (Math.floor(i / SIDE) + 4096) * 8192 + Math.floor(j / SIDE) + 4096, within = (n) => ((n % SIDE) + SIDE) % SIDE;
  const mark = (i, j) => { const key = tileOf(i, j); let tile = tiles.get(key); if (!tile) tiles.set(key, (tile = new Uint8Array(SIDE * SIDE))); tile[within(j) * SIDE + within(i)] = 1; }, taken = (i, j) => tiles.get(tileOf(i, j))?.[within(j) * SIDE + within(i)] === 1;
  const line = (ax, az, bx, bz) => { const steps = Math.max(1, Math.ceil((Math.hypot(bx - ax, bz - az) / CELL) * 1.6)); for (let n = 0; n <= steps; n += 1) { const t = n / steps; mark(Math.floor((ax + (bx - ax) * t) / CELL), Math.floor((az + (bz - az) * t) / CELL)); } };
  const made = {
    line, taken: (x, z) => taken(Math.floor(x / CELL), Math.floor(z / CELL)), get size() { return tiles.size * TILE * TILE; },
    /** A round thing: a trunk, a leg, somebody standing there. */
    post(x, z, r) { const many = Math.max(6, Math.ceil((r * 6.3) / CELL)); for (let n = 0; n < many; n += 1) { const a = (n / many) * Math.PI * 2, b = ((n + 1) / many) * Math.PI * 2; line(x + Math.cos(a) * r, z + Math.sin(a) * r, x + Math.cos(b) * r, z + Math.sin(b) * r); } return made; },
    /** One net of points, as shapes.js builds them. `low`, `high`: how high up somebody would touch it. */
    add({ position, stuff, index }, low = LOW, high = HIGH) {
      const p = [0, 0, 0], cut = new Float64Array(24);
      for (let n = 0; n < index.length; n += 3) {
        for (let k = 0; k < 3; k += 1) p[k] = index[n + k] * 3; const [a, b, c] = p, ya = position[a + 1], yb = position[b + 1], yc = position[c + 1], water = stuff[index[n] * 4] === KIND.water;
        if (!water && (Math.max(ya, yb, yc) < low || Math.min(ya, yb, yc) > high)) continue;
        // The part of the triangle between low and high, seen from above: its outline is enough, for nobody gets inside it.
        let many = 0; const put = (x, z) => { cut[many * 2] = x; cut[many * 2 + 1] = z; many += 1; };
        if (water) { for (const q of p) put(position[q], position[q + 2]); } else for (let k = 0; k < 3; k += 1) { const q = p[k], o = p[(k + 1) % 3], y0 = position[q + 1], y1 = position[o + 1]; if (y0 >= low && y0 <= high) put(position[q], position[q + 2]); const ts = []; for (const edge of [low, high]) if ((y0 < edge) !== (y1 < edge) && y0 !== y1) { const t = (edge - y0) / (y1 - y0); if (t > 0 && t < 1) ts.push(t); } ts.sort((s, t) => s - t); for (const t of ts) put(position[q] + (position[o] - position[q]) * t, position[q + 2] + (position[o + 2] - position[q + 2]) * t); }
        for (let k = 0; k < many; k += 1) { const m = (k + 1) % many; line(cut[k * 2], cut[k * 2 + 1], cut[m * 2], cut[m * 2 + 1]); }
      }
      return made;
    },
    /** Where he ends up if he would stand at x, z: pushed out of whatever he touches. */
    clear(x, z, r = WIDE) {
      for (let again = 0; again < 6; again += 1) {
        let far = r, dx = 0, dz = 0; const i0 = Math.floor((x - r) / CELL), i1 = Math.floor((x + r) / CELL), j0 = Math.floor((z - r) / CELL), j1 = Math.floor((z + r) / CELL);
        for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) { if (!taken(i, j)) continue; const nx = Math.min(Math.max(x, i * CELL), (i + 1) * CELL), nz = Math.min(Math.max(z, j * CELL), (j + 1) * CELL), d = Math.hypot(x - nx, z - nz); if (d < far && d > 1e-9) { far = d; dx = (x - nx) / d; dz = (z - nz) / d; } }
        if (far >= r - 1e-6) return { x, z }; x += dx * (r - far + 1e-4); z += dz * (r - far + 1e-4);
      }
      return { x, z };
    },
  };
  return made;
};

// How far from its middle line a passage between two domes can be walked, and how far along it to each side (city.js draws it so).
export const PASSAGE = Object.freeze({ half: 2.4, long: 6.4 });
/** Where there is air while the domes stand: under them and in the passages between them. `keep(x, z)` gives the nearest place that is; null once the air outside can be breathed. */
export const airIn = (city) => {
  if (!city.domes.length) return null; const reach = DOME - 0.5 - WIDE;
  return (x, z) => {
    let best = null, near = Infinity; const offer = (px, pz) => { const d = Math.hypot(px - x, pz - z); if (d < near) { near = d; best = { x: px, z: pz }; } };
    for (const one of city.domes) { const dx = x - one.x, dz = z - one.z, d = Math.hypot(dx, dz); if (d <= reach) return { x, z }; offer(one.x + (dx / d) * reach, one.z + (dz / d) * reach); }
    for (const one of city.ways) { if (Math.hypot(x - one.x, z - one.z) > ACROSS * 2) continue; const c = Math.cos(one.turn), s = Math.sin(one.turn), dx = x - one.x, dz = z - one.z, along = dx * c + dz * s, across = dz * c - dx * s, l = Math.min(PASSAGE.long, Math.max(-PASSAGE.long, along)), w = Math.min(PASSAGE.half, Math.max(-PASSAGE.half, across)); if (l === along && w === across) return { x, z }; offer(one.x + c * l - s * w, one.z + s * l + c * w); }
    return best;
  };
};
/** How far a place lies from the city's nearest plot, in metres (under 0: on it). */
export const besideCity = (city) => { const mids = city.plots.map((one) => plotMiddle(one.at)); return (x, z) => { let best = 1e9; for (const m of mids) { const dx = Math.abs(x - m.x), dz = Math.abs(z - m.z), d = Math.max(dz - ACROSS * 0.866, dx * 0.866 + dz * 0.5 - ACROSS * 0.866); if (d < best) best = d; } return best; }; };

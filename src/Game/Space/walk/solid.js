/*! Open Historia — what stands in the way of somebody walking through a city © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Worked out from the very shapes that are drawn, so that what he sees is what stops him: whatever of them lies between his shins and his head, and the edge
// of all water. It is kept as small squares on the ground, and only those that have something on them. Pure, metres, x east and z south (plan.js).
import { ACROSS, DOME, plotMiddle } from "./plan.js";
import { KIND } from "./shapes.js";

export const LOW = 0.3, HIGH = 1.85, WIDE = 0.32;
const CELL = 0.125, SIDE = 64, TILE = CELL * SIDE;
// For whoever is off the ground (walker.js jumps): squares of a quarter metre, and in each what there is at every quarter metre up to 8, one bit for each; the
// last bit is all that is higher. The lowest is left for water, for nothing that low is in anybody's way.
const WIDER = 0.25, MANY = 32, SAMPLE = 0.2, THIN = 0.2, FEET = 0.12, level = (y) => Math.min(31, Math.max(0, Math.floor(y / WIDER + 1e-6))), between = (a, b) => { const lo = Math.max(1, level(a)), hi = level(b); return hi < lo ? 0 : ((hi === 31 ? -1 : (1 << (hi + 1)) - 1) & ~((1 << lo) - 1)); };

/** Squares of the ground that are taken. `later`: what is added is not gone through at once (a town is half a million triangles) but a little at a time, by `work`, or when somebody asks what stands there. */
export const createSolid = (later = false) => {
  let lastKey = -1, lastTile = null;
  const rises = new Map(), rise = (i, j, bits) => { const key = ((i >> 5) + 4096) * 8192 + (j >> 5) + 4096; let tile = key === lastKey ? lastTile : rises.get(key); if (!tile) rises.set(key, (tile = new Int32Array(MANY * MANY))); lastKey = key; lastTile = tile; tile[(j & 31) * MANY + (i & 31)] |= bits; }, risen = (i, j) => rises.get(((i >> 5) + 4096) * 8192 + (j >> 5) + 4096)?.[(j & 31) * MANY + (i & 31)] || 0;
  // One triangle, as closely as its squares: [x, y, z] of a corner and the two ways from it.
  const apart = (p, a, b) => (p[a] - p[b]) ** 2 + (p[a + 1] - p[b + 1]) ** 2 + (p[a + 2] - p[b + 2]) ** 2;
  const fill = (p, one, two, three, water) => {
    // (From the corner between its two short sides: a long thin one is then done in a moment.)
    const ab = apart(p, one, two), bc = apart(p, two, three), ca = apart(p, three, one), [a, b, c] = bc >= ab && bc >= ca ? [one, two, three] : ca >= ab ? [two, three, one] : [three, one, two];
    const ax = p[a], ay = p[a + 1], az = p[a + 2], ux = p[b] - ax, uy = p[b + 1] - ay, uz = p[b + 2] - az, vx = p[c] - ax, vy = p[c + 1] - ay, vz = p[c + 2] - az, many = Math.max(1, Math.ceil(Math.hypot(ux, uy, uz) / SAMPLE)), more = Math.max(1, Math.ceil(Math.hypot(vx, vy, vz) / SAMPLE));
    for (let n = 0; n <= many; n += 1) { const s = n / many, last = Math.ceil((1 - s) * more); for (let m = 0; m <= last; m += 1) { const t = Math.min(1 - s, m / more), y = ay + uy * s + vy * t; if (water) rise(Math.floor((ax + ux * s + vx * t) / WIDER), Math.floor((az + uz * s + vz * t) / WIDER), 1); else if (y >= WIDER) rise(Math.floor((ax + ux * s + vx * t) / WIDER), Math.floor((az + uz * s + vz * t) / WIDER), 1 << level(y - 1e-3)); } }
  };
  const tiles = new Map(), tileOf = (i, j) => ((i >> 6) + 4096) * 8192 + (j >> 6) + 4096, within = (n) => n & (SIDE - 1);
  let markKey = -1, markTile = null; const mark = (i, j) => { const key = tileOf(i, j); if (key !== markKey) { markTile = tiles.get(key); if (!markTile) tiles.set(key, (markTile = new Uint8Array(SIDE * SIDE))); markKey = key; } markTile[within(j) * SIDE + within(i)] = 1; }, taken = (i, j) => tiles.get(tileOf(i, j))?.[within(j) * SIDE + within(i)] === 1;
  // The low steps one goes up without noticing, such as the slab a tower stands on: how high each square of the ground lies, where it isn't the ground itself. (Centimetres. What lies as flat as this and lower than a shin is stood on, not walked against.)
  const slabs = new Map(), slab = (p, a, b, c) => {
    const y = Math.max(p[a + 1], p[b + 1], p[c + 1]), ux = p[b] - p[a], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vz = p[c + 2] - p[a + 2], d = ux * vz - vx * uz; if (y - Math.min(p[a + 1], p[b + 1], p[c + 1]) > 0.02 || Math.abs(d) < 1e-6) return; const j1 = Math.floor(Math.max(p[a + 2], p[b + 2], p[c + 2]) / CELL), i1 = Math.floor(Math.max(p[a], p[b], p[c]) / CELL);
    for (let i = Math.floor(Math.min(p[a], p[b], p[c]) / CELL); i <= i1; i += 1) for (let j = Math.floor(Math.min(p[a + 2], p[b + 2], p[c + 2]) / CELL); j <= j1; j += 1) { const x = (i + 0.5) * CELL - p[a], z = (j + 0.5) * CELL - p[a + 2], q = (x * vz - vx * z) / d, r = (ux * z - x * uz) / d; if (q < 0 || r < 0 || q + r > 1) continue; const key = tileOf(i, j), at = within(j) * SIDE + within(i); let tile = slabs.get(key); if (!tile) slabs.set(key, (tile = new Uint8Array(SIDE * SIDE))); tile[at] = Math.max(tile[at], Math.round(y * 100)); }
  };
  const line = (ax, az, bx, bz) => { const steps = Math.max(1, Math.ceil((Math.hypot(bx - ax, bz - az) / CELL) * 1.6)); for (let n = 0; n <= steps; n += 1) { const t = n / steps; mark(Math.floor((ax + (bx - ax) * t) / CELL), Math.floor((az + (bz - az) * t) / CELL)); } };
  const net = ({ shape: { position, stuff, kinds = null, index }, low, high }, from, to) => {
    const p = [0, 0, 0], cut = new Float64Array(24), end = Math.min(to, index.length);
    for (let n = from; n < end; n += 3) {
      for (let k = 0; k < 3; k += 1) p[k] = index[n + k] * 3; const [a, b, c] = p, ya = position[a + 1], yb = position[b + 1], yc = position[c + 1], water = (kinds ? kinds[index[n]] : stuff[index[n] * 4]) === KIND.water;
      // (What begins above 8 metres stands on something that is marked already.)
      if (water || (Math.max(ya, yb, yc) >= WIDER && Math.min(ya, yb, yc) < WIDER * MANY)) fill(position, a, b, c, water);
      if (!water && Math.min(ya, yb, yc) > 0.03 && Math.max(ya, yb, yc) < LOW) slab(position, a, b, c);
      if (!water && (Math.max(ya, yb, yc) < low || Math.min(ya, yb, yc) > high)) continue;
      // The part of the triangle between low and high, seen from above: its outline is enough, for nobody gets inside it.
      let many = 0; const put = (x, z) => { cut[many * 2] = x; cut[many * 2 + 1] = z; many += 1; };
      if (water) { for (const q of p) put(position[q], position[q + 2]); } else for (let k = 0; k < 3; k += 1) { const q = p[k], o = p[(k + 1) % 3], y0 = position[q + 1], y1 = position[o + 1]; if (y0 >= low && y0 <= high) put(position[q], position[q + 2]); const ts = []; for (const edge of [low, high]) if ((y0 < edge) !== (y1 < edge) && y0 !== y1) { const t = (edge - y0) / (y1 - y0); if (t > 0 && t < 1) ts.push(t); } ts.sort((s, t) => s - t); for (const t of ts) put(position[q] + (position[o] - position[q]) * t, position[q + 2] + (position[o + 2] - position[q + 2]) * t); }
      for (let k = 0; k < many; k += 1) { const m = (k + 1) % many; line(cut[k * 2], cut[k * 2 + 1], cut[m * 2], cut[m * 2 + 1]); }
    }
  };
  const todo = []; let at = 0; const rest = () => { while (todo.length) { net(todo[0], at, Infinity); todo.shift(); at = 0; } };
  const made = {
    line, taken: (x, z) => { rest(); return taken(Math.floor(x / CELL), Math.floor(z / CELL)); }, get size() { rest(); return tiles.size * TILE * TILE; },
    /** Goes through what was added, some thousand triangles at a time. */
    *work(many = 1200) { while (todo.length) { const [{ shape: { index } }] = todo; net(todo[0], at, at + many * 3); at += many * 3; if (at >= index.length) { todo.shift(); at = 0; } yield; } },
    /** A round thing: a trunk, a leg, somebody standing there. */
    post(x, z, r, top = 1e9) { for (let i = Math.floor((x - r) / WIDER); i <= Math.floor((x + r) / WIDER); i += 1) for (let j = Math.floor((z - r) / WIDER); j <= Math.floor((z + r) / WIDER); j += 1) rise(i, j, between(WIDER, top)); const many = Math.max(6, Math.ceil((r * 6.3) / CELL)); for (let n = 0; n < many; n += 1) { const a = (n / many) * Math.PI * 2, b = ((n + 1) / many) * Math.PI * 2; line(x + Math.cos(a) * r, z + Math.sin(a) * r, x + Math.cos(b) * r, z + Math.sin(b) * r); } return made; },
    /** A closed line and all that lies within it, so that nobody is ever set down inside a house. (Every second square is enough to be noticed.) */
    full(outline) {
      outline.forEach(([ax, az], n) => line(ax, az, ...outline[(n + 1) % outline.length]));
      const zs = outline.map((p) => p[1]), step = CELL * 2;
      for (let z = Math.min(...zs) + step; z < Math.max(...zs); z += step) { const cuts = outline.flatMap(([ax, az], n) => { const [bx, bz] = outline[(n + 1) % outline.length]; return az > z !== bz > z ? [ax + ((bx - ax) * (z - az)) / (bz - az)] : []; }).sort((a, b) => a - b); for (let n = 1; n < cuts.length; n += 2) for (let x = cuts[n - 1] + step; x < cuts[n]; x += step) mark(Math.floor(x / CELL), Math.floor(z / CELL)); }
      return made;
    },
    /** One net of points, as shapes.js builds them. `kinds`: the kind of each point alone, in place of `stuff`; `low`, `high`: how high up somebody would touch it. */
    add(shape, low = LOW, high = HIGH) { if (later) todo.push({ shape, low, high }); else net({ shape, low, high }, 0, Infinity); return made; },
    /** How much higher than the ground somebody stands at x, z: on a slab, a low step. */
    step: (x, z) => { rest(); const i = Math.floor(x / CELL), j = Math.floor(z / CELL); return (slabs.get(tileOf(i, j))?.[within(j) * SIDE + within(i)] || 0) / 100; },
    /** What he would stand on at x, z, off the ground: the highest thing no higher than a step above y. -Infinity where there is nothing. */
    floor(x, z, y) { rest(); let best = -Infinity; const under = between(WIDER, y + LOW - WIDER); if (under) for (const dx of [-FEET, FEET]) for (const dz of [-FEET, FEET]) { const bits = risen(Math.floor((x + dx) / WIDER), Math.floor((z + dz) / WIDER)) & under; if (bits) best = Math.max(best, (32 - Math.clz32(bits)) * WIDER); } return best; },
    /** Whether something is over his head at x, z, with his feet at y. */
    over: (x, z, y) => (rest(), risen(Math.floor(x / WIDER), Math.floor(z / WIDER)) & between(y + HIGH - 0.3, y + HIGH)) !== 0,
    /** Whether he stands in water there. */
    wet: (x, z) => (rest(), risen(Math.floor(x / WIDER), Math.floor(z / WIDER)) & 1) === 1,
    /** Where he ends up if he would stand at x, z: pushed out of whatever he touches. `loose`: he is off the ground, his feet at y, and only what is at the height of his body stops him. */
    clear(x, z, r = WIDE, y = 0, loose = false) {
      rest();
      if (loose) {
        const body = between(y + LOW, y + HIGH - 0.05);
        for (let again = 0; again < 6; again += 1) {
          let far = THIN, dx = 0, dz = 0; const i1 = Math.floor((x + THIN) / WIDER), j1 = Math.floor((z + THIN) / WIDER);
          for (let j = Math.floor((z - THIN) / WIDER); j <= j1; j += 1) for (let i = Math.floor((x - THIN) / WIDER); i <= i1; i += 1) { if (!(risen(i, j) & body)) continue; const nx = Math.min(Math.max(x, i * WIDER), (i + 1) * WIDER), nz = Math.min(Math.max(z, j * WIDER), (j + 1) * WIDER), d = Math.hypot(x - nx, z - nz); if (d < far && d > 1e-9) { far = d; dx = (x - nx) / d; dz = (z - nz) / d; } }
          if (far >= THIN - 1e-6) return { x, z }; x += dx * (THIN - far + 1e-4); z += dz * (THIN - far + 1e-4);
        }
        return { x, z };
      }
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

/*! Open Historia — the streets, houses and waters of the real Earth, a piece of the map at a time © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The map is OpenStreetMap's, in the square pieces OpenFreeMap serves it in (the ones the Atlas map uses). One piece at ZOOM is about a kilometre and a half wide in London and two and a half at the
// equator. This finds the piece a place lies in, reads one, and says for a spot how near it is to a road, to grass and to water. Metres are counted from a piece's north-west corner, x east, z south.
// Runs beside the picture (open/worker.js) and in tests. Pure but for the fetching.
import { VectorTile } from "@mapbox/vector-tile";
import Pbf from "pbf";

const PI = Math.PI, clamp = (v, low, high) => (v < low ? low : v > high ? high : v);
export const ZOOM = 14, MANY = 2 ** ZOOM;
/** Where on the net of pieces a place on the globe lies ([x, y, z], one long): [across, down], whole numbers at the corners. */
export const onNet = (x, y, z) => [(Math.atan2(x, z) / (2 * PI) + 0.5) * MANY, (0.5 - Math.atanh(clamp(y, -0.99627, 0.99627)) / (2 * PI)) * MANY];
/** The other way round, into `out`. */
export const offNet = (a, b, out = [0, 0, 0]) => { const lng = (a / MANY - 0.5) * 2 * PI, y = Math.tanh((0.5 - b / MANY) * 2 * PI), c = Math.sqrt(1 - y * y); out[0] = Math.sin(lng) * c; out[1] = y; out[2] = Math.cos(lng) * c; return out; };
/** How wide a piece is, in metres, on a globe of `radius`. (Its north edge is a hair shorter than its south one: a centimetre in a hundred metres at the most.) */
export const wideOf = (j, radius) => { const y = Math.tanh((0.5 - (j + 0.5) / MANY) * 2 * PI); return (2 * PI * radius * Math.sqrt(1 - y * y)) / MANY; };

// What runs along a line: how wide it is from kerb to kerb, in metres; and one half of a road whose two directions lie apart.
export const ROADS = Object.freeze({ motorway: { wide: 14, one: 11 }, trunk: { wide: 14, one: 9 }, primary: { wide: 13, one: 9 }, secondary: { wide: 11.5, one: 8 }, tertiary: { wide: 10, one: 7 }, minor: { wide: 7.5, one: 6 }, service: { wide: 4.5, one: 4 }, path: { wide: 2.6, one: 2.6 }, rail: { wide: 4.2, one: 4.2 } });
export const KINDS = Object.freeze(Object.keys(ROADS));
// Water smaller than this many square metres is a fountain or a pond: it lies in a basin and doesn't shape the ground.
const BASIN = 700, POND = 10000;
const DRIVEN = new Set(["motorway", "trunk", "primary", "secondary", "tertiary", "minor"]), SAME = { track: "path", raceway: "service", busway: "service", motorway_construction: null };
const HARD = new Set(["pitch", "playground", "railway", "residential", "commercial", "retail", "industrial", "school", "hospital"]);

/** Reads one piece: { houses: [{ high, low, colour, rings }], roads: [{ kind, one, bridge, line }], greens: [{ wood, rings }], waters: [{ rings }], basins: [{ rings }] (fountains and small ponds) }, every ring and line [x, z, x, z, …] in metres. */
export const readPiece = (bytes, wide) => {
  const out = { houses: [], roads: [], greens: [], waters: [], basins: [], sands: [] }; if (!bytes?.length) return out;
  const { layers } = new VectorTile(new Pbf(bytes)), each = (name, take) => { const layer = layers[name]; if (!layer) return; const k = wide / layer.extent; for (let n = 0; n < layer.length; n += 1) { const one = layer.feature(n); take(one, k, layer.extent); } };
  const flat = (points, k, closed) => { const many = points.length - (closed && points.length > 1 && points[0].x === points[points.length - 1].x && points[0].y === points[points.length - 1].y ? 1 : 0), line = new Float32Array(many * 2); for (let n = 0; n < many; n += 1) { line[n * 2] = points[n].x * k; line[n * 2 + 1] = points[n].y * k; } return line; };
  // (Rings come one after the other: the first goes round, those the other way round are holes in it.)
  const areas = (one, k) => { const found = []; let way = 0; for (const points of one.loadGeometry()) { const ring = flat(points, k, true); if (ring.length < 6) continue; const size = areaOf(ring); if (!size) continue; way ||= Math.sign(size); if (Math.sign(size) === way) found.push([ring]); else found[found.length - 1]?.push(ring); } return found; };
  each("building", (one, k, extent) => {
    const p = one.properties; if (one.type !== 3 || p.hide_3d) return; const high = Number(p.render_height) || 5, low = Number(p.render_min_height) || 0; if (high <= low) return;
    // (A house on the edge is in both pieces: it belongs to the one its middle lies in.)
    for (const rings of areas(one, k)) { const [x, z] = middleOf(rings[0]), whole = extent * k; if (x >= 0 && z >= 0 && x < whole && z < whole) out.houses.push({ high, low, /* (Where nobody wrote down how high it is, the map says 5: houses.js risen.) */ unsaid: high === 5 && low === 0, colour: typeof p.colour === "string" ? p.colour : null, rings }); }
  });
  each("transportation", (one, k) => {
    const p = one.properties, name = p.class in SAME ? SAME[p.class] : p.class; if (one.type !== 2 || !ROADS[name] || p.brunnel === "tunnel" || p.subclass === "subway" || p.subclass === "corridor" || p.subclass === "platform" || (name === "path" && p.indoor)) return;
    for (const points of one.loadGeometry()) { const line = flat(points, k, false); if (line.length >= 4) out.roads.push({ kind: name, one: Boolean(p.oneway) && DRIVEN.has(name), bridge: p.brunnel === "bridge", steps: p.subclass === "steps", line }); }
  });
  each("water", (one, k) => { if (one.type === 3 && one.properties.brunnel !== "tunnel" && one.properties.class !== "swimming_pool") for (const rings of areas(one, k)) (Math.abs(areaOf(rings[0])) < (one.properties.class === "river" || one.properties.class === "ocean" ? BASIN : POND) ? out.basins : out.waters).push({ rings, sea: one.properties.class === "ocean" }); });
  each("landcover", (one, k) => { const what = one.properties.class; if (one.type !== 3) return; if (what === "grass" || what === "wood" || what === "farmland" || what === "wetland") for (const rings of areas(one, k)) out.greens.push({ wood: what === "wood", field: what === "farmland", rings }); else if (what === "sand") for (const rings of areas(one, k)) out.sands.push({ rings }); });
  each("landuse", (one, k) => { const what = one.properties.class; if (one.type === 3 && !HARD.has(what) && what === "cemetery") for (const rings of areas(one, k)) out.greens.push({ wood: false, field: false, rings }); });
  return out;
};
export const isDriven = (kind) => DRIVEN.has(kind);
export const areaOf = (ring) => { let all = 0; for (let n = 0, m = ring.length - 2; n < ring.length; m = n, n += 2) all += ring[m] * ring[n + 1] - ring[n] * ring[m + 1]; return all / 2; };
export const middleOf = (ring) => { let x = 0, z = 0; for (let n = 0; n < ring.length; n += 2) { x += ring[n]; z += ring[n + 1]; } return [x / (ring.length / 2), z / (ring.length / 2)]; };

// --- Pictures of a piece, `n` points a side
/** Which points lie in the areas: 1 for each that does, into `to`. A row at a time, from every edge that crosses it. */
export const filled = (list, n, wide, to = new Uint8Array(n * n), value = 1) => {
  const k = n / wide, cuts = [];
  for (const rings of list) {
    let top = Infinity, end = -Infinity; for (let i = 1; i < rings[0].length; i += 2) { if (rings[0][i] < top) top = rings[0][i]; if (rings[0][i] > end) end = rings[0][i]; }
    for (let j = Math.max(0, Math.ceil(top * k - 0.5)); j <= Math.min(n - 1, Math.floor(end * k - 0.5)); j += 1) {
      const z = (j + 0.5) / k; cuts.length = 0; for (const ring of rings) for (let a = 0, b = ring.length - 2; a < ring.length; b = a, a += 2) { const z0 = ring[b + 1], z1 = ring[a + 1]; if (z0 > z !== z1 > z) cuts.push(ring[b] + ((ring[a] - ring[b]) * (z - z0)) / (z1 - z0)); }
      cuts.sort((p, q) => p - q); for (let c = 0; c + 1 < cuts.length; c += 2) { const from = Math.max(0, Math.ceil(cuts[c] * k - 0.5)), till = Math.min(n - 1, Math.floor(cuts[c + 1] * k - 0.5)); if (till >= from) to.fill(value, j * n + from, j * n + till + 1); }
    }
  } return to;
};
/** How far each point is from the edge of the areas, in metres, `band` at the most: below 0 inside. `list`: [rings, …]. */
export const edges = (list, n, wide, band) => {
  const inside = filled(list, n, wide), far = new Float32Array(n * n).fill(band), k = n / wide;
  for (const rings of list) for (const ring of rings) for (let a = 0, b = ring.length - 2; a < ring.length; b = a, a += 2) {
    const x0 = ring[b], z0 = ring[b + 1], dx = ring[a] - x0, dz = ring[a + 1] - z0, ll = dx * dx + dz * dz; if (ll < 1e-6) continue;
    const i0 = Math.max(0, Math.floor((Math.min(x0, x0 + dx) - band) * k)), i1 = Math.min(n - 1, Math.ceil((Math.max(x0, x0 + dx) + band) * k)), j0 = Math.max(0, Math.floor((Math.min(z0, z0 + dz) - band) * k)), j1 = Math.min(n - 1, Math.ceil((Math.max(z0, z0 + dz) + band) * k));
    for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) { const px = (i + 0.5) / k - x0, pz = (j + 0.5) / k - z0, t = clamp((px * dx + pz * dz) / ll, 0, 1), d = Math.hypot(px - dx * t, pz - dz * t), o = j * n + i; if (d < far[o]) far[o] = d; }
  }
  for (let o = 0; o < far.length; o += 1) if (inside[o]) far[o] = -far[o]; return far;
};
/** Where the roads run. For each point the line of the road that is nearest to it, as exact numbers, so that kerbs and paint are sharp however near one looks: { data: [how far to the side of its line, which way it goes (0 to PI), how far along it, its kind] times n * n, edge: how far the kerb is, below 0 on the road }.
    Kind: its place in KINDS, and 16 more where all go one way; -1 where no road is within `reach`. */
export const roadsIn = (roads, n, wide, reach = 9) => {
  const data = new Float32Array(n * n * 4), edge = new Float32Array(n * n).fill(reach), k = n / wide; for (let o = 3; o < data.length; o += 4) data[o] = -1;
  for (const { kind, one, line, bridge } of roads) {
    const at = KINDS.indexOf(kind), half = (one ? ROADS[kind].one : ROADS[kind].wide) / 2, all = half + reach, code = at + (one ? 16 : 0), minor = kind === "path" || kind === "service" || kind === "rail"; let gone = 0;
    for (let a = 2; a < line.length; a += 2) {
      const x0 = line[a - 2], z0 = line[a - 1]; let dx = line[a] - x0, dz = line[a + 1] - z0; const long = Math.hypot(dx, dz); if (long < 1e-3) continue; dx /= long; dz /= long;
      const i0 = Math.max(0, Math.floor((Math.min(x0, line[a]) - all) * k)), i1 = Math.min(n - 1, Math.ceil((Math.max(x0, line[a]) + all) * k)), j0 = Math.max(0, Math.floor((Math.min(z0, line[a + 1]) - all) * k)), j1 = Math.min(n - 1, Math.ceil((Math.max(z0, line[a + 1]) + all) * k));
      for (let j = j0; j <= j1; j += 1) for (let i = i0; i <= i1; i += 1) {
        const px = (i + 0.5) / k - x0, pz = (j + 0.5) / k - z0, along = px * dx + pz * dz, t = clamp(along, 0, long); let nx = -dz, nz = dx, side = px * nx + pz * nz; const ex = px - dx * t, ez = pz - dz * t, d = Math.hypot(ex, ez), o = j * n + i, off = d - half + (minor && d < half ? half * 0.02 : 0);
        // (A path never lies over a street, whichever comes first.)
        const was = data[o * 4 + 3], over = off < edge[o] || (off < 0 && was >= 0 && KINDS[was & 15] === "path" && kind !== "path"); if (!over || (kind === "path" && was >= 0 && KINDS[was & 15] !== "path" && edge[o] < 0.6) || bridge === null) continue;
        // (Past the end of a line it goes round it.)
        let s = gone + along; if (t !== along && d > 1e-3) { nx = ex / d; nz = ez / d; side = d; s = gone + t; }
        let way = Math.atan2(-nx, nz); if (way < 0) { way += PI; side = -side; s = -s; } if (way >= PI) { way -= PI; side = -side; s = -s; }
        edge[o] = off; data[o * 4] = side; data[o * 4 + 1] = way; data[o * 4 + 2] = ((s % 48) + 48) % 48; data[o * 4 + 3] = code;
      }
      gone += long;
    }
  }
  return { data, edge };
};
/** Where streets meet: [x, z, how wide the widest there is from its middle], for every place three or more arms come together. */
export const crossings = (roads) => {
  const at = new Map(); for (const { kind, one, line } of roads) { if (!DRIVEN.has(kind)) continue; const half = (one ? ROADS[kind].one : ROADS[kind].wide) / 2; for (let n = 0; n < line.length; n += 2) { const key = `${Math.round(line[n] * 2)}/${Math.round(line[n + 1] * 2)}`, arms = n === 0 || n === line.length - 2 ? 1 : 2, was = at.get(key); if (was) { was.arms += arms; was.half = Math.max(was.half, half); } else at.set(key, { x: line[n], z: line[n + 1], arms, half }); } }
  return [...at.values()].filter(({ arms }) => arms > 2).map(({ x, z, half }) => [x, z, half]);
};
/** How far each point is an open place in the midst of a town, 0 to 1: a square there is paved, though no house stands near. `hard`: where houses stand, `n` by `n` points over `wide` metres. */
export const amidst = (hard, n, wide) => { const far = softened(hard, n, Math.round((60 / wide) * n)); for (let o = 0; o < far.length; o += 1) { const t = clamp((far[o] - 0.045) / 0.05, 0, 1); far[o] = t * t * (3 - 2 * t); } return far; };
/** A soft picture out of a hard one: each point the mean of those within `r` of it, twice over. */
export const softened = (from, n, r) => {
  let a = Float32Array.from(from), b = new Float32Array(n * n); const pass = (p, q, step, row) => { for (let j = 0; j < n; j += 1) { let sum = 0; const first = j * row, at = (i) => p[first + clamp(i, 0, n - 1) * step]; for (let i = -r; i <= r; i += 1) sum += at(i); for (let i = 0; i < n; i += 1) { q[first + i * step] = sum / (2 * r + 1); sum += at(i + r + 1) - at(i - r); } } };
  for (let k = 0; k < 2; k += 1) { pass(a, b, 1, n); pass(b, a, n, 1); } return a;
};

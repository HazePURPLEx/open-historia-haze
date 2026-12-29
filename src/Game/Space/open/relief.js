/*! Open Historia — the measured ground of a real world: its heights, its waters and its colours © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A world that has been measured from space (`real` of its row in fly/places.js) has its ground from there. Its heights come over the internet in the square sheets such maps are cut into, a point
// for every 38 metres at the finest, and only those round him; its colours come with the game. This fetches both and says how high it is at a place. Nothing here is made up: height.js does that
// for the worlds nobody has been to, and real.js puts the smallest things on top. It runs beside the picture (worker.js) and in it.
const SIDE = 256, WAYS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]], NONE = -1e9, LEAST = 60, DEEP = 22, PI = Math.PI, clamp = (v, low, high) => (v < low ? low : v > high ? high : v);
/** The finest sheets, and how fine a sheet has to be for points that lie `fine` metres apart. (Not finer for a place further north: a piece of ground would have two kinds of sheet.) */
export const FINEST = 12, sheetFor = (fine) => clamp(Math.ceil(Math.log2(94000 / Math.max(1, fine))), 0, FINEST);
const pointsAt = async (url) => { const got = await fetch(url); if (!got.ok) throw new Error(`${got.status} ${url}`); const image = await createImageBitmap(await got.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" }), g = new OffscreenCanvas(image.width, image.height).getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0); image.close(); return g.getImageData(0, 0, g.canvas.width, g.canvas.height); };

/** The same heights without the errors of measuring: over cities and harbours single points stand hundreds of metres over all round them, or as far below. Such a one gets the height most of those round it have. (On a mountain those lie far apart themselves: nothing is changed there.) */
export const evened = (raw) => {
  const out = Float32Array.from(raw), near = new Float32Array(25), mid = () => { near.sort(); return near[12]; };
  for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { const n = j * SIDE + i, h = raw[n], l = raw[i ? n - 1 : n + 1], r = raw[i < SIDE - 1 ? n + 1 : n - 1], u = raw[j ? n - SIDE : n + SIDE], d = raw[j < SIDE - 1 ? n + SIDE : n - SIDE]; if (Math.abs(h - (l + r + u + d) / 4) < 14) continue; const put = (take) => { let k = 0; for (let b = -2; b <= 2; b += 1) for (let a = -2; a <= 2; a += 1) near[k++] = take(raw[clamp(j + b, 0, SIDE - 1) * SIDE + clamp(i + a, 0, SIDE - 1)]); return mid(); }, usual = put((v) => v), apart = put((v) => Math.abs(v - usual)); if (Math.abs(h - usual) > Math.max(20, 5 * apart)) out[n] = usual; } return out;
};
/** One sheet as it is used: { high, level }: how high the ground is at each point, under its waters as well, and how high the water stands there, far below where there is none.
    `raw`: its heights as measured, to the surface of a lake or of the sea; `wet(i, j)`: how much of the land round there is water by the map of the whole world, 0 to 1; `z`: how fine it is.
    A lake is a place where many points beside each other are exactly as high: no dry land is. From far off that can't be seen, and the map says it. */
export const watered = (raw, wet, z) => {
  const high = Float32Array.from(raw), level = new Float32Array(SIDE * SIDE).fill(NONE), at = (i, j) => raw[clamp(j, 0, SIDE - 1) * SIDE + clamp(i, 0, SIDE - 1)], fine = z >= 10;
  if (fine) {
    const still = new Uint8Array(SIDE * SIDE); for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { const h = raw[j * SIDE + i]; let same = true; for (let b = -1; b <= 1 && same; b += 1) for (let a = -1; a <= 1; a += 1) if (Math.abs(at(i + a, j + b) - h) > 0.01) { same = false; break; } if (same) still[j * SIDE + i] = 1; }
    // (Flat ground here and there is no lake: as many as LEAST of them hang together, or fewer where the sheet ends in the middle of it.)
    const list = new Int32Array(SIDE * SIDE); for (let n = 0; n < still.length; n += 1) { if (still[n] !== 1) continue; let many = 0, edge = false; list[many++] = n; still[n] = 2; for (let k = 0; k < many; k += 1) { const m = list[k], i = m % SIDE, j = (m - i) / SIDE; if (i === 0 || j === 0 || i === SIDE - 1 || j === SIDE - 1) edge = true; for (const [a, b] of WAYS) { const x = i + a, y = j + b, q = y * SIDE + x; if (x >= 0 && y >= 0 && x < SIDE && y < SIDE && still[q] === 1 && Math.abs(raw[q] - raw[m]) <= 0.01) { still[q] = 2; list[many++] = q; } } } if (many < (edge ? LEAST / 5 : LEAST)) for (let k = 0; k < many; k += 1) still[list[k]] = 0; }
    for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) { const n = j * SIDE + i, h = raw[n]; let on = false; for (let b = -1; b <= 1 && !on; b += 1) for (let a = -1; a <= 1; a += 1) { const m = clamp(j + b, 0, SIDE - 1) * SIDE + clamp(i + a, 0, SIDE - 1); if (still[m] && Math.abs(raw[m] - h) <= 0.01) { on = true; break; } } if (on) level[n] = Math.abs(h) < 1.2 || (h < 0 && h > -6 && wet(i, j) > 0.12) ? 0 : h; }
  }
  for (let j = 0; j < SIDE; j += 1) for (let i = 0; i < SIDE; i += 1) {
    const n = j * SIDE + i; if (level[n] > NONE) { high[n] = level[n] - DEEP; continue; } const h = raw[n]; if (fine ? h > 0.4 : h > 5 && z > 9) continue; const much = wet(i, j);
    if (h <= 0.4 && much > (h > -0.6 ? 0.12 : 0.45)) { level[n] = 0; high[n] = Math.min(h, -3 - 20 * much); } else if (!fine && h > 0.4 && much > 0.6) { let low = Infinity; for (let r = 1; r < 14 && low === Infinity; r += 1) for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r, r], [-r, r], [r, -r], [-r, -r]]) if (wet(i + a, j + b) < 0.4) low = Math.min(low, at(i + a, j + b)); level[n] = low === Infinity ? h : low; high[n] = level[n] - 20; }
  }
  return { high, level };
};

/** `real`: { heights: the address of a sheet, with {z}, {x} and {y}; colours: the address of a piece of its colours, with {x} and {y}, 32 round the world and 16 from pole to pole; pieces: which of them there are, a row of 0s and 1s each }; `water`: its map of waters, { w, h, data };
    `kept`: how many sheets at most; `take(url)`: gives the points of a picture. */
export const createRelief = ({ real, water, kept = 140, take = pointsAt }) => {
  const sheets = new Map(), pieces = new Map(), coming = new Map(); let used = 0, version = 0;
  const wetAt = (u, v) => { const x = u * water.w - 0.5, y = clamp(v * water.h - 0.5, 0, water.h - 1.001), i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j, a = ((i % water.w) + water.w) % water.w, b = (a + 1) % water.w, q = (m, n) => water.data[(n * water.w + m) * 4]; return ((q(a, j) * (1 - s) + q(b, j) * s) * (1 - t) + (q(a, j + 1) * (1 - s) + q(b, j + 1) * s) * t) / 255; };
  const keep = (map, key, value, most) => { value.used = used; map.set(key, value); if (map.size > most) { const [last] = [...map].filter(([, one]) => !one.stays).sort((a, b) => a[1].used - b[1].used); if (last) map.delete(last[0]); } version += 1; };
  // (One that can't be had now is asked for again after a while; a coarser one stands in for it.)
  const once = (key, work) => { if (!coming.has(key)) coming.set(key, work().catch(() => { setTimeout(() => coming.delete(key), 15000); return "failed"; }).then((is) => { if (is !== "failed") coming.delete(key); return is !== "failed"; })); return coming.get(key); };
  const sheet = (z, x, y) => { const key = `${z}/${x}/${y}`; if (sheets.has(key)) return null; return once(key, async () => {
    const { data } = await take(real.heights.replace("{z}", z).replace("{x}", x).replace("{y}", y)), raw = new Float32Array(SIDE * SIDE), many = 2 ** z * SIDE; for (let n = 0; n < raw.length; n += 1) raw[n] = data[n * 4] * 256 + data[n * 4 + 1] + data[n * 4 + 2] / 256 - 32768;
    keep(sheets, key, { ...watered(z > 7 ? evened(raw) : raw, (i, j) => wetAt((x * SIDE + i + 0.5) / many, 0.5 - Math.atan(Math.sinh(PI * (1 - (2 * (y * SIDE + j + 0.5)) / many))) / PI), z), stays: z < 4 }, kept); }); };
  const piece = (x, y) => { const key = `${x}-${y}`; if (pieces.has(key) || real.pieces[y]?.[x] !== "1") return null; return once(key, async () => { const { width, height, data } = await take(real.colours.replace("{x}", x).replace("{y}", y)), rgb = new Uint8Array(width * height * 3); for (let n = 0, m = 0; n < data.length; n += 4, m += 3) { rgb[m] = data[n]; rgb[m + 1] = data[n + 1]; rgb[m + 2] = data[n + 2]; } keep(pieces, key, { w: width, h: height, data: rgb }, 9); }); };
  // Where on the net of sheets a place lies, one round the world: across, and down. (It ends short of the poles.)
  const down = (y) => clamp(0.5 - Math.atanh(clamp(y, -0.99627, 0.99627)) / (2 * PI), 0, 0.999999), across = (x, z) => Math.atan2(x, z) / (2 * PI) + 0.5;
  const it = { high: 0, water: NONE, steep: 0 }, find = (z, i, j) => { const many = 2 ** z, x = ((i % many) + many) % many, y = clamp(j, 0, many - 1), one = sheets.get(`${z}/${x}/${y}`); if (one) one.used = used; return one; };
  // (Sixteen points round it, so that the ground shows no squares; and it goes nearly through each of them, or every peak would be round.)
  const w = [0, 0, 0, 0], q = [0, 0, 0, 0], bend = (t, out) => { const s = 1 - t, a = 0.25, b = 0.75; out[0] = (a * s * s * s) / 6 - (b * t * s * s) / 2; out[1] = (a * (3 * t * t * t - 6 * t * t + 4)) / 6 + b * (1 - 2.5 * t * t + 1.5 * t * t * t); out[2] = (a * (3 * s * s * s - 6 * s * s + 4)) / 6 + b * (1 - 2.5 * s * s + 1.5 * s * s * s); out[3] = (a * t * t * t) / 6 - (b * s * t * t) / 2; };
  const ask = (z, u, v) => {
    const size = 2 ** z * SIDE, X = u * size - 0.5, Y = v * size - 0.5, i = Math.floor(X), j = Math.floor(Y); bend(X - i, w); bend(Y - j, q); let high = 0, level = NONE, last = null, li = NaN, lj = NaN, least = Infinity, most = -Infinity, all = 0;
    for (let b = 0; b < 4; b += 1) for (let a = 0; a < 4; a += 1) { const m = i - 1 + a, n = clamp(j - 1 + b, 0, size - 1), si = m >> 8, sj = n >> 8; if (si !== li || sj !== lj) { last = find(z, si, sj); li = si; lj = sj; if (!last) return false; } const k = (n & 255) * SIDE + (m & 255), h = last.high[k], l = last.level[k]; high += h * w[a] * q[b]; if (l > level) level = l; all += h; if (h < least) least = h; if (h > most) most = h; }
    it.steep = (most - least) / ((3 * 40075016 * Math.sqrt(Math.max(0.01, 1 - Math.tanh((0.5 - v) * 2 * PI) ** 2))) / size); it.water = level;
    // (What is measured is worn round between two points. Where steep sides meet, what stands out over all round it goes on up to a point, or to an edge.)
    it.high = high + 0.9 * Math.max(0, high - all / 16) * clamp((it.steep - 0.7) / 0.6, 0, 1); return true;
  };
  const namesFor = (z, x, y, zz, out) => { const size = 2 ** z * SIDE, X = across(x, zz) * size, Y = down(y) * size, many = 2 ** z; for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { const i = Math.floor((X + a) / SIDE), j = clamp(Math.floor((Y + b) / SIDE), 0, many - 1); out.add((((i % many) + many) % many) * 65536 + j); } };
  const pieceAt = (x, y, z) => [Math.min(31, Math.floor(across(x, z) * 32)), Math.min(15, Math.floor((0.5 - Math.asin(clamp(y, -1, 1)) / PI) * 16))];
  return {
    /** Another one each time something has come: whoever has kept a height of this asks anew. */ get version() { return version; },
    /** Whether there is anything to be had: the sheets of the whole world, which stay. */
    begin: async () => { const all = [sheet(0, 0, 0)]; for (let z = 1; z < 3; z += 1) for (let x = 0; x < 2 ** z; x += 1) for (let y = 0; y < 2 ** z; y += 1) all.push(sheet(z, x, y)); return (await Promise.all(all)).every((is) => is !== false); },
    /** All that is wanted for some places ([x, y, z] one after the other), `fine` metres apart: a promise. */
    ready: (places, fine, colours) => { const z = sheetFor(fine), names = new Set(), wants = []; used += 1; for (let n = 0; n < places.length; n += 3) { namesFor(z, places[n], places[n + 1], places[n + 2], names); if (colours) wants.push(piece(...pieceAt(places[n], places[n + 1], places[n + 2]))); } for (const name of names) wants.push(sheet(z, Math.floor(name / 65536), name % 65536)); return Promise.all(wants.filter(Boolean)); },
    /** Whether the finest there is round a place has come; and if not, it is asked for. */
    known: (x, y, z) => { const names = new Set(), size = 2 ** FINEST; used += 1; const i = Math.floor(across(x, z) * size), j = Math.floor(down(y) * size); for (const [a, b] of WAYS) names.add((((i + a) % size) + size) % size * 65536 + clamp(j + b, 0, size - 1)); let all = true; for (const name of names) if (sheet(FINEST, Math.floor(name / 65536), name % 65536)) all = false; if (piece(...pieceAt(x, y, z))) all = false; return all; },
    /** How high it is at a place, one long, for points `fine` metres apart: { high, water, steep }, the same object each time. Where the sheet for it hasn't come, a coarser one says it. */
    at: (x, y, z, fine) => { const u = across(x, z), v = down(y); for (let n = sheetFor(fine); n >= 0; n -= 1) if (ask(n, u, v)) return it; it.high = 0; it.water = NONE; it.steep = 0; return it; },
    /** Its colour there, 0 to 255, into `out`; false where that piece hasn't come or there is only sea. */
    hue: (x, y, z, out) => { const [i, j] = pieceAt(x, y, z), one = pieces.get(`${i}-${j}`); if (!one) return false; one.used = used; const X = clamp((across(x, z) * 32 - i) * one.w - 0.5, 0, one.w - 1.001), Y = clamp(((0.5 - Math.asin(clamp(y, -1, 1)) / PI) * 16 - j) * one.h - 0.5, 0, one.h - 1.001), a = Math.floor(X), b = Math.floor(Y); const s = X - a, t = Y - b, n = (b * one.w + a) * 3, m = n + one.w * 3, d = one.data; for (let k = 0; k < 3; k += 1) out[k] = (d[n + k] * (1 - s) + d[n + 3 + k] * s) * (1 - t) + (d[m + k] * (1 - s) + d[m + 3 + k] * s) * t; return true; },
    wet: wetAt,
  };
};

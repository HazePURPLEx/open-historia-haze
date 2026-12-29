/*! Open Historia — plants that are grown here instead of fetched © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a grown plant is made of: tubes along bent lines, discs and domes, and pictures of its skin worked out point by point. Each comes out as bring.js gives the fetched ones, so that scene.js
// sets them down, lights them and keeps him out of their trunks in the same way. reef.js says what grows. Everything comes from fixed numbers, so it is the same each time.
import { BufferAttribute, BufferGeometry, ClampToEdgeWrapping, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, SRGBColorSpace, Vector3 } from "three";
import { hash } from "../../ground/land.js";

const V = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/** Collects shapes into one: `tube`, `sheet`; `done()` gives the geometry. */
export const grower = () => {
  const pos = [], nor = [], uv = [], net = [], side = V(), other = V(), way = V(), n_ = V();
  // A net of points `rows` by `cols`, `at(r, c)` giving { p, u, v }; its normals come from its neighbours. `round`: its last column is its first.
  const sheet = (rows, cols, at, { round = false, flip = false } = {}) => {
    const base = pos.length / 3, points = []; for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) points.push(at(r, c));
    const get = (r, c) => points[Math.max(0, Math.min(rows - 1, r)) * cols + (round ? (c + cols - 1) % (cols - 1) : Math.max(0, Math.min(cols - 1, c)))].p;
    for (let r = 0; r < rows; r += 1) for (let c = 0; c < cols; c += 1) { const { p, u, v } = points[r * cols + c]; side.subVectors(get(r, c + 1), get(r, c - 1)); other.subVectors(get(r + 1, c), get(r - 1, c)); n_.crossVectors(side, other); if (n_.lengthSq() < 1e-16) n_.set(0, 1, 0); n_.normalize(); if (flip) n_.negate(); pos.push(p.x, p.y, p.z); nor.push(n_.x, n_.y, n_.z); uv.push(u, v); }
    for (let r = 0; r < rows - 1; r += 1) for (let c = 0; c < cols - 1; c += 1) { const a = base + r * cols + c, b = a + 1, d = a + cols, e = d + 1; if (flip) net.push(a, d, b, b, d, e); else net.push(a, b, d, b, e, d); }
  };
  return {
    sheet,
    /** Along `line` (points), as thick as `wide(t)` (0 to 1 along it), closed round at its end. `v`: where on its picture it begins and ends; `turns`: how often its picture goes round it; `rough(t, a)`: how much thicker it is there. */
    tube(line, wide, { sides = 8, v = [0, 1], turns = 1, rough = null, tip = true } = {}) {
      const many = line.length, up = V(0, 1, 0), frames = []; let a = null;
      for (let n = 0; n < many; n += 1) { way.subVectors(line[Math.min(many - 1, n + 1)], line[Math.max(0, n - 1)]).normalize(); if (!a) { a = V().crossVectors(way, Math.abs(way.y) > 0.9 ? V(1, 0, 0) : up).normalize(); } else a = a.clone().addScaledVector(way, -a.dot(way)).normalize(); frames.push([line[n], a, V().crossVectors(way, a), way.clone(), n / (many - 1), wide(n / (many - 1))]); }
      if (tip) { const [p, one, two, on, , r] = frames.at(-1); for (const [out, k] of [[0.5, 0.86], [0.86, 0.5], [1, 0.04]]) frames.push([p.clone().addScaledVector(on, r * out), one, two, on, 1, r * k]); }
      sheet(frames.length, sides + 1, (r, c) => { const [p, one, two, , t, w] = frames[r], g = (c / sides) * Math.PI * 2, k = w * (1 + (rough ? rough(t, g) : 0)); return { p: p.clone().addScaledVector(one, Math.cos(g) * k).addScaledVector(two, Math.sin(g) * k), u: (c / sides) * turns, v: v[0] + (v[1] - v[0]) * t }; }, { round: true });
    },
    done() {
      const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); g.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); g.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2)); g.setAttribute("much", new BufferAttribute(new Float32Array(pos.length / 3), 1)); g.setIndex(net); return g;
    },
  };
};
// Noise that comes round again after `over` squares each way.
const tiled = (x, y, over, seed) => { const i = Math.floor(x), j = Math.floor(y); let s = x - i, t = y - j; s = s * s * (3 - 2 * s); t = t * t * (3 - 2 * t); const at = (a, b) => hash(((a % over) + over) % over, ((b % over) + over) % over, seed); return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t; };
export const cloudOf = (u, v, over, seed, turns = 4) => { let sum = 0, by = 0.5, all = 0; for (let n = 0; n < turns; n += 1) { sum += tiled(u * over, v * over, over, seed + n) * by; all += by; by *= 0.5; over *= 2; } return sum / all; };
/** Round knobs, one to a square: how near to the middle of one a place is, 1 to 0. */
export const knobs = (u, v, wide, high, seed) => { const x = u * wide, y = v * high, i = Math.floor(x), j = Math.floor(y); let best = 9; for (let b = j - 1; b <= j + 1; b += 1) for (let a = i - 1; a <= i + 1; a += 1) { const m = ((a % wide) + wide) % wide, k = ((b % high) + high) % high, dx = a + 0.25 + 0.5 * hash(m, k, seed) - x, dy = b + 0.25 + 0.5 * hash(m, k, seed + 1) - y; best = Math.min(best, dx * dx + dy * dy); } return Math.max(0, 1 - Math.sqrt(best) * 1.7); };
/** The two pictures of a skin: `paint(u, v)` gives [red, green, blue (0 to 1, as on a screen), how high it stands there, how rough it is, how much of it shines by itself]. `deep`: how strongly its bumps show; `both`: it comes again upwards too. */
export const skinned = (paint, { size = 256, deep = 3, both = false } = {}) => {
  const map = new Uint8Array(size * size * 4), slopes = new Uint8Array(size * size * 4), high = new Float32Array(size * size), byte = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) { const n = y * size + x, [r, g, b, h, rough = 0.85, shines = 0] = paint((x + 0.5) / size, (y + 0.5) / size); high[n] = h; map.set([byte(r), byte(g), byte(b), byte(1 - shines)], n * 4); slopes[n * 4 + 2] = byte(rough); slopes[n * 4 + 3] = 255; }
  for (let y = 0; y < size; y += 1) for (let x = 0; x < size; x += 1) { const n = y * size + x, dx = (high[y * size + ((x + 1) % size)] - high[y * size + ((x + size - 1) % size)]) * deep, dy = (high[Math.min(size - 1, y + 1) * size + x] - high[Math.max(0, y - 1) * size + x]) * deep, l = Math.hypot(dx, dy, 1); slopes[n * 4] = byte(0.5 - dx / l / 2); slopes[n * 4 + 1] = byte(0.5 - dy / l / 2); }
  const made = (data, colour) => { const t = new DataTexture(data, size, size, RGBAFormat); t.wrapS = RepeatWrapping; t.wrapT = both ? RepeatWrapping : ClampToEdgeWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (colour) t.colorSpace = SRGBColorSpace; t.needsUpdate = true; return t; };
  return { map: made(map, true), slopes: made(slopes, false) };
};
/** A plant as bring.js gives one: `shape(n)`: its geometry, 0 the finest to 2. */
export const thingOf = (name, shape, skin, afar = null) => { const fine = [0, 1, 2].map(shape); fine[0].computeBoundingBox(); const { min, max } = fine[0].boundingBox; return { name, low: min.clone(), high: max.clone(), bones: null, fine, afar: afar?.() || null, ...skin }; };

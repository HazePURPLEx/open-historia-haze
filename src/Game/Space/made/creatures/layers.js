/*! Open Historia — creatures: the five small pictures of skin © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pure, so that a worker can work them out beside the page (about a second). Laid on by coat.js.
export const SIZE = 512, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lot = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 7, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }, wrap = (v, n) => ((v % n) + n) % n;
const noise = (u, v, n, s) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), at = (p, q) => lot(wrap(p, n), wrap(q, n), s); return mix(mix(at(i, j), at(i + 1, j), a), mix(at(i, j + 1), at(i + 1, j + 1), a), b); };
// (How far to the edge of the cell one is in, 0 on it; and which cell.)
const grid = (u, v, n, s, loose = 0.8) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let f1 = 9, f2 = 9, own = 0, ax = 0, ay = 0; for (let a = -1; a < 2; a += 1) for (let b = -1; b < 2; b += 1) { const p = wrap(i + a, n), q = wrap(j + b, n), dx = i + a + 0.5 + loose * (lot(p, q, s) - 0.5) - x, dy = j + b + 0.5 + loose * (lot(p, q, s + 1) - 0.5) - y, d = Math.hypot(dx, dy); if (d < f1) { f2 = f1; f1 = d; own = lot(p, q, s + 2); ax = dx; ay = dy; } else if (d < f2) f2 = d; } return [f2 - f1, own, f1, ax, ay]; };
const scale = (u, v, n) => { let best = -9, own = 0; const y = v * n * 1; for (let r = 0; r < 3; r += 1) { const j = Math.floor(y) - r, x = u * n + 0.5 * wrap(j, 2), i = Math.floor(x), dx = (x - i - 0.5) * 2, dy = (y - j) / 1.55, d = 1 - (Math.abs(dx) ** 2.2 * 0.85 + Math.max(0, dy * 1.05 - 0.05) ** 2.4); if (d > 0) { const h = 0.55 + 0.40 * dy - 0.28 * dx * dx + 0.25 * smooth(0, 0.18, d) - r * 0.02; if (h > best) { best = h; own = lot(wrap(i, n), wrap(j, n), 3); } } } return [Math.max(0, best), own]; };
/** The five: how high it is (0 to 1) and how light, at a place. */
export const LAYERS = Object.freeze({
  // Folds and pores of thick hide.
  hide: (u, v) => { const [e] = grid(u + 0.02 * noise(u, v, 8, 1), v + 0.02 * noise(u, v, 8, 2), 22, 5), [f] = grid(u, v, 46, 9), big = noise(u, v, 6, 3); const h = 0.30 * smooth(0, 0.30, e) + 0.30 * smooth(0, 0.35, f) + 0.25 * noise(u, v, 32, 4) + 0.15 * big; return [h, 0.45 + 0.35 * h + 0.2 * big]; },
  // Scales that lie one over the other.
  scales: (u, v) => { const [h, own] = scale(u, v, 16); return [h, 0.25 + 0.5 * h + 0.25 * own]; },
  // Grains of many sizes, as a toad has.
  grains: (u, v) => { const [, o, d] = grid(u, v, 10, 11, 0.9), [, p, e] = grid(u, v, 26, 13, 0.9), a = Math.sqrt(Math.max(0, 1 - (d / (0.18 + 0.28 * o)) ** 2)), b = Math.sqrt(Math.max(0, 1 - (e / (0.25 + 0.25 * p)) ** 2)); return [0.12 + 0.55 * a + 0.3 * b * (1 - a) + 0.08 * noise(u, v, 40, 5), 0.35 + 0.35 * a + 0.2 * b + 0.15 * noise(u, v, 9, 6)]; },
  // Plates with worn faces, and deep joints between them.
  plates: (u, v) => { const [e, own, , ax, ay] = grid(u + 0.012 * noise(u, v, 14, 21), v + 0.012 * noise(u, v, 14, 22), 9, 15, 0.75), rim = smooth(0.02, 0.16, e); return [rim * (0.62 + 0.25 * own + 0.18 * (ax + ay)) + 0.10 * noise(u, v, 40, 23), 0.22 + rim * (0.35 + 0.35 * own) + 0.1 * noise(u, v, 24, 24)]; },
  // Smooth wet skin with fine veins.
  smooth: (u, v) => { const n = noise(u, v, 7, 31), a = Math.abs(noise(u, v, 11, 32) - noise(u, v, 13, 33)); return [0.45 + 0.20 * n + 0.10 * noise(u, v, 48, 34) + 0.18 * smooth(0.07, 0, a), 0.5 + 0.25 * (n - 0.5) - 0.18 * smooth(0.05, 0, a) + 0.1 * noise(u, v, 64, 35)]; },
});
export const ORDER = Object.freeze(Object.keys(LAYERS));
/** The five as one picture: how it leans (two), how light it is, how high. */
export const drawLayers = () => {
  const data = new Uint8Array(SIZE * SIZE * 4 * ORDER.length), high = new Float32Array(SIZE * SIZE); for (const [n, name] of ORDER.entries()) { const on = LAYERS[name], from = n * SIZE * SIZE * 4; for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) { const [h, l] = on((x + 0.5) / SIZE, (y + 0.5) / SIZE), o = y * SIZE + x; high[o] = h; data[from + o * 4 + 2] = 255 * clamp(l); data[from + o * 4 + 3] = 255 * clamp(h); } const at = (x, y) => high[wrap(y, SIZE) * SIZE + wrap(x, SIZE)]; for (let y = 0; y < SIZE; y += 1) for (let x = 0; x < SIZE; x += 1) { const o = from + (y * SIZE + x) * 4; data[o] = clamp(127.5 + 640 * (at(x + 1, y) - at(x - 1, y)), 0, 255); data[o + 1] = clamp(127.5 + 640 * (at(x, y + 1) - at(x, y - 1)), 0, 255); } }
  return data;
};

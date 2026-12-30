/*! Open Historia — the hollow in the pirates' asteroid: its rock, as numbers © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// How far every place is from the rock (over 0: open air), worked out once on a grid, and the skin of it as one net of points. Ledges are cut into its walls where somebody lives. Pure, metres: x along
// the hall, its way out at -x; y up, 0 the deck where one lands; z across. The same every time.
import { atOnce } from "../ground/laidOut.js";

export const HALL = Object.freeze({ from: -262, to: 226, low: -60, high: 100, wide: 172, step: 3, /** The middle line of the way out, how wide that is, and where its mouth is. */ gate: { y: 20, r: 40, x: -190 }, floor: -46 });

const fract = (v) => v - Math.floor(v), dice3 = (x, y, z) => { let a = fract(x * 0.1031), b = fract(y * 0.103), c = fract(z * 0.0973); const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fract((a + b) * c); };
export const dice = (...at) => dice3(at[0] || 0, at[1] || 0, at[2] || 0);
const wave = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), s = (v) => v * v * (3 - 2 * v), u = s(x - i), v = s(y - j), w = s(z - k), m = (a, b, t) => a + (b - a) * t; return m(m(m(dice3(i, j, k), dice3(i + 1, j, k), u), m(dice3(i, j + 1, k), dice3(i + 1, j + 1, k), u), v), m(m(dice3(i, j, k + 1), dice3(i + 1, j, k + 1), u), m(dice3(i, j + 1, k + 1), dice3(i + 1, j + 1, k + 1), u), v), w); };
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, softMax = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + h * h * k * 0.25; };

// The hall as it was before anybody cut into it: a long egg with a flat bottom, broken into blocks and layers.
const bare = (x, y, z) => {
  const ex = (x - 4) / 204, ey = (y - 8) / 80, ez = z / 142, r = Math.sqrt(ex * ex + ey * ey + ez * ez), egg = (1 - r) * 88 * (0.7 + 0.3 * Math.min(1, r)), { gate } = HALL;
  const big = (wave(x * 0.026 + 3, y * 0.034, z * 0.026) - 0.5) * 26, ridge = Math.abs(wave(x * 0.062, y * 0.05 + 9, z * 0.062) - 0.5) * 17 - 4.2, small = (wave(x * 0.17, y * 0.2, z * 0.17) - 0.5) * 4.4;
  // (Layers, a little tilted: each stands out over the one below it.)
  const lay = y + x * 0.05 - z * 0.035 + (wave(x * 0.03, 4, z * 0.03) - 0.5) * 9, t = fract(lay / 7.4), step = (t < 0.82 ? t / 0.82 : (1 - t) / 0.18) * 2.6 * (0.35 + wave(x * 0.05, 40 + Math.floor(lay / 7.4), z * 0.05)), rough = smooth(3, 22, Math.abs(x - gate.x));
  let open = egg + (big + ridge + small) * 0.8 - step;
  const floor = y - HALL.floor - (wave(x * 0.05, 1, z * 0.05) - 0.5) * 3 - (wave(x * 0.21, 7, z * 0.21) - 0.5) * 1.1; open = Math.min(open, floor);
  const way = gate.r + 1.5 + 10 * smooth(gate.x - 9, gate.x - 3, x) - Math.hypot(y - gate.y, z), out = Math.min(way, gate.x + 84 - x); return softMax(open, x < gate.x + 100 ? out : -99, 3 + rough);
};

/** `ledges`: [{ x, y, z (the middle of its floor), turn (which way is into the hall), wide, deep, high }]. Gives { far(x, y, z), way(x, y, z): straight away from the rock, wall(...) , net() }. */
export const createCave = () => atOnce(caveSteps());
/** The same, a little at a time (ground/laidOut.js between). */
export function* caveSteps() {
  const { from, to, low, high, wide, step } = HALL, nx = Math.ceil((to - from) / step) + 1, ny = Math.ceil((high - low) / step) + 1, nz = Math.ceil((wide * 2) / step) + 1, grid = new Float32Array(nx * ny * nz), at = (i, j, k) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz; k += 1) { for (let j = 0; j < ny; j += 1) for (let i = 0; i < nx; i += 1) grid[at(i, j, k)] = bare(from + i * step, low + j * step, -wide + k * step); yield; }
  const far = (x, y, z) => { const a = Math.max(0, Math.min(nx - 1.001, (x - from) / step)), b = Math.max(0, Math.min(ny - 1.001, (y - low) / step)), c = Math.max(0, Math.min(nz - 1.001, (z + wide) / step)), i = Math.floor(a), j = Math.floor(b), k = Math.floor(c), u = a - i, v = b - j, w = c - k, m = (p, q, t) => p + (q - p) * t, o = at(i, j, k), s = nx, t = nx * ny; return m(m(m(grid[o], grid[o + 1], u), m(grid[o + s], grid[o + s + 1], u), v), m(m(grid[o + t], grid[o + t + 1], u), m(grid[o + s + t], grid[o + s + t + 1], u), v), w); };
  const way = (x, y, z, e = step * 0.8) => { const n = [far(x + e, y, z) - far(x - e, y, z), far(x, y + e, z) - far(x, y - e, z), far(x, y, z + e) - far(x, y, z - e)], l = Math.hypot(...n) || 1; return n.map((v) => v / l); };
  return {
    far, way,
    /** How far it is to the rock from a place along a way. */
    reach(x, y, z, [dx, dy, dz], most = 260) { let t = 0; while (t < most) { const d = far(x + dx * t, y + dy * t, z + dz * t); if (d < 0.25) return t; t += Math.max(0.35, d * 0.55); } return most; },
    /** Cuts a ledge: its floor is flat, its roof a little round, and it goes `deep` into the wall from its front edge. */
    cut({ x, y, z, turn, wide: w, deep, high: h }) {
      const c = Math.cos(turn), s = Math.sin(turn), big = Math.hypot(w, deep) + 6;
      for (let k = Math.max(0, Math.floor((z - big + wide) / step)); k <= Math.min(nz - 1, (z + big + wide) / step); k += 1) for (let j = Math.max(0, Math.floor((y - 6 - low) / step)); j <= Math.min(ny - 1, (y + h + 8 - low) / step); j += 1) for (let i = Math.max(0, Math.floor((x - big - from) / step)); i <= Math.min(nx - 1, (x + big - from) / step); i += 1) {
        const px = from + i * step - x, py = low + j * step - y, pz = -wide + k * step - z, l = px * c + pz * s, t = -px * s + pz * c, n = (wave((px + x) * 0.16, (py + y) * 0.16, (pz + z) * 0.16) - 0.5) * 3.2, roof = h - 0.05 * t * t * (h / 12);
        const open = Math.min(w / 2 - Math.abs(t) + n, l + deep + n * 0.8, py, roof - py + n); if (l > 9) continue; const o = at(i, j, k); grid[o] = softMax(grid[o], open, 1.2);
        // (What it stands on stays, also where the wall hung over there.)
        if (py < 0 && py > -5 && l < 0 && l > -deep && Math.abs(t) < w / 2) grid[o] = Math.min(grid[o], py + 0.1);
      }
    },
    /** Its skin: { position, normal, shade (how open it lies there, 0 to 1), index }. */
    net: () => atOnce(skin()), /** The same, a little at a time. */ skin,
  };
  function* skin() {
      const position = [], normal = [], shade = [], index = [], ids = new Int32Array(nx * ny * nz).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
      for (let k = 0; k < nz - 1; k += 1) { yield; for (let j = 0; j < ny - 1; j += 1) for (let i = 0; i < nx - 1; i += 1) {
        let over = 0; for (let n = 0; n < 8; n += 1) { v[n] = grid[at(i + (n & 1), j + ((n >> 1) & 1), k + (n >> 2))]; if (v[n] > 0) over += 1; } if (!over || over === 8) continue; let sx = 0, sy = 0, sz = 0, many = 0;
        for (const [a, b] of E) if (v[a] > 0 !== v[b] > 0) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; many += 1; }
        const x = from + (i + sx / many) * step, y = low + (j + sy / many) * step, z = -wide + (k + sz / many) * step, n = way(x, y, z); let open = 0; for (const [d, w] of [[2, 0.34], [5, 0.3], [11, 0.22], [22, 0.14]]) open += w * Math.max(0, Math.min(1, far(x + n[0] * d, y + n[1] * d, z + n[2] * d) / d)); ids[at(i, j, k)] = position.length / 3; position.push(x, y, z); normal.push(...n); shade.push(open);
      } }
      // (One square for each side between two places of which one is rock: its corners are the four cells round it.)
      const square = (a, b, c, d, turned) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (turned) index.push(a, c, b, a, d, c); else index.push(a, b, c, a, c, d); };
      for (let k = 1; k < nz - 1; k += 1) { yield; for (let j = 1; j < ny - 1; j += 1) for (let i = 1; i < nx - 1; i += 1) { const o = at(i, j, k), here = grid[o] > 0; if (here !== grid[o + 1] > 0) square(ids[o - nx - nx * ny], ids[o - nx * ny], ids[o], ids[o - nx], here); if (here !== grid[o + nx] > 0) square(ids[o - 1 - nx * ny], ids[o - 1], ids[o], ids[o - nx * ny], here); if (here !== grid[o + nx * ny] > 0) square(ids[o - 1 - nx], ids[o - nx], ids[o], ids[o - 1], here); } }
      return { position: Float32Array.from(position), normal: Float32Array.from(normal), shade: Float32Array.from(shade), index: Uint32Array.from(index) };
  }
}

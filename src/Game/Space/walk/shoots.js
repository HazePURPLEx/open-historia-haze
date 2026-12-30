/*! Open Historia — what grows on hills cut into steps: young shoots in the water, ripe grain and grass © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// For a world whose theme has `steps` (runtime/space/age/worldThemes.js). open/steps.js says which field is which; here what stands on them is set down round him, in rows that follow the hill, and lower towards the end of what is drawn. Used as meadow.js is.
import { BufferAttribute, BufferGeometry, Color, DataTexture, Group, LinearFilter, LinearMipmapLinearFilter, SRGBColorSpace } from "three";
import { hash, step } from "../ground/land.js";
import { fieldAt, PATH } from "../open/steps.js";
import { leafStuff, many } from "./green.js";
import { createField } from "./strewn.js";

export const REACH = Object.freeze({ young: 62, ripe: 62, grass: 34 });
const ROOM = { young: 15000, ripe: 15000, grass: 12000 };
// What a tuft of each is painted with: how many blades, how far they lean, the colour at the foot, those of the blades, and whether ears hang from them.
const PAINT = { young: [22, 90, "#5c7a2c", ["#93b443", "#7fa238", "#a8c455"], null], ripe: [58, 130, "#917837", ["#b8934a", "#a88038", "#c9a75c"], "#e2c47c"], grass: [66, 110, "#4a5226", ["#7d8440", "#6a7636", "#968f4c"], null] };
const paint = ([count, leans, root, tones, ear]) => {
  const W = 512, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d", { willReadFrequently: true }), from = new Color(root), at = new Color();
  for (let n = 0; n < count; n += 1) {
    const x = 60 + hash(n, 1, 21) * (W - 120), h = 90 + 150 * hash(n, 2, 21) ** 0.8, lean = (hash(n, 3, 21) - 0.5) * leans, tone = new Color(tones[n % tones.length]).multiplyScalar(0.7 + 0.5 * hash(n, 4, 21)), wide = (ear ? 2 : 1.6) + 1.8 * hash(n, 5, 21), foot = W / 2 + (x - W / 2) * 0.72;
    for (let k = 0; k < 14; k += 1) { const a = k / 14, b = (k + 1.15) / 14, X = (t) => foot + (x - foot) * t + lean * t ** 2.2, Y = (t) => H - h * (t - 0.14 * Math.abs(lean / 90) * t * t); g.strokeStyle = at.copy(from).lerp(tone, Math.min(1, 0.1 + a * 1.4)).getStyle(); g.lineWidth = wide * 2 * (1 - 0.78 * a); g.beginPath(); g.moveTo(X(a), Y(a)); g.lineTo(X(b), Y(b)); g.stroke(); if (ear && n % 2 === 0 && a > 0.7) { g.fillStyle = ear; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(a) + s * 3, Y(a), 2.4, 5, s * 0.5 + lean * 0.006, 0, 6.3); g.fill(); } } }
  }
  // (Between the blades it holds their colour as well, though nothing is seen there: from further off points run together, and with black between them a ripe field would turn dark.)
  const { data } = g.getImageData(0, 0, W, H), own = new Uint8Array(W * H * 4), sum = [0, 0, 0, 0]; for (let n = 0; n < data.length; n += 4) if (data[n + 3] > 200) { for (let k = 0; k < 3; k += 1) sum[k] += data[n + k]; sum[3] += 1; }
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 1) { const from_ = (y * W + x) * 4, to = ((H - 1 - y) * W + x) * 4, there = data[from_ + 3]; for (let k = 0; k < 3; k += 1) own[to + k] = there > 60 ? data[from_ + k] : (sum[k] / Math.max(1, sum[3])) * (ear ? 1 : 0.62); own[to + 3] = there; }
  const map = new DataTexture(own, W, H); map.colorSpace = SRGBColorSpace; map.generateMipmaps = true; map.minFilter = LinearMipmapLinearFilter; map.magFilter = LinearFilter; map.anisotropy = 4; map.needsUpdate = true; return map;
};
const tuft = (wide, high, sides) => { const at = [], normal = [], uv = [], index = []; for (let n = 0; n < sides; n += 1) { const a = (n / sides) * Math.PI, c = (Math.cos(a) * wide) / 2, s = (Math.sin(a) * wide) / 2, o = n * 4; at.push(-c, 0, -s, c, 0, s, c, high, s, -c, high, -s); for (let k = 0; k < 4; k += 1) normal.push(0, 1, 0); uv.push(0, 0, 1, 0, 1, 1, 0, 1); index.push(o, o + 1, o + 2, o, o + 2, o + 3); } const g = new BufferGeometry(); for (const [name, rows, size] of [["position", at, 3], ["normal", normal, 3], ["uv", uv, 2]]) g.setAttribute(name, new BufferAttribute(Float32Array.from(rows), size)); g.setIndex(index); return g; };
const SHAPES = { young: [0.42, 0.46, 2], ripe: [0.62, 0.86, 2], grass: [0.8, 0.34, 3] }, CELLS = { young: 0.44, ripe: 0.42, grass: 0.5 };
export const createShoots = (all, { steps: { rise } }) => {
  const group = new Group(), names = Object.keys(PAINT), held = [], drawn = {}; for (const name of names) { const map = paint(PAINT[name]), stuff = leafStuff(all, map, { test: name === "young" ? 0.46 : 0.3, key: `shoots-${name}` }), shape = tuft(...SHAPES[name]); drawn[name] = many(shape, stuff, ROOM[name], { shade: false, tone: 1.25 }); held.push(map, stuff, shape, drawn[name].mesh); group.add(drawn[name].mesh); }
  let fields = null, last = null, busy = true, hole = null; const id = (i, j) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) & 0x7ffffff;
  const draw = (x, z) => { for (const name of names) { const far = REACH[name], rows = []; for (const one of fields[name].round(x, z, far)) { if (rows.length >= ROOM[name] || (hole && Math.hypot(one.x - hole.x, one.z - hole.z) < hole.r - 2)) continue; const low = 1 - step(far * 0.55, far, Math.hypot(one.x - x, one.z - z)); if (low > 0.1) rows.push({ ...one, tall: one.tall * (0.2 + 0.8 * low) }); } drawn[name].fill(rows); } };
  return {
    group,
    from({ height, keepOff, own, seed = 0 }) {
      last = null; busy = true;
      // (How the hill lies is asked on a net of 2 metres and kept: every tuft would ask for it otherwise.)
      const NET = 2, kept = new Map(), one_ = [0, 0], corner = (i, j) => { const key = (i + 32768) * 65536 + j; let it = kept.get(key); if (!it) { if (kept.size > 30000) kept.clear(); own(i * NET, j * NET, one_); it = [one_[0], one_[1]]; kept.set(key, it); } return it; }, given = { s: 0, path: 0, lean: 0 };
      const lies = (x, z) => { const i = Math.floor(x / NET), j = Math.floor(z / NET), u = x / NET - i, v = z / NET - j, a = corner(i, j), b = corner(i + 1, j), c = corner(i, j + 1), d = corner(i + 1, j + 1), at = (n) => (a[n] * (1 - u) + b[n] * u) * (1 - v) + (c[n] * (1 - u) + d[n] * u) * v; given.s = at(0); given.path = at(1); given.lean = Math.max(0.03, Math.min(1.3, (Math.hypot(b[0] - a[0] + d[0] - c[0], c[0] - a[0] + d[0] - b[0]) / (2 * NET)) * rise)); return given; };
      const make = (kind, salt, least) => (x, z, i, j) => { if (hash(i, j, salt) > 0.93 || keepOff(x, z) < 1) return null; const { s, path, lean } = lies(x, z); if (s < 1.02) return null; const it = fieldAt(s, path, lean, rise); if (it.kind !== kind || it.off < least) return null; return { x, z, y: height(x, z) - 0.04, id: id(i, j), r: 0.8 + 0.45 * hash(i, j, salt + 1), tall: 0.75 + 0.5 * hash(i, j, salt + 2) }; };
      // (Grass: on the grass fields, and along the edge of every other, where the bund is.)
      const grass = (x, z, i, j) => { if (hash(i, j, 933) > 0.9 || keepOff(x, z) < 1) return null; const { s, path, lean } = lies(x, z); if (s < 0.1 || (path >= 0 && path < PATH + 0.25)) return null; const it = fieldAt(s, path, lean, rise), edge = it.off < 0.5 && it.off > -0.9; if (it.kind !== 3 && !edge) return null; return { x, z, y: height(x, z) - 0.04, id: id(i, j) + 3, r: 0.7 + 0.5 * hash(i, j, 934), tall: 0.55 + 0.8 * hash(i, j, 935) ** 2 }; };
      fields = { young: createField({ cell: CELLS.young, reach: REACH.young, seed: 920 + (seed % 97), make: make(0, 921, 0.55) }), ripe: createField({ cell: CELLS.ripe, reach: REACH.ripe, seed: 925 + (seed % 97), make: make(2, 926, 0.45) }), grass: createField({ cell: CELLS.grass, reach: REACH.grass, seed: 930 + (seed % 97), make: grass }) };
    },
    /** Nothing stands under his ship: { x, z, r }, or null. */
    hole(one) { if (Boolean(one) !== Boolean(hole) || (one && Math.hypot(one.x - hole.x, one.z - hole.z) > 1)) last = null; hole = one; },
    /** He is at x, z. `now`: everything at once. Says whether something new was set down. */
    near(x, z, now = false) { if (!fields) return false; const was = busy, until = now ? Infinity : performance.now() + 1.5; busy = false; for (const one of Object.values(fields)) if (!one.work(x, z, until, () => performance.now())) { busy = true; break; } if (!(now || !last || (was && !busy) || Math.hypot(x - last.x, z - last.z) > 4)) return false; last = { x, z }; draw(x, z); return true; },
    dispose() { for (const one of held) one.dispose(); },
  };
};

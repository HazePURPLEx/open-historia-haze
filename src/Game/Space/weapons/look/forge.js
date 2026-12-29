/*! Open Historia — armour, trenches and machinery for ships as large as a town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// What a huge hull is built of, all of it shape: plates with cut edges and gaps between them, decks of windows, louvres, blocks, pipes, turned pieces and guns. Points are in the hull's own lengths, everything on
// a face in metres (`metre`: how long one is). Every point knows where on its plate it is, so that the metal's own grain, lines and window panes are worked out there and stay sharp from any distance (`armour`).
import * as THREE from "three";
import { hull } from "../../works/real/kit.js";

/** What a face is: painted plate, dark works, a row of windows, what glows with the weapon's fire, bare bright metal, an engine's fire, painted plate in the ship's own red, plate with small lit decks, blue plate, what glows dull red, blue plate with small lit decks, pale bare steel, an engine's wall (the hotter the deeper: `dims`), and the fire at the bottom of it. */
export const IS = Object.freeze({ plate: 0, works: 1, panes: 2, fire: 3, bright: 4, engine: 5, red: 6, city: 7, blue: 8, ember: 9, blueCity: 10, steel: 11, hot: 12, flame: 13 });
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], size = (a) => Math.hypot(...a), unit = (a) => { const l = size(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const way = { add, less, unit, cross, mix, size };

// `dice`: chance that is the same every time. `fine`: with all that is only seen from near by. `closed`: its blocks have undersides too, where nothing lies under them.
export const forge = ({ metre, dice, fine = true, closed = false }) => {
  const place = [], face = [], spot = [], index = []; let sink = 0; const between = (a, b) => a + (b - a) * dice();
  const corner = (p, n, u, v, is, luck, dim) => { place.push(p[0], p[1], p[2]); face.push(Math.round(n[0] * 127), Math.round(n[1] * 127), Math.round(n[2] * 127)); spot.push(u, v, is + Math.round(Math.min(0.98, luck) * 128) / 128, dim); };
  // Four corners, lit from the side `out` points to (or as they go round). Where they are on their plate is told in metres from the first one.
  const quad = (a, b, c, d, { is = IS.plate, luck = 0.5, dim = 1, out = null, dims = null } = {}) => {
    let n = cross(less(c, a), less(d, b)); if (size(n) < 1e-14) return; n = unit(n); if (out && dot(n, out) < 0) { n = n.map((v) => -v); [b, d] = [d, b]; if (dims) dims = [dims[0], dims[3], dims[2], dims[1]]; }
    const x = unit(size(less(b, a)) > 1e-9 ? less(b, a) : less(c, d)), y = cross(n, x), from = place.length / 3; [a, b, c, d].forEach((p, k) => { const o = less(p, a); corner(p, n, dot(o, x) / metre, dot(o, y) / metre, is, luck, dims ? dims[k] : dim); }); index.push(from, from + 1, from + 2, from, from + 2, from + 3);
  };
  // A frame to lay things on: its middle, x and y along the face, and out of it.
  const frame = (p, x, n) => { const N = unit(n), X = unit(add(x, N, -dot(x, N))); return { p, X, N, Y: cross(N, X) }; };
  const on = (F, x, y, z = 0) => [0, 1, 2].map((k) => F.p[k] + (F.X[k] * x + F.Y[k] * y + F.N[k] * z) * metre);
  const at = (F, x, y, z = 0, turn = 0) => ({ p: on(F, x, y, z), X: add(F.X.map((v) => v * Math.cos(turn)), F.Y, Math.sin(turn)), Y: add(F.Y.map((v) => v * Math.cos(turn)), F.X, -Math.sin(turn)), N: F.N });
  // A block that stands on a frame, w by h metres, from z0 to z1, its top narrower by `cut` (or by [left, right, low, high]).
  const block = (F, x, y, w, h, z0, z1, { cut = Math.min(2.5, (z1 - z0) * 0.6, w * 0.2, h * 0.2), is = IS.plate, top = is, luck = dice(), dim = 1, foot = 0.55, under: shut = closed } = {}) => {
    if (z0 === 0) z0 = -sink; // (It goes down into a plate that is a little bent.)
    const [l, r, b, t] = Array.isArray(cut) ? cut : [cut, cut, cut, cut], under = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([a, c]) => on(F, x + a, y + c, z0)), over = [[-w / 2 + l, -h / 2 + b], [w / 2 - r, -h / 2 + b], [w / 2 - r, h / 2 - t], [-w / 2 + l, h / 2 - t]].map(([a, c]) => on(F, x + a, y + c, z1)), mid = on(F, x, y, (z0 + z1) / 2);
    for (let k = 0; k < 4; k += 1) { const m = (k + 1) % 4; quad(under[k], under[m], over[m], over[k], { is, luck, out: less(mix(under[k], over[m], 0.5), mid), dims: [foot * dim, foot * dim, dim, dim] }); } quad(...over, { is: top, luck, dim, out: F.N }); if (shut) quad(...under, { is, luck, dim, out: F.N.map((v) => -v) });
  };
  // Something turned round a line: [[metres along it, radius in metres, what it is], ...].
  const turned = (p, along, profile, { many = 14, is = IS.bright, luck = 0.5, dim = 1, stretch = 1, side = [0, 1, 0] } = {}) => {
    const A = unit(along), F = frame(p, Math.abs(dot(A, side)) > 0.9 ? [1, 0, 0] : side, A), round = Array.from({ length: many + 1 }, (_, k) => [Math.cos((k / many) * Math.PI * 2), Math.sin((k / many) * Math.PI * 2) * stretch]);
    for (let n = 1; n < profile.length; n += 1) { const [a, r, what = is] = profile[n - 1], [b, q] = profile[n], l = Math.hypot(b - a, q - r) || 1, up = -(q - r) / l, off = (b - a) / l, from = place.length / 3; round.forEach(([c, s], k) => { for (const [z, wide, v] of [[a, r, 0], [b, q, l]]) corner(on(F, c * wide, s * wide, z), unit(add(add(F.X.map((v_) => v_ * c * off), F.Y, s * off), F.N, up)), (k / many) * Math.PI * 2 * Math.max(r, q), v, what, luck, dim); }); for (let k = 0; k < many; k += 1) { const g = from + k * 2; index.push(g, g + 2, g + 3, g, g + 3, g + 1); } }
  };
  const pipe = (points, r, { is = IS.bright, many = 7, dim = 0.7 } = {}) => { for (let n = 1; n < points.length; n += 1) { const l = size(less(points[n], points[n - 1])) / metre; turned(points[n - 1], less(points[n], points[n - 1]), [[0, r], [l, r]], { many, is, dim }); } };
  // A row of windows in a sunk frame.
  const windows = (F, x, y, w, h = 5, z = 0) => { block(F, x, y + h * 0.72, w + 4, h * 0.36, z, z + 2.2, { is: IS.works, dim: 1.5 }); block(F, x, y - h * 0.72, w + 4, h * 0.36, z, z + 1.8, { is: IS.works, dim: 1.2 }); quad(on(F, x - w / 2, y - h / 2, z + 0.7), on(F, x + w / 2, y - h / 2, z + 0.7), on(F, x + w / 2, y + h / 2, z + 0.7), on(F, x - w / 2, y + h / 2, z + 0.7), { is: IS.panes, luck: dice(), out: F.N }); };
  const louvres = (F, x, y, w, h, z = 0, { is = IS.works, dark = is === IS.works ? 0.25 : 1 } = {}) => { const many = Math.max(3, Math.round(h / 12)), step = h / many; quad(on(F, x - w / 2, y - h / 2, z + 0.6), on(F, x + w / 2, y - h / 2, z + 0.6), on(F, x + w / 2, y + h / 2, z + 0.6), on(F, x - w / 2, y + h / 2, z + 0.6), { is, dim: dark, out: F.N }); for (let n = 0; n < many; n += 1) block(F, x, y - h / 2 + (n + 0.5) * step, w, step * 0.62, z + 0.6, z + 5, { cut: [0, 0, 0, step * 0.4], dim: 1.2 }); for (const s of [-1, 1]) block(F, x + (s * w) / 2, y, 5, h + 8, z, z + 7, { dim: 1.15 }); };
  // Blocks, tanks and pipes, as machinery lies on a deck.
  const machines = (F, w, h, { many = 9, high = 22, z = 0, big = 0.34 } = {}) => {
    for (let n = 0; n < many; n += 1) { const a = Math.min(w, h) * between(0.1, big), l = a * between(0.8, 2.6), long = Math.min(w * 0.8, l), deep = Math.min(h * 0.6, a), x = between(-1, 1) * (w - long) * 0.5, y = between(-1, 1) * (h - deep) * 0.5, top = z + high * between(0.25, 1); block(F, x, y, long, deep, z, top, { is: dice() < 0.45 ? IS.plate : IS.works, dim: between(0.7, 1.25) }); if (dice() < 0.4) block(F, x, y, long * 0.55, deep * 0.5, top, top + high * 0.3, { is: IS.works, dim: 1.1 }); }
    if (fine) for (let n = 0; n < many / 3; n += 1) { const y = between(-0.45, 0.45) * h, r = between(1.6, 4.5), up = z + r + high * between(0, 0.5); pipe([on(F, -w * 0.48, y, z), on(F, -w * 0.48, y, up), on(F, w * between(0.1, 0.48), y, up), on(F, w * 0.48, y, z)], r); }
  };
  const gun = (F, k, { barrels = 2, long = 2.4 } = {}) => {
    if (k < 26) { block(F, 0, 0, k * 1.3, k * 1.3, 0, k * 0.2, { is: IS.works }); block(F, -k * 0.1, 0, k * 1.2, k, k * 0.2, k * 0.6, { cut: [k * 0.25, k * 0.4, k * 0.18, k * 0.18] }); for (let n = 0; n < barrels; n += 1) turned(on(F, k * 0.3, (n - (barrels - 1) / 2) * k * 0.42, k * 0.42), F.X, [[0, k * 0.12], [k * long, k * 0.08]], { many: 5 }); return; }
    turned(on(F, 0, 0, 0), F.N, [[0, k * 0.72], [k * 0.16, k * 0.72], [k * 0.2, k * 0.62]], { many: 20, is: IS.works }); block(F, -k * 0.12, 0, k * 1.36, k * 1.15, k * 0.18, k * 0.62, { cut: [k * 0.3, k * 0.42, k * 0.2, k * 0.2] }); block(F, -k * 0.3, 0, k * 0.6, k * 0.5, k * 0.6, k * 0.74, { is: IS.works, dim: 1.2 });
    for (let n = 0; n < barrels; n += 1) turned(on(F, k * 0.3, (n - (barrels - 1) / 2) * k * 0.42, k * 0.42), F.X, [[0, k * 0.16], [k * 0.42, k * 0.16], [k * 0.46, k * 0.1], [k * long * 0.7, k * 0.085], [k * long * 0.72, k * 0.12], [k * long, k * 0.12], [k * long, k * 0.07], [k * long * 0.9, k * 0.05]], { many: 12, luck: 0.3 });
  };
  // A spire: storey on storey, each with a brim, and a needle on top.
  const mast = (F, tall) => { const k = tall / 100; turned(on(F, 0, 0, 0), F.N, [[0, 15 * k], [5 * k, 15 * k], [7 * k, 9 * k], [16 * k, 7 * k], [18 * k, 13 * k], [21 * k, 13 * k], [23 * k, 6 * k], [33 * k, 4.6 * k], [35 * k, 9 * k], [37.5 * k, 9 * k], [40 * k, 3.4 * k], [52 * k, 2.4 * k], [53.5 * k, 5 * k], [55 * k, 5 * k], [57 * k, 1.5 * k], [100 * k, 0.5]], { many: 8, is: IS.works, dim: 1.35 }); for (const [z, l] of [[0.28, 0.3], [0.45, 0.2]]) block(F, 0, 0, tall * l, tall * 0.02, tall * z, tall * (z + 0.02), { is: IS.works, dim: 1.4, under: true }); };
  // A blade that stands on a hull, swept back: `long` at its foot, `tall`, `thick`. (Ahead is the frame's x.)
  // (It is of two lengths, a broad root and a thinner tongue out of it. `lean`: how far back it is swept; `broken`: the tongue is off, and what held it stands out of a torn edge.)
  const blade = (F, long, tall, thick = long * 0.09, { is = IS.plate, lean = 0.6, broken = false } = {}) => {
    const root = tall * 0.42, back = root * lean; block(F, 0, 0, long, thick, -6, root, { cut: [-back, back + long * 0.3, thick * 0.2, thick * 0.2], is, dim: 1.05 }); block(F, 0, 0, long * 0.9, thick * 2, -6, tall * 0.12, { cut: [long * 0.06, long * 0.2, thick * 0.4, thick * 0.4], is: IS.works, dim: 1.2 });
    if (broken) { for (let n = 0; n < 5; n += 1) block(F, -back - long * 0.14 + (n - 2) * long * 0.12, 0, long * between(0.03, 0.09), thick * between(0.3, 0.6), root - 4, root + tall * between(0.03, 0.17), { cut: [long * between(-0.03, 0.04), long * between(-0.02, 0.03), 0.5, 0.5], is: IS.works, dim: 1.2 }); return; }
    const from = root * 0.7, high = tall - from, wide = long * 0.4, off = high * lean; block(F, -back * 0.7 - long * 0.2, 0, wide, thick * 0.56, from, tall, { cut: [-off, off + wide * 0.88, thick * 0.2, thick * 0.2], is, dim: 1.15 }); block(F, -back * 0.5 - long * 0.12, 0, long * 0.5, thick * 1.3, root * 0.5, root * 0.62, { is: IS.works, dim: 1.2, under: true });
  };

  // What stands on one plate. `what`: how often each thing is there: { rows of windows, vents, machines, layers, hatches }.
  const dress = (F, w, h, what) => {
    if (Math.min(w, h) < 26) return; let luck = dice(); const turnedOver = h > w * 1.25, G = turnedOver ? at(F, 0, 0, 0, Math.PI / 2) : F, W = turnedOver ? h : w, H = turnedOver ? w : h;
    if ((luck -= what.panes) < 0) { const rows = Math.min(7, Math.max(1, Math.floor(H / 17))); for (let n = 0; n < rows; n += 1) { const long = W * between(0.45, 0.9); windows(G, (W * 0.92 - long) * between(-0.5, 0.5), (n - (rows - 1) / 2) * 14, long); } return; }
    if ((luck -= what.vents) < 0) { louvres(G, W * between(-0.1, 0.1), 0, W * between(0.4, 0.7), H * 0.66); return; }
    if ((luck -= what.machines) < 0) { machines(at(G, W * between(-0.15, 0.15), 0), W * 0.66, H * 0.75, { many: 7, high: Math.min(20, H * 0.22) }); return; }
    if ((luck -= what.layers) < 0) { const cuts = 2 + Math.floor(dice() * 3); let x = -W * 0.45; for (let n = 0; n < cuts; n += 1) { const l = (W * 0.9) / cuts, t = H * between(0.45, 0.88), z = between(2.5, 6); if (dice() < 0.8) { block(G, x + l / 2, (H * 0.88 - t) * between(-0.5, 0.5), l - 4, t, 0, z); if (dice() < 0.35) block(G, x + l / 2, 0, l * 0.4, t * 0.3, z, z + 4, { is: IS.works }); } x += l; } return; }
    if (fine) { const many = 1 + Math.floor(dice() * 4); for (let n = 0; n < many; n += 1) block(G, W * between(-0.4, 0.4), H * between(-0.36, 0.36), between(7, 20), between(6, 13), 0, between(1.6, 4), { is: dice() < 0.5 ? IS.works : IS.plate, dim: 1.15 }); }
  };
  // A finer coat on a large plate: thin plates in rows, some left out.
  const coat = (F, w, h) => { const down = Math.max(1, Math.round(h / 74)), tall = h / down; for (let m = 0; m < down; m += 1) { let x = -w / 2; while (x < w / 2 - 20) { const l = Math.min(w / 2 - x, between(50, 150)); if (l > 14 && dice() < 0.36) block(F, x + l / 2, -h / 2 + (m + 0.5) * tall, l - 3, tall - 3, 0, between(1.2, 3.4), { is: dice() < 0.14 ? (F.is === IS.blue ? IS.blueCity : IS.city) : F.is, foot: 0.5 }); x += l; } } };
  const ARMOUR = { size: 230, long: 1, city: 0.2, gap: 6, high: [5, 15], is: IS.plate, what: { panes: 0.17, vents: 0.07, machines: 0.13, layers: 0.3 } };
  // A face clad with plates: cut up again and again until none is much longer than `size`, with a gap round each and dark works under them. (a to b and d to c run the same way.)
  const clad = (a, b, c, d, { away = null, ...own } = {}) => {
    const o = { ...ARMOUR, ...own, what: { ...ARMOUR.what, ...own.what } }, most = o.size * (fine ? 1 : 1.9); let n = cross(less(c, a), less(d, b)); if (size(n) < 1e-14) return; n = unit(n);
    if (o.out ? dot(n, o.out) < 0 : away && dot(n, less(mix(mix(a, b, 0.5), mix(d, c, 0.5), 0.5), away)) < 0) { n = n.map((v) => -v); [a, b, c, d] = [d, c, b, a]; }
    const to = (s, t, z = 0) => add(mix(mix(a, b, s), mix(d, c, s), t), n, z * metre);
    const plate = (s0, s1, t0, t1) => {
      const sm = (s0 + s1) / 2, tm = (t0 + t1) / 2, L = size(less(to(s1, tm), to(s0, tm))) / metre, H = size(less(to(sm, t1), to(sm, t0))) / metre; quad(to(s0, t0), to(s1, t0), to(s1, t1), to(s0, t1), { is: IS.works, dim: 0.3, out: n }); if (Math.min(L, H) < 5) return; if (dice() < (o.bare || 0)) return;
      const g = Math.min(o.gap, L * 0.08, H * 0.08) / 2, high = between(...o.high), e = Math.min(3.5, high * 0.45, L * 0.1, H * 0.1), box = (k) => [s0 + ((s1 - s0) * k) / L, s1 - ((s1 - s0) * k) / L, t0 + ((t1 - t0) * k) / H, t1 - ((t1 - t0) * k) / H], ring = (k, z) => { const [p, q, r, s] = box(k); return [to(p, r, z), to(q, r, z), to(q, s, z), to(p, s, z)]; };
      const low = ring(g, 0), mid = ring(g, high - e), top = ring(g + e, high), luck = dice(), is = o.is === IS.works && dice() < 0.4 ? IS.plate : o.is !== IS.works && dice() < o.city ? (o.is === IS.blue ? IS.blueCity : IS.city) : o.is, middle = to(sm, tm, high / 2), dim = o.dim ?? 1;
      for (let k = 0; k < 4; k += 1) { const m = (k + 1) % 4, out = less(mix(mid[k], mid[m], 0.5), middle); quad(low[k], low[m], mid[m], mid[k], { is, luck, out, dims: [0.35, 0.35, 0.8 * dim, 0.8 * dim] }); quad(mid[k], mid[m], top[m], top[k], { is, luck, out: add(unit(out), n, 1), dim: 1.55 * dim }); }
      quad(...top, { is, luck, out: n, dim });
      const x = less(mix(top[1], top[2], 0.5), mix(top[0], top[3], 0.5)); const bent = Math.abs(dot(n, add(add(top[0], top[2]), add(top[1], top[3]), -1))) / 4 / metre; sink = bent * 2.2; const G = frame(to(sm, tm, high + bent), x, n); if (fine && o.is !== IS.works && o.is !== IS.steel && L > 170 && H > 90) { G.is = o.is; coat(G, L * 0.86, H * 0.86); G.p = on(G, 0, 0, 2.4); } dress(G, Math.min(size(less(top[1], top[0])), size(less(top[2], top[3]))) / metre * 0.9, Math.min(size(less(top[3], top[0])), size(less(top[2], top[1]))) / metre * 0.9, o.what); sink = 0;
    };
    const cut = (s0, s1, t0, t1, deep) => {
      const sm = (s0 + s1) / 2, tm = (t0 + t1) / 2, L = size(less(to(s1, tm), to(s0, tm))) / metre, H = size(less(to(sm, t1), to(sm, t0))) / metre, big = most * between(0.62, 1.25);
      if (deep < 9 && L > big * o.long && L >= H * 0.8) { const s = s0 + (s1 - s0) * between(0.34, 0.66); cut(s0, s, t0, t1, deep + 1); cut(s, s1, t0, t1, deep + 1); } else if (deep < 9 && H > big * 0.72) { const t = t0 + (t1 - t0) * between(0.34, 0.66); cut(s0, s1, t0, t, deep + 1); cut(s0, s1, t, t1, deep + 1); } else plate(s0, s1, t0, t1);
    };
    cut(0, 1, 0, 1, 0);
  };
  /** Trench floors and the like: small, uneven, dark. */
  const works = (a, b, c, d, own = {}) => clad(a, b, c, d, { size: 74, long: 2, gap: 5, high: [3, 26], is: IS.works, bare: 0.12, dim: 0.85, what: { panes: 0.1, vents: 0.12, machines: 0.3, layers: 0.1 }, ...own });
  /** Clad from one cross-section to the next. `rings`: each as many corners; `sides[k]`: how the side after corner k is clad (null: not at all; `out`: which way it faces, where that isn't away from the middle); `ends`: how its two ends are. */
  const loft = (rings, sides = [], ends = [{}, {}]) => {
    const middle = (ring) => ring.reduce((sum, p) => add(sum, p, 1 / ring.length), [0, 0, 0]), many = rings[0].length;
    for (let n = 1; n < rings.length; n += 1) { const a = rings[n - 1], b = rings[n], away = mix(middle(a), middle(b), 0.5); for (let k = 0; k < many; k += 1) { const own = sides[k]; if (own === null) continue; const m = (k + 1) % many; clad(a[k], b[k], b[m], a[m], { away, ...own }); } }
    [[rings[0], rings[1]], [rings.at(-1), rings.at(-2)]].forEach(([ring, next], e) => { if (!ends[e]) return; const away = middle(next), half = Math.floor(many / 2); for (let k = 0; k < half; k += 1) { const p = [ring[k], ring[k + 1], ring[(many - 1 - k - 1 + many) % many], ring[many - 1 - k]]; if (k + 1 >= many - 1 - k) break; clad(...p, { away, ...ends[e] }); } });
  };
  return { quad, frame, on, at, block, turned, pipe, windows, louvres, machines, gun, mast, blade, dress, clad, works, loft, between,
    done: () => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(place), 3)); g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(face), 3, true)); g.setAttribute("spot", new THREE.BufferAttribute(new Float32Array(spot), 4)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(index), 1)); return g; } };
};

// The metal itself. Lines, tones and panes are fractions of a metre up to forty; each fades out before it would be finer than a dot on the screen, so nothing smears and nothing flickers.
const GRAIN = `{ vec2 k = spot_.xy; float is_ = floor(spot_.z + .001), luck_ = floor(fract(spot_.z + .001) * 128. + .5) / 128., wide_ = max(fwidth(k.x), fwidth(k.y)); k += luck_ * 311.; vec2 large = k / vec2(104., 61.), big = k / vec2(26., 15.), mid = k / vec2(6.5, 5.); float L = 1. - smoothstep(14., 48., wide_), A = 1. - smoothstep(3.5, 13., wide_), B = 1. - smoothstep(.9, 3.6, wide_), C = 1. - smoothstep(.2, .9, wide_);
  float t0 = dice(vec3(floor(large), 3.)), t1 = dice(vec3(floor(big), 5.)), t2 = dice(vec3(floor(mid), 9.)), grime = cloudy(vec3(k / vec2(150., 46.), luck_ * 9.), 4), streak = wave(vec3(k.x / 120., k.y / 7., luck_ * 5.)), lines = max(seam(large, .016) * L, max(seam(big, .035) * .8 * A, seam(mid, .05) * .5 * B)); vec2 rivet_ = fract(k / 2.4) - .5; float edge_ = seam(big, .11);
  // (Three metals: grey plate, bare dark steel, and the black of the works; soot where it burns, edges rubbed bright. White plates, orange marks and blue light, as on every human ship.)
  bool blue_ = is_ == 8. || is_ == 10., decks_ = is_ == 7. || is_ == 10.; vec3 plate_ = blue_ ? mix(vec3(.092, .099, .110), vec3(.125, .133, .146), luck_) : mix(vec3(.066, .070, .080), vec3(.088, .090, .096), luck_); c = is_ == 1. ? vec3(.05, .052, .058) : is_ == 4. ? vec3(.18, .178, .175) : is_ == 6. ? vec3(.62, .15, .022) : is_ == 9. || is_ == 13. ? vec3(.03) : is_ == 11. ? mix(vec3(.46, .475, .49), vec3(.56, .575, .59), luck_) : is_ == 12. ? vec3(.034, .03, .03) : plate_;
  if (is_ == 11.) t2 = .5; c *= (.86 + .26 * luck_) * (1. + (t0 - .5) * .24 * L + (t1 - .5) * .15 * A + (t2 - .5) * .08 * B) * mix(.62, 1.2, grime) * mix(.7, 1.22, cloudy(o * 2.6, 3)) * (1. - .34 * smoothstep(.52, .8, streak) * A) * (1. - .66 * lines); c *= 1. + .35 * C * edge_ * smoothstep(.26, .16, length(rivet_));
  float worn_ = smoothstep(1.3, 1.5, dim_) * smoothstep(.35, .7, wave(vec3(k / 13., luck_ * 3.))); c = mix(c, vec3(.15, .156, .17), worn_ * .5); if (is_ != 12.) c *= mix(1., .34, smoothstep(1.72, 2.12, o.x));
  rough = clamp((is_ == 4. ? .3 : blue_ ? .36 : .46) + (t1 - .5) * .07 * A + (grime - .5) * .4 - worn_ * .1, .2, .9); f = normalize(f + (vec3(t1, t2, fract(t1 * 7.)) - .5) * vec3(.022 * A)); c *= dim_ * pale; own = c * vec3(.10, .14, .21) * pale;
  if (is_ == 2. || decks_) { bool row_ = is_ == 2.; vec2 cell_ = spot_.xy / (row_ ? vec2(3.6, 5.) : vec2(4.6, 8.2)), at_ = fract(cell_) - .5, id_ = floor(cell_); float each_ = 1. - smoothstep(1.8, 5., wide_), bay_ = 1. - (row_ ? smoothstep(6., 26., wide_) : smoothstep(2.2, 9., wide_)), soft_ = wide_ * .12, pane = smoothstep(.36 + soft_, .36 - soft_, abs(at_.x)) * (row_ ? 1. : smoothstep(.17 + soft_, .17 - soft_, abs(at_.y))), on_ = step(.3, dice(vec3(id_, luck_ * 91.)));
    float some_ = row_ ? step(.3, dice(vec3(floor(id_.x / 9.), luck_ * 57., 4.))) : step(.5, dice(vec3(floor(id_.x / 17.), id_.y, luck_ * 57.))) * step(.42, dice(vec3(floor(id_.y / 5.), floor(id_.x / 60.), luck_ * 31.))), much_ = mix(row_ ? .49 : .11, mix(.7, on_, each_) * some_, bay_) * mix(row_ ? .6 : .12, pane, each_); if (row_) { c = vec3(.012); rough = .2; }
    own += mix(vec3(.72, .87, 1.), vec3(.22, .56, 1.), step(.72, fract(luck_ * 5.3))) * much_ * (.55 + .8 * mix(.5, dice(vec3(id_, luck_ * 13.)), each_)) * 1.7; }
  if (is_ == 3.) { float run_ = wave(vec3(spot_.x / 60. - seconds * 1.6, luck_ * 7., 1.)); own = vec3(.12, .56, 1.5) * (.05 + charge * (.65 + .8 * run_)); c = vec3(.03); }
  if (is_ == 5.) own = vec3(.2, .7, 1.6) * (.55 + .3 * wave(vec3(spot_.xy / 26., seconds * 2.)));
  if (is_ == 9.) own = mix(vec3(.008, .10, .42), vec3(.10, .52, 1.4), smoothstep(.35, .85, cloudy(vec3(spot_.xy / 60., seconds * .3 + luck_ * 9.), 3))) * .75; 
  // (The wall of a nozzle glows by how deep it is, in streaks where the fire has licked it; at the bottom the fire itself, torn and never the same.)
  if (is_ == 12.) { float lick_ = wave(vec3(k.x / 16., k.y / 150. - seconds * .5, luck_ * 7.)), hot_ = clamp(dim_ * (1.05 + .9 * (lick_ - .5)) - .1, 0., 1.4); c = vec3(.03, .027, .026) * (.6 + .8 * grime); own = (vec3(.04, .36, 1.4) * hot_ * hot_ + vec3(.45, .85, 1.1) * pow(max(0., hot_ - .55), 2.) * 2.4) * (.7 + .5 * t2); }
  if (is_ == 13.) { vec2 at_ = spot_.xy / 1000.; float far_ = length(at_) * 9., churn_ = cloudy(vec3(spot_.xy / 34., seconds * 1.7 + luck_ * 9.), 4) + .35 * (wave(vec3(spot_.xy / 9., seconds * 4.)) - .5), fire_ = smoothstep(.28, .82, churn_ + .22 - far_ * .05); own = mix(vec3(.006, .10, .42), mix(vec3(.14, .72, 1.9), vec3(1.4, 2., 2.4), smoothstep(.6, 1., fire_)), fire_) * (.35 + fire_); }
  shade = min(1., dim_ * 1.3); }`;
/** The material for what a forge makes. `more`, `head`, `uniforms`: GLSL the weapon adds to its light; it needs `charge`. `pale`: how much lighter it is painted (small on a map, it must still stand out). */
export const armour = ({ decks: _, ...all }, { pale = 1, more = "", head = "", uniforms = {} } = {}) => {
  const m = hull(all, { rough: 0.45, metal: 0.42, seams: 0, grow: "0.", more: `${GRAIN} ${more}`, uniforms: { ...uniforms, pale: { value: pale } } });
  m.vertexShader = m.vertexShader.replace("void main() {", "attribute vec4 spot; varying vec3 spot_; varying float dim_; void main() { spot_ = spot.xyz; dim_ = spot.w;"); m.fragmentShader = m.fragmentShader.replace("void main() {", `varying vec3 spot_; varying float dim_; uniform float pale; ${head} void main() {`); return m;
};

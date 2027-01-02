/*! Open Historia — the Fate Engine's ships: the clay a hull is shaped from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// made/net.js with what a ship of flat plates needs. Everything in metres, the bow at -z, up at y. look.js draws each of the kinds below; the colour is the piece's own, so every people uses the same few.
import { createNet, OF } from "../net.js";
import { hash, mix } from "../noise.js";

/** What a hull is made of, beside OF: `plate` metal in plates (skin: where on it, in metres), `edge` worn bare metal, `stone` painted or grown and dull, `crust` what cracks over a fire (skin: round it and along it in metres, sway: how open it is), `panes` rows of small lit windows on a dark strip (skin: along and up, in metres), `glazed` dark clear glass with a light behind it, `bay` the inside of an open hangar (sway: how near its lamps), `dark` what lies deep, `own` a field in the colour of its side, `pearl` smooth painted metal in large plates. (`glazed` and `bay` are warm behind; `glazed` takes its own colour as far as `sway` says, and a `bay` with `sway` below nothing has cold lamps.) */
export const HULL = Object.freeze({ plate: 30, edge: 31, stone: 32, crust: 33, panes: 34, glazed: 35, bay: 36, dark: 37, own: 38, pearl: 39, light: OF.light });
const sub = (a, b) => a.map((v, k) => v - b[k]), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], between = (a, b, t) => a.map((v, k) => mix(v, b[k], t)), unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const TURN = Math.PI * 2;

/** `fine`: 1 near, 0.4 farther, 0.12 far: small things are left out, round ones get fewer sides. */
export const createShipClay = (fine = 1) => {
  const n = createNet(), less = (many, least = 3) => Math.max(least, Math.round(many * Math.min(1, fine * 1.25)));
  /** A flat piece with three or more corners, seen from the side away from `from`. Its seams follow the ship: along it, and up or across. */
  const face = (corners, hue, kind, from, { sway = 0, skin = null } = {}) => {
    let way = [0, 0, 0]; for (let k = 2; k < corners.length; k += 1) { const c = cross(sub(corners[k - 1], corners[0]), sub(corners[k], corners[0])); way = way.map((v, i) => v + c[i]); } const l = Math.hypot(...way); if (l < 1e-6) return;
    way = way.map((v) => v / l); const mid = corners.reduce((sum, p) => sum.map((v, k) => v + p[k] / corners.length), [0, 0, 0]), turned = dot(way, sub(mid, from)) < 0; if (turned) way = way.map((v) => -v);
    const on = skin || (Math.abs(way[2]) > 0.75 ? (p) => [p[0], p[1]] : Math.abs(way[1]) > 0.75 ? (p) => [p[2], p[0]] : (p) => [p[2], p[1]]);
    // (Three corners and a fan from the first: a sheet of one square each, its two last corners one where it is a triangle.)
    for (let k = 1; k + 1 < corners.length; k += corners.length - k > 2 ? 2 : 1) { const a = corners[0], b = corners[k], c = corners[k + 1], d = corners[k + 2] || c; n.sheet((u, v) => between(between(a, d, u), between(b, c, u), v), 1, 1, hue, kind, { face: () => way, skin: (u, v) => on(between(between(a, d, u), between(b, c, u), v)), sway: () => sway, flip: !turned }); }
  };
  const bar = (a, b, r, hue, kind = HULL.edge, sides = 4) => { const long = Math.hypot(...sub(b, a)); n.bar(a, b, r, r, sides, hue, kind, { skin: (u, v) => [v * long, u * r * 6] }); };
  const line = (points, r, hue, { closed = false, kind = HULL.edge, over = 0.2 } = {}) => { if (fine < over) return; for (let k = 0; k + (closed ? 0 : 1) < points.length; k += 1) bar(points[k], points[(k + 1) % points.length], r, hue, kind); };
  const clay = {
    fine, net: n, face, bar, line, less,
    /** A body along the ship: `rows` [{ z, at: [[x, y], …] }], each with the same corners in the same order. `rims`: corners whose edge is bare metal, `ends`: that round its two ends, `r` how thick. */
    body(rows, hue, kind = HULL.plate, { rims = [], ends = [false, false], r = 0.8, rim = "#8a5a30", caps = [true, true], over = 0.2 } = {}) {
      const at = (row, k) => { const [x, y] = row.at[k % row.at.length]; return [x, y, row.z + (row.at[k % row.at.length][2] || 0)]; }, mid = (row) => { const s = [0, 0, row.z]; for (const [x, y] of row.at) { s[0] += x / row.at.length; s[1] += y / row.at.length; } return s; };
      for (let j = 0; j + 1 < rows.length; j += 1) { const from = between(mid(rows[j]), mid(rows[j + 1]), 0.5); for (let k = 0; k < rows[j].at.length; k += 1) face([at(rows[j], k), at(rows[j + 1], k), at(rows[j + 1], k + 1), at(rows[j], k + 1)], hue, kind, from); }
      [0, rows.length - 1].forEach((j, e) => { const ring = rows[j].at.map((_, k) => at(rows[j], k)); if (caps[e]) face(ring, hue, kind, between(mid(rows[0]), mid(rows.at(-1)), 0.5)); if (ends[e]) line(ring, r, rim, { closed: true, over }); });
      for (const k of rims) line(rows.map((row) => at(row, k)), r, rim, { over }); return clay;
    },
    /** A block with its long edges cut off: middle, size, `cut` in metres; `slim`: how much narrower and lower its front end is, `back` the same behind. */
    block([x, y, z], [w, h, d], hue, { kind = HULL.plate, cut = Math.min(w, h) * 0.18, slim = 0, back = 0, rims = false, ends = [false, false], r = 0.35, rim = "#8a5a30", over = 0.2 } = {}) {
      const ring = (k) => { const a = (w / 2) * (1 - k), b = (h / 2) * (1 - k), c = cut * (1 - k); return [[a, b - c], [a - c, b], [c - a, b], [-a, b - c], [-a, c - b], [c - a, -b], [a - c, -b], [a, c - b]].map(([p, q]) => [x + p, y + q]); }, tip = Math.min(d * 0.25, Math.max(w, h) * 0.5);
      return clay.body([{ z: z - d / 2, at: ring(slim) }, ...(slim ? [{ z: z - d / 2 + tip, at: ring(0) }] : []), ...(back ? [{ z: z + d / 2 - tip, at: ring(0) }] : []), { z: z + d / 2, at: ring(back) }], hue, kind, { rims: rims ? [0, 1, 2, 3] : [], ends, r, rim, over });
    },
    /** The same on both sides of the ship. */
    both(draw) { for (const s of [1, -1]) draw(s); return clay; },
    /** An armour plate that stands on the side `s`: its outline [[z, y], …] as one sees it from there, `out(z, y)`: how far from the middle of the ship it lies, `deep`: how thick it is. */
    armour(s, outline, out, deep, hue, { kind = HULL.plate, r = 0.8, rim = "#8a5a30", over = 0 } = {}) {
      const top = outline.map(([z, y]) => [s * out(z, y), y, z]), low = outline.map(([z, y]) => [s * (out(z, y) - deep), y, z]), mid = top.concat(low).reduce((sum, p) => sum.map((v, k) => v + p[k] / (top.length * 2)), [0, 0, 0]);
      face(top, hue, kind, mid); for (let k = 0; k < top.length; k += 1) { const m = (k + 1) % top.length; face([top[k], top[m], low[m], low[k]], hue, kind, mid); } if (r) line(top, r, rim, { closed: true, over }); return clay;
    },
    /** A strip of windows on the side `s`, `x` from the middle, leaning in by `lean`. */
    panes(s, x, y, z0, z1, high, hue = "#ffa04a", lean = 0) { if (fine < 0.1) return clay; const from = [s * (x - 9), y, (z0 + z1) / 2]; face([[s * x, y, z0], [s * x, y, z1], [s * (x - lean), y + high, z1], [s * (x - lean), y + high, z0]], hue, HULL.panes, from, { skin: (p) => [p[2], p[1] - y] }); return clay; },
    /** The same across the ship, looking ahead. */
    panesAhead(x0, x1, y, z, high, hue = "#ffa04a") { if (fine < 0.1) return clay; face([[x0, y, z], [x1, y, z], [x1, y + high, z], [x0, y + high, z]], hue, HULL.panes, [0, y, z + 9], { skin: (p) => [p[0], p[1] - y] }); return clay; },
    /** Small works strewn over a wall: `many` blocks between `z` and `y` on the side `s` at `out(z, y)`. Always the same for a `seed`. */
    works(s, many, [z0, z1], [y0, y1], out, hue, seed, { size = 1, deep = 1 } = {}) {
      if (fine < 0.3) return clay; for (let k = 0; k < many * (fine < 0.9 ? 0.45 : 1); k += 1) { const a = hash(k, seed, 1), b = hash(k, seed, 2), c = hash(k, seed, 3), d = (2 + 7 * hash(k, seed, 4) ** 2) * size, h = (1.2 + 2.6 * c) * size, z = mix(z0 + d / 2, z1 - d / 2, a), y = mix(y0 + h / 2, y1 - h / 2, b), w = (0.8 + 1.7 * hash(k, seed, 5)) * deep; clay.block([s * (out(z, y) + w * 0.25), y, z], [w * 1.5, h, d], hue, { cut: 0.25 * size }); } return clay;
    },
    /** A round thing along the ship: `rings` [[z, r], …] about [x, y]. `grain`: how much finer than a metre what is drawn on it is. */
    round([x, y], rings, sides, hue, kind = HULL.plate, { sway = 0, squash = 1, grain = 1 } = {}) {
      const long = [0]; for (let k = 1; k < rings.length; k += 1) long.push(long[k - 1] + Math.hypot(rings[k][0] - rings[k - 1][0], rings[k][1] - rings[k - 1][1]));
      // (Each stretch by itself, so that its edges stay edges.)
      for (let k = 0; k + 1 < rings.length; k += 1) { const [[z0, r0], [z1, r1]] = [rings[k], rings[k + 1]], dz = z1 - z0, dr = r1 - r0, l = Math.hypot(dz, dr) || 1, many = less(sides, 6); n.sheet((u, v) => { const a = u * TURN, r = mix(r0, r1, v); return [x + Math.cos(a) * r, y + Math.sin(a) * r * squash, mix(z0, z1, v)]; }, many, 1, hue, kind, { face: (u) => unit([Math.cos(u * TURN) * (dz / l), Math.sin(u * TURN) * (dz / l), -dr / l]), skin: (u, v) => [u * TURN * Math.max(r0, r1) * grain, (long[k] + v * l) * grain], sway: () => sway, flip: false }); } return clay;
    },
    /** A bent sheet with two sides and bare edges: `at(u, v)`, `thick` metres. */
    shell(at, nu, nv, thick, hue, { kind = HULL.plate, r = 0.5, rim = "#8a5a30" } = {}) {
      const e = 1e-3, way = (u, v) => { const s = sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), t = sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e))); return unit(cross(s, t)); }, a = less(nu, 3), b = less(nv, 2), long = Math.hypot(...sub(at(0.5, 1), at(0.5, 0))), wide = Math.hypot(...sub(at(1, 0.3), at(0, 0.3)));
      for (const s of [1, -1]) n.sheet((u, v) => { const w = way(u, v); return at(u, v).map((c, k) => c + w[k] * s * thick * 0.5); }, a, b, hue, kind, { face: (u, v) => way(u, v).map((c) => c * s), skin: (u, v) => [v * long, u * wide], flip: s < 0 });
      const rimOf = (on, many) => { const m = less(many, 2); for (let k = 0; k < m; k += 1) bar(on(k / m), on((k + 1) / m), r + thick * 0.5, rim); }; if (fine > 0.1) { rimOf((t) => at(0, t), nv); rimOf((t) => at(1, t), nv); rimOf((t) => at(t, 0), nu); rimOf((t) => at(t, 1), nu); } return clay;
    },
    /** Four slanting strokes, or whatever outlines, painted on a wall: [[z, y], …] each, on the side `s`. */
    mark(s, outlines, out, hue) { for (const one of outlines) face(one.map(([z, y]) => [s * (out(z, y) + 0.12), y, z]), hue, HULL.stone, [0, one[0][1], one[0][0]]); return clay; },
    done: () => n.done(),
  };
  return clay;
};
export { mix };

/*! Open Historia — how the hideout's houses, bridges and machines are put together © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Like walk/shapes.js (the same net of points, for the same material), but everything is put down in a frame of its own: x to the right, y up, z out towards whoever stands before it. `within` sets one
// thing into another: a window into a wall, a wall into a house, a house onto its ledge. Metres.
import { BufferAttribute, BufferGeometry, Color } from "three";
import { atOnce } from "../ground/laidOut.js";

const colours = new Map(), rgb = (hex) => { if (!colours.has(hex)) colours.set(hex, new Color(hex)); return colours.get(hex); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], long = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => { const l = long(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export const createWorks = () => {
  const pos = [], nor = [], tint = [], stuff = [], index = []; let f = { x: 0, y: 0, z: 0, c: 1, s: 0, turn: 0 };
  const put = (x, y, z, nx, ny, nz, c, kind, luck, u, v) => { pos.push(f.x + x * f.c + z * f.s, f.y + y, f.z - x * f.s + z * f.c); nor.push(nx * f.c + nz * f.s, ny, -nx * f.s + nz * f.c); tint.push(c.r, c.g, c.b); stuff.push(kind, luck, u, v); return pos.length / 3 - 1; };
  const make = {
    /** Everything `what` puts down goes into a frame that stands at x, y, z of this one, turned by `turn`. */
    within({ x = 0, y = 0, z = 0, turn = 0 }, what) { const old = f, t = old.turn + turn; f = { x: old.x + x * old.c + z * old.s, y: old.y + y, z: old.z - x * old.s + z * old.c, c: Math.cos(t), s: Math.sin(t), turn: t }; what(make); f = old; return make; },
    /** Where a place of this frame is in the hall. */
    out: (x, y, z) => [f.x + x * f.c + z * f.s, f.y + y, f.z - x * f.s + z * f.c], get turn() { return f.turn; },
    /** Where a place in the hall is in this frame. */
    back: ([x, y, z]) => { const dx = x - f.x, dz = z - f.z; return [dx * f.c - dz * f.s, y - f.y, dx * f.s + dz * f.c]; },
    /** Four corners, seen from where they go round against the clock; `skin`: how far its pattern runs, in metres or parts. */
    quad([a, b, c, d], kind, hex, { luck = 0, both = false, skin = null } = {}) { const n = unit(cross(minus(b, a), minus(d, a))), u = skin ? skin[0] : long(minus(b, a)), v = skin ? skin[1] : long(minus(d, a)), t = rgb(hex), row = (m) => [put(...a, ...m, t, kind, luck, 0, 0), put(...b, ...m, t, kind, luck, u, 0), put(...c, ...m, t, kind, luck, u, v), put(...d, ...m, t, kind, luck, 0, v)]; const i = row(n); index.push(i[0], i[1], i[2], i[0], i[2], i[3]); if (both) { const j = row(n.map((w) => -w)); index.push(j[0], j[2], j[1], j[0], j[3], j[2]); } return make; },
    /** A box: its middle, how wide, high and deep. `foot`: y is its lower side. */
    box(x, y, z, w, h, d, kind, hex, { luck = 0, top = kind, lid = hex, skip = "" } = {}) {
      const a = x - w / 2, b = x + w / 2, c = y, e = y + h, g = z - d / 2, i = z + d / 2, o = { luck };
      if (!skip.includes("f")) make.quad([[a, c, i], [b, c, i], [b, e, i], [a, e, i]], kind, hex, o); if (!skip.includes("b")) make.quad([[b, c, g], [a, c, g], [a, e, g], [b, e, g]], kind, hex, o); if (!skip.includes("r")) make.quad([[b, c, i], [b, c, g], [b, e, g], [b, e, i]], kind, hex, o); if (!skip.includes("l")) make.quad([[a, c, g], [a, c, i], [a, e, i], [a, e, g]], kind, hex, o);
      if (!skip.includes("t")) make.quad([[a, e, i], [b, e, i], [b, e, g], [a, e, g]], top, lid, o); if (!skip.includes("u")) make.quad([[a, c, g], [b, c, g], [b, c, i], [a, c, i]], kind, hex, o); return make;
    },
    /** A bar from a to b: round (`sides`), thinner at its end (`r2`), with or without ends. */
    bar(a, b, r, kind, hex, { sides = 6, r2 = r, ends = false, luck = 0 } = {}) {
      const w = unit(minus(b, a)), l = long(minus(b, a)), p = unit(Math.abs(w[1]) < 0.9 ? cross([0, 1, 0], w) : cross([1, 0, 0], w)), q = cross(w, p), c = rgb(hex); let last = null;
      for (let s = 0; s <= sides; s += 1) { const t = (s / sides) * Math.PI * 2, C = Math.cos(t), S = Math.sin(t), n = [0, 1, 2].map((k) => p[k] * C + q[k] * S), row = [put(a[0] + n[0] * r, a[1] + n[1] * r, a[2] + n[2] * r, ...n, c, kind, luck, t * Math.max(r, r2), 0), put(b[0] + n[0] * r2, b[1] + n[1] * r2, b[2] + n[2] * r2, ...n, c, kind, luck, t * Math.max(r, r2), l)]; if (last) index.push(last[0], row[0], row[1], last[0], row[1], last[1]); last = row; }
      if (ends) for (const [m, way, k] of [[a, -1, r], [b, 1, r2]]) { const first = put(...m, ...w.map((v) => v * way), c, kind, luck, 0, 0); for (let s = 0; s <= sides; s += 1) { const t = (s / sides) * Math.PI * 2 * way; put(...[0, 1, 2].map((j) => m[j] + (p[j] * Math.cos(t) + q[j] * Math.sin(t)) * k), ...w.map((v) => v * way), c, kind, luck, Math.cos(t) * k, Math.sin(t) * k); if (s) index.push(first, first + s, first + s + 1); } } return make;
    },
    /** A square beam from a to b, `h` high and `w` wide. */
    beam(a, b, w, h, kind, hex, { luck = 0 } = {}) { const d = unit(minus(b, a)), p = Math.abs(d[1]) < 0.95 ? unit(cross([0, 1, 0], d)) : [1, 0, 0], q = cross(d, p), at = (e, i, j) => [0, 1, 2].map((k) => e[k] + p[k] * i * w * 0.5 + q[k] * j * h * 0.5), C = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; for (let n = 0; n < 4; n += 1) { const [i, j] = C[n], [k, l] = C[(n + 1) % 4]; make.quad([at(a, i, j), at(a, k, l), at(b, k, l), at(b, i, j)], kind, hex, { luck }); } make.quad([at(b, -1, -1), at(b, 1, -1), at(b, 1, 1), at(b, -1, 1)], kind, hex, { luck }); return make.quad([at(a, -1, 1), at(a, 1, 1), at(a, 1, -1), at(a, -1, -1)], kind, hex, { luck }); },
    /** What a lathe makes: [[y, r], …] from below, standing at x, y, z; `lie` lays it down, its foot to the back and its head to the front ("z") or from left to right ("x"). */
    round(x, y, z, rings, kind, hex, { sides = 12, luck = 0, lie = "", from = 0, part = 1 } = {}) {
      const c = rgb(hex), seat = (r, t, h) => { const a = Math.cos(t) * r, b = Math.sin(t) * r; return lie === "z" ? [a, b, h] : lie === "x" ? [h, a, b] : [b, h, a]; };
      for (let n = 1; n < rings.length; n += 1) { const [y0, r0] = rings[n - 1], [y1, r1] = rings[n], rise = y1 - y0, run = r0 - r1, k = Math.hypot(rise, run) || 1; let last = null; for (let s = 0; s <= sides; s += 1) { const t = (from + (s / sides) * part) * Math.PI * 2, m = seat(rise / k, t, run / k), a = seat(r0, t, y0), b = seat(r1, t, y1), u = t * Math.max(r0, r1), row = [put(x + a[0], y + a[1], z + a[2], ...m, c, kind, luck, u, y0), put(x + b[0], y + b[1], z + b[2], ...m, c, kind, luck, u, y1)]; if (last) index.push(last[0], row[0], row[1], last[0], row[1], last[1]); last = row; } } return make;
    },
    ball(x, y, z, r, kind, hex, { sides = 10, high = 6, luck = 0, flat = 1 } = {}) { return make.round(x, y, z, Array.from({ length: high + 1 }, (_, n) => { const a = (n / high - 0.5) * Math.PI; return [Math.sin(a) * r * flat, Math.max(0.0001, Math.cos(a) * r)]; }), kind, hex, { sides, luck }); },
    /** A cloth or a bent plate: `at(u, v)`, seen from both sides. */
    cloth(at, nu, nv, kind, hex, { luck = 0, skin = [1, 1] } = {}) { const c = rgb(hex), e = 0.01, rows = []; for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const u = i / nu, v = j / nv; rows.push({ p: at(u, v), n: unit(cross(minus(at(u + e, v), at(u - e, v)), minus(at(u, v + e), at(u, v - e)))), u, v }); } for (const way of [1, -1]) { const ids = rows.map(({ p, n, u, v }) => put(...p, ...n.map((w) => w * way), c, kind, luck, u * skin[0], v * skin[1])), side = nu + 1; for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = j * side + i, b = a + 1, d = a + side, g = d + 1; if (way > 0) index.push(ids[a], ids[b], ids[g], ids[a], ids[g], ids[d]); else index.push(ids[a], ids[g], ids[b], ids[a], ids[d], ids[g]); } } return make; },
    /** A cable or a rope that hangs through. */
    hang(a, b, sag, r, kind, hex, { steps = 8, sides = 4 } = {}) { let last = a; for (let n = 1; n <= steps; n += 1) { const t = n / steps, p = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t - (k === 1 ? sag * 4 * t * (1 - t) : 0)); make.bar(last, p, r, kind, hex, { sides }); last = p; } return make; },
    get many() { return index.length / 3; },
    done: () => atOnce(make.finish()),
    /** The same, a little at a time. */
    *finish() { const g = new BufferGeometry(), set = (name, rows, size) => g.setAttribute(name, new BufferAttribute(new Float32Array(rows), size)); set("position", pos, 3); yield; set("normal", nor, 3); yield; set("tint", tint, 3); yield; set("stuff", stuff, 4); yield; g.setIndex(new BufferAttribute(new Uint32Array(index), 1)); return g; },
  };
  return make;
};

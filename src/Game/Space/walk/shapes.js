/*! Open Historia — the shapes a city is built from, at the size somebody walks through it © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Everything solid goes into one net of points: where, which way it faces, its colour, and what it is made of (`stuff`: [kind, luck, u, v], u and v in metres
// along the wall or floor), so that a whole district is one thing to draw. stuff.js draws each kind. Metres; x east, y up, z south.
import { BufferAttribute, BufferGeometry, Color, ShapeUtils, Vector2 } from "three";

// What a thing is made of: a number stuff.js knows.
export const KIND = Object.freeze({ printed: 0, panel: 1, metal: 2, glass: 3, wall: 4, paving: 5, road: 6, grass: 7, lamp: 8, wood: 9, water: 10, shop: 11, trodden: 12, solar: 13, paint: 14, crop: 15, blue: 16, advert: 17, tinted: 18, sign: 19, cloth: 40, office: 103, darkOffice: 116 });
const colours = new Map(), rgb = (hex) => { if (!colours.has(hex)) colours.set(hex, new Color(hex)); return colours.get(hex); };

/** The corners of a box with rounded edges, seen from above, going round so that the outside is on the same hand all the way: [[x, z], …]. */
export const rounded = (x, z, w, d, r = 0, turn = 0, steps = 4) => {
  const out = [], c = Math.cos(turn), s = Math.sin(turn), put = (px, pz) => out.push([x + px * c - pz * s, z + px * s + pz * c]), k = Math.min(r, w * 0.98, d * 0.98);
  for (const [sx, sz, from] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) { if (k <= 0.01) { put(sx * w, sz * d); continue; } for (let n = 0; n <= steps; n += 1) { const a = (from + n / steps) * (Math.PI / 2); put(sx * (w - k) + Math.cos(a) * k, sz * (d - k) + Math.sin(a) * k); } }
  return out;
};
export const circle = (x, z, r, steps = 32) => Array.from({ length: steps }, (_, n) => { const a = (n / steps) * Math.PI * 2; return [x + Math.cos(a) * r, z + Math.sin(a) * r]; });

export const builder = () => {
  const pos = [], nor = [], tint = [], stuff = [], index = [], holds = [];
  const point = (x, y, z, nx, ny, nz, c, kind, luck, u, v) => { pos.push(x, y, z); nor.push(nx, ny, nz); tint.push(c.r, c.g, c.b); stuff.push(kind, luck, u, v); return pos.length / 3 - 1; };
  const make = {
    /** Walls round `line` from y0 up to y1. Round corners are smooth and sharp ones sharp. `inside`: seen from within. `open`: not closed, and then `whole` is the line nobody can stand inside of. `lift`: so much higher lies what it is made of, for a pane whose storey begins elsewhere. */
    walls(line, y0, y1, kind, hex, { luck = 0, inside = false, open = false, whole = null, lift = 0 } = {}) {
      if (whole) holds.push(whole); else if (!inside && !open && y0 < 0.5 && y1 > 1.9) holds.push(line); const c = rgb(hex), many = line.length, face = (n) => { const [ax, az] = line[n], [bx, bz] = line[(n + 1) % many], l = Math.hypot(bx - ax, bz - az) || 1; return [(bz - az) / l, -(bx - ax) / l, l]; };
      const faces = line.map((_, n) => face(n)), sign = inside ? -1 : 1; let u = 0;
      for (let n = 0; n < many - (open ? 1 : 0); n += 1) {
        const [nx, nz, long] = faces[n], before = faces[(n + many - 1) % many], after = faces[(n + 1) % many], soft = (o) => { if (o[0] * nx + o[1] * nz < 0.75) return [nx * sign, nz * sign]; const x = o[0] + nx, z = o[1] + nz, l = Math.hypot(x, z); return [(x / l) * sign, (z / l) * sign]; };
        const [ax, az] = line[n], [bx, bz] = line[(n + 1) % many], [p, q] = [soft(before), soft(after)];
        // (u runs the way cross(up, out) does, as the rooms behind the windows are worked out by.)
        const a = point(ax, y0, az, p[0], 0, p[1], c, kind, luck, -u * sign, y0 + lift), b = point(bx, y0, bz, q[0], 0, q[1], c, kind, luck, -(u + long) * sign, y0 + lift), e = point(bx, y1, bz, q[0], 0, q[1], c, kind, luck, -(u + long) * sign, y1 + lift), f = point(ax, y1, az, p[0], 0, p[1], c, kind, luck, -u * sign, y1 + lift);
        if (inside) index.push(a, b, e, a, e, f); else index.push(a, e, b, a, f, e); u += long;
      }
      return make;
    },
    /** A flat top (or a ceiling, `down`) inside `line`, which must bulge everywhere. */
    flat(line, y, kind, hex, { luck = 0, down = false } = {}) {
      const c = rgb(hex), first = pos.length / 3; for (const [x, z] of line) point(x, y, z, 0, down ? -1 : 1, 0, c, kind, luck, x, z);
      for (let n = 1; n < line.length - 1; n += 1) { if (down) index.push(first, first + n, first + n + 1); else index.push(first, first + n + 1, first + n); } return make;
    },
    /** The same inside a line of any shape. */
    lid(line, y, kind, hex, { luck = 0, down = false } = {}) {
      const c = rgb(hex), first = pos.length / 3; for (const [x, z] of line) point(x, y, z, 0, down ? -1 : 1, 0, c, kind, luck, x, z);
      for (const [a, b, d] of ShapeUtils.triangulateShape(line.map(([x, z]) => new Vector2(x, z)), [])) { const [p, q, r] = [line[a], line[b], line[d]], up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0; if (up !== down) index.push(first + a, first + b, first + d); else index.push(first + a, first + d, first + b); } return make;
    },
    block(line, y0, y1, kind, hex, { luck = 0, top = kind, lid = hex, under = false } = {}) { make.walls(line, y0, y1, kind, hex, { luck }).flat(line, y1, top, lid, { luck }); if (under) make.flat(line, y0, kind, hex, { luck, down: true }); return make; },
    box(x, z, w, d, y0, y1, kind, hex, { turn = 0, r = 0, ...more } = {}) { return make.block(rounded(x, z, w, d, r, turn), y0, y1, kind, hex, { under: y0 > 0.02, ...more }); },
    /** The band between two lines of as many corners, lying flat. */
    band(outer, inner, y, kind, hex, { luck = 0 } = {}) { const c = rgb(hex), many = outer.length; for (let n = 0; n < many; n += 1) { const m = (n + 1) % many, i = [outer[n], outer[m], inner[m], inner[n]].map(([x, z]) => point(x, y, z, 0, 1, 0, c, kind, luck, x, z)); index.push(i[0], i[2], i[1], i[0], i[3], i[2]); } return make; },
    /** A round thing whose width goes with its height: [[y, r], …]. */
    lathe(x, z, rings, kind, hex, { sides = 20, luck = 0, wide = 1 } = {}) {
      const c = rgb(hex); for (let n = 1; n < rings.length; n += 1) { const [y0, r0] = rings[n - 1], [y1, r1] = rings[n], rise = y1 - y0, run = r0 - r1, k = Math.hypot(rise, run) || 1; let last = null; for (let s = 0; s <= sides; s += 1) { const t = (s / sides) * Math.PI * 2, cx = Math.cos(t), sz = Math.sin(t), row = [point(x + cx * r0 * wide, y0, z + sz * r0, (cx * rise) / k, run / k, (sz * rise) / k, c, kind, luck, -t * Math.max(r0, r1), y0), point(x + cx * r1 * wide, y1, z + sz * r1, (cx * rise) / k, run / k, (sz * rise) / k, c, kind, luck, -t * Math.max(r0, r1), y1)]; if (last) index.push(last[0], last[1], row[1], last[0], row[1], row[0]); last = row; } }
      return make;
    },
    /** A round bar from one point to another. */
    bar(a, b, r, kind, hex, { sides = 6, r2 = r } = {}) {
      const c = rgb(hex), d = b.map((v, n) => v - a[n]), long = Math.hypot(...d) || 1, w = d.map((v) => v / long), side = Math.abs(w[1]) < 0.9 ? [w[2], 0, -w[0]] : [1, 0, 0], l = Math.hypot(...side), p = side.map((v) => v / l), q = [w[1] * p[2] - w[2] * p[1], w[2] * p[0] - w[0] * p[2], w[0] * p[1] - w[1] * p[0]]; let last = null;
      for (let s = 0; s <= sides; s += 1) { const t = (s / sides) * Math.PI * 2, n = p.map((v, k) => v * Math.cos(t) + q[k] * Math.sin(t)), row = [point(...a.map((v, k) => v + n[k] * r), ...n, c, kind, 0, t * r, 0), point(...b.map((v, k) => v + n[k] * r2), ...n, c, kind, 0, t * r, long)]; if (last) index.push(last[0], row[1], last[1], last[0], row[0], row[1]); last = row; }
      return make;
    },
    /** Four corners in space, facing the way they turn. `on`: where each lies on the surface it is a piece of, so that several show one surface. */
    quad(corners, kind, hex, { luck = 0, both = false, on = null } = {}) {
      const c = rgb(hex), [a, b, , d] = corners, u = b.map((v, n) => v - a[n]), v = d.map((w, n) => w - a[n]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, U = Math.hypot(...u), W = Math.hypot(...v);
      for (const s of both ? [1, -1] : [1]) { const i = corners.map((p, k) => point(...p, ...n.map((w) => (w / l) * s), c, kind, luck, on ? on[k][0] : k === 1 || k === 2 ? U : 0, on ? on[k][1] : k > 1 ? W : 0)); if (s > 0) index.push(i[0], i[1], i[2], i[0], i[2], i[3]); else index.push(i[0], i[2], i[1], i[0], i[3], i[2]); } return make;
    },
    /** Three corners with a normal each, as they come out of a file; u and v are where they lie, seen from the side they look to most. */
    tri(corners, normals, kind, hex, luck = 0) { const c = rgb(hex), i = corners.map((p, k) => { const [nx, ny, nz] = normals[k], x = Math.abs(nx), y = Math.abs(ny), z = Math.abs(nz), l = Math.hypot(nx, ny, nz) || 1; return point(...p, nx / l, ny / l, nz / l, c, kind, luck, x > y && x > z ? p[2] : p[0], y > x && y > z ? p[2] : p[1]); }); index.push(...i); return make; },
    /** A lit picture without words on four corners (bottom left, bottom right, top right, top left, as one stands before it): `picture` 0 to 5, stuff.js draws them. */
    advert(corners, picture, hex) { const c = rgb(hex), [a, b, , d] = corners, u = b.map((v, n) => v - a[n]), v = d.map((w, n) => w - a[n]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1, tall = Math.hypot(...v) / Math.hypot(...u), i = corners.map((p, k) => point(...p, ...n.map((w) => w / l), c, KIND.advert, picture + Math.min(0.99, tall / 16), k === 1 || k === 2 ? 1 : 0, k > 1 ? tall : 0)); index.push(i[0], i[1], i[2], i[0], i[2], i[3]); return make; },
    /** A bent sheet: `at(u, v)` gives a point, u and v from 0 to 1. `skin(u, v)`: its two numbers for stuff.js. `thick`: with an inner side that far behind it and an edge all round, `inner` what that is made of. */
    sheet(at, nu, nv, kind, hex, { luck = 0, thick = 0, skin = (u, v) => [u, v], inner = [kind, hex], both = false } = {}) {
      const c = rgb(hex), ci = rgb(inner[1]), rows = [], e = 1e-3; for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const u = i / nu, v = j / nv, p = at(u, v), a = at(Math.max(0, u - e), v), b = at(Math.min(1, u + e), v), d = at(u, Math.max(0, v - e)), f = at(u, Math.min(1, v + e)), s = b.map((w, k) => w - a[k]), t = f.map((w, k) => w - d[k]); let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; const l = Math.hypot(...n); n = l > 1e-9 ? n.map((w) => w / l) : [0, 1, 0]; rows.push({ p, n, q: skin(u, v) }); }
      const side = nu + 1, lay = (back, one, k) => rows.map(({ p, n, q }) => point(...p.map((w, m) => w - n[m] * back), ...n.map((w) => (one ? w : -w)), k === kind && one ? c : ci, one ? kind : inner[0], luck, ...q)), net = (ids, one) => { for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { const a = j * side + i, b = a + 1, d = a + side, f = d + 1; if (one) index.push(ids[a], ids[b], ids[f], ids[a], ids[f], ids[d]); else index.push(ids[a], ids[f], ids[b], ids[a], ids[d], ids[f]); } };
      net(lay(0, true, kind), true); if (thick || both) net(lay(thick, false, inner[0]), false); if (!thick) return make;
      const edge = [...Array.from({ length: nu }, (_, i) => [i + 1, i]), ...Array.from({ length: nv }, (_, j) => [j * side, (j + 1) * side]), ...Array.from({ length: nu }, (_, i) => [nv * side + i, nv * side + i + 1]), ...Array.from({ length: nv }, (_, j) => [(j + 1) * side + nu, j * side + nu])];
      for (const [i, j] of edge) { const a = rows[i], b = rows[j], a2 = a.p.map((w, m) => w - a.n[m] * thick), b2 = b.p.map((w, m) => w - b.n[m] * thick); if (Math.hypot(...a.p.map((w, m) => w - b.p[m])) > 1e-6) make.quad([a.p, b.p, b2, a2], kind, hex, { luck, both: true }); } return make;
    },
    /** Nobody can stand inside of `line`, though nothing is drawn for it. */
    hold(line) { holds.push(line); return make; },
    get many() { return index.length / 3; },
    done() { const g = new BufferGeometry(), put = (name, rows, size) => g.setAttribute(name, new BufferAttribute(Float32Array.from(rows), size)); put("position", pos, 3); put("normal", nor, 3); put("tint", tint, 3); put("stuff", stuff, 4); /** What nobody can stand inside of, seen from above (solid.js). */ g.userData.holds = holds; g.setIndex(pos.length / 3 > 65535 ? new BufferAttribute(Uint32Array.from(index), 1) : new BufferAttribute(Uint16Array.from(index), 1)); return g; },
  };
  return make;
};

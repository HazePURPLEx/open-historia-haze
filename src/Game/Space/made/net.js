/*! Open Historia — made worlds: nets of points with their colours, the clay everything is shaped from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import { BufferAttribute, BufferGeometry } from "three";
import { mix, rgb } from "./noise.js";
import { SKINS, WIDE } from "./skins.js";

// What a point is made of (look.js draws each): plain, window glass, a lamp, leaves, mother of pearl, cloth, plain in the colour of the piece, painted with the people's own art (art.js), cloth woven with it, leaves out of leaves.js, the hull of a great tower with its storeys of windows, light itself, what glows with heat (the first of `skin`: how hot; the second 1: smooth as glass), and ice (how much light goes through it), a thin shell lit from behind (fine.js LITSHELL), a broad smooth leaf (`skin`: where on it, for its veins; 0, 0: none) and cards of small ones, both shining (kitJungle.js), and clear crystal (`skin`: how far up in its own crystal, and its lot).
export const OF = Object.freeze({ plain: 0, glass: 1, lamp: 2, leaf: 3, shell: 4, cloth: 5, own: 6, painted: 7, woven: 8, leaves: 9, hull: 10, light: 11, ember: 12, ice: 13, paved: 14, metal: 15, water: 16, litshell: 17, sheen: 18, sheens: 19, gem: 20 });
const known = new Map(), hue_ = (hex) => { if (!known.has(hex)) known.set(hex, rgb(hex)); return known.get(hex); };
/** Colours along a line: blend([[0, "#…"], [1, "#…"]]) gives (t) => [r, g, b]. */
export const blend = (rows) => { const all = rows.map(([t, hex, k = 1]) => [t, hue_(hex).map((v) => v * k)]); return (t) => { let n = 1; while (n < all.length - 1 && t > all[n][0]) n += 1; const [a, p] = all[n - 1], [b, q] = all[n], k = Math.max(0, Math.min(1, (t - a) / (b - a || 1))); return p.map((v, i) => mix(v, q[i], k)); }; };

export const createNet = () => {
  const pos = [], nor = [], tint = [], stuff = [], index = [], laid = [], skins = []; let as = null, faint = 0;
  const point = (p, n, c, kind, u, v, sway, lay) => { laid.push(...lay.slice(0, 4)); skins.push(lay[4], lay[5]); pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); tint.push(c[0], c[1], c[2]); stuff.push(kind, u, v, sway); return pos.length / 3 - 1; };
  // What a sheet is covered with: what was said last (`as`), or what its kind is made of. How often the picture lies on it each way goes with how long it is; where its two ends meet, whole times.
  const layOf = (at, kind) => {
    const skin = kind === OF.shell || kind === OF.litshell || kind === OF.painted ? "plaster" : kind === OF.cloth || kind === OF.woven ? "cloth" : kind === OF.plain || kind === OF.own || kind === OF.ice ? as : null; if (!skin) return () => [0, 0, 0, 0, -1, 0];
    const far = (tell) => { let sum = 0, up = 0, last = tell(0); for (let n = 1; n <= 10; n += 1) { const p = tell(n / 10); sum += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]); up += Math.abs(p[1] - last[1]); last = p; } return [sum, up / (sum || 1)]; }, [wide] = [0.2, 0.5, 0.8].map((v) => far((u) => at(u, v))).sort((a, b) => b[0] - a[0])[0], [tall, up] = far((v) => at(0.31, v)), a = at(0, 0.5), b = at(1, 0.5), meets = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 1e-3, own = WIDE[skin];
    return (u, v) => [u, v, (meets ? -1 : 1) * (wide / own), tall / own, SKINS.indexOf(skin) + (skin === as ? faint : kind === OF.shell || kind === OF.litshell ? 0.25 : 0), up];
  };
  // A line of light: each of its points knows how far it lies from the middle of the line, so that look.js can keep it a point of the screen wide however far off it is. (`laid` is free: light is covered with nothing. Its last number: 1 and 3 on the two edges of a flat line, 0.75 round a bar.)
  const thin = (at, nu, nv, first) => {
    const long = (tell) => { let sum = 0, last = tell(0); for (let n = 1; n <= 12; n += 1) { const p = tell(n / 12); sum += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]); last = p; } return sum; }, u_ = long((t) => at(t, 0.5)), v_ = long((t) => at(0.5, t)); if (Math.min(u_, v_) > 0.25 * Math.max(u_, v_)) return;
    const middle = (tell) => { const sum = [0, 0, 0]; for (let n = 0; n < 8; n += 1) tell((n + 0.5) / 8).forEach((c, k) => { sum[k] += c / 8; }); return sum; }, across = u_ < v_, ends = across ? [at(0, 0.5), at(1, 0.5)] : [at(0.5, 0), at(0.5, 1)], round = Math.hypot(...ends[0].map((c, k) => c - ends[1][k])) < 1e-4, mids = Array.from({ length: (across ? nv : nu) + 1 }, (_, n) => middle((t) => (across ? at(t, n / nv) : at(n / nu, t))));
    for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) { const k = first + j * (nu + 1) + i, mid = mids[across ? j : i]; laid[k * 4] = pos[k * 3] - mid[0]; laid[k * 4 + 1] = pos[k * 3 + 1] - mid[1]; laid[k * 4 + 2] = pos[k * 3 + 2] - mid[2]; laid[k * 4 + 3] = (across ? nu : nv) === 1 && !round ? 1 + 2 * (across ? i : j) : 0.75; }
  };
  const net = {
    /** What the next plain sheets are made of: a name of SKINS, or null for bare; `light`: only a breath of it, as on paint. */
    as(skin, light = false) { as = skin; faint = light ? 0.25 : 0; return net; },
    /** A bent sheet: at(u, v) gives a point, u and v from 0 to 1. `hue`: a colour, or (u, v) => [r, g, b]; `sway(u, v)`: how much the wind moves it; `skin(u, v)`: two numbers for the look. `face(u, v)`: where it faces, if not as it lies; `cut(u, v)`: whether it has a hole there; `metres(u, v)`: where on the rock (or what `as` says) a point lies, in metres, for a sheet that is wide at one end and narrow at the other: else its picture is drawn out; `white`: of OF.light, no lamp but a white wall that throws light back: by day it is bright too. */
    sheet(at, nu, nv, hue, kind = OF.plain, { sway = null, skin = null, flip = false, face = null, cut = null, metres = null, white = false } = {}) {
      if (white) skin = () => [0, 1.7]; const dye = typeof hue === "string" ? () => hue_(hue) : Array.isArray(hue) ? () => hue : hue, first = pos.length / 3, e = 1e-3, even = layOf(at, kind), lay = metres && as && (kind === OF.plain || kind === OF.own) ? (u, v) => { const [a, b] = metres(u, v), own = WIDE[as]; return [a / own, b / own, 1, 1, SKINS.indexOf(as) + faint, 0]; } : even;
      for (let j = 0; j <= nv; j += 1) for (let i = 0; i <= nu; i += 1) {
        const u = i / nu, v = j / nv, p = at(u, v), a = at(Math.min(1, u + e), v), b = at(Math.max(0, u - e), v), c = at(u, Math.min(1, v + e)), d = at(u, Math.max(0, v - e)), s = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], t = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; let n = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]], l = Math.hypot(...n);
        if (l < 1e-12) { n = [0, v > 0.5 ? 1 : -1, 0]; l = 1; } const k = (flip ? -1 : 1) / l; point(p, face ? face(u, v) : [n[0] * k, n[1] * k, n[2] * k], dye(u, v), kind, skin ? skin(u, v)[0] : u, skin ? skin(u, v)[1] : v, sway ? sway(u, v) : 0, lay(u, v));
      }
      if (kind === OF.light && !white) thin(at, nu, nv, first);
      const row = nu + 1; for (let j = 0; j < nv; j += 1) for (let i = 0; i < nu; i += 1) { if (cut?.((i + 0.5) / nu, (j + 0.5) / nv)) continue; const a = first + j * row + i, b = a + 1, c = a + row, d = c + 1; if (flip) index.push(a, c, b, b, c, d); else index.push(a, b, c, b, d, c); }
      return net;
    },
    /** Points and triangles as they are, for what is no bent sheet (coasts, a ready animal): each point with where it faces and its colour. Of OF.light it is a white wall that throws light back (as `white` above). */
    mesh(points, faces, hues, tris, kind = OF.light) { const first = pos.length / 3; points.forEach((p, n) => point(p, faces[n], hues[n], kind, 0, kind === OF.light ? 1.7 : 0, 0, [0, 0, 0, 0, -1, 0])); for (const n of tris) index.push(first + n); return net; },
    /** A round thing whose width goes with its height: [[y, r], …]. */
    lathe(rings, sides, hue, kind = OF.plain, { x = 0, z = 0, ruffle = null, ...more } = {}) {
      const long = [0]; for (let n = 1; n < rings.length; n += 1) long.push(long[n - 1] + Math.hypot(rings[n][0] - rings[n - 1][0], rings[n][1] - rings[n - 1][1])); const all = long.at(-1) || 1;
      const on = (v) => { const t = v * (rings.length - 1), n = Math.min(rings.length - 2, Math.floor(t)), k = t - n; return [mix(rings[n][0], rings[n + 1][0], k), mix(rings[n][1], rings[n + 1][1], k)]; };
      void all; return net.sheet((u, v) => { const [y, r] = on(v), a = -u * Math.PI * 2, k = ruffle ? ruffle(a, v) : 1; return [x + Math.cos(a) * r * k, y, z + Math.sin(a) * r * k]; }, sides, rings.length - 1, hue, kind, more);
    },
    bar(a, b, r, r2, sides, hue, kind = OF.plain, more = {}) {
      const d = b.map((v, n) => v - a[n]), l = Math.hypot(...d) || 1, w = d.map((v) => v / l), s = Math.abs(w[1]) < 0.9 ? [w[2], 0, -w[0]] : [1, 0, 0], m = Math.hypot(...s), p = s.map((v) => v / m), q = [w[1] * p[2] - w[2] * p[1], w[2] * p[0] - w[0] * p[2], w[0] * p[1] - w[1] * p[0]];
      return net.sheet((u, v) => { const t = u * Math.PI * 2, k = mix(r, r2, v); return a.map((c, n) => c + d[n] * v + (p[n] * Math.cos(t) + q[n] * Math.sin(t)) * k); }, sides, 1, hue, kind, more);
    },
    /** A hewn block with worn edges: `at(a, b, c)` gives a point of it, each from 0 to 1 (however bent: a stone of an arch, a slab of a round floor). `long`: its three lengths in metres, `worn`: how broad its edges are, `hue`: (point, way it faces) => [r, g, b]. */
    block(at, long, worn, hue, kind = OF.plain) {
      const e = long.map((l) => Math.min(0.24, worn / l)), first = pos.length / 3, skin = SKINS.indexOf(as), own = as ? WIDE[as] : 1, mid = at(0.5, 0.5, 0.5);
      // (Each corner three times, once for each side it belongs to; between them the worn edge.)
      for (let f = 0; f < 3; f += 1) for (let s = 0; s < 2; s += 1) {
        const p = (f + 1) % 3, q = (f + 2) % 3, on = (b, c) => { const t = [0, 0, 0]; t[f] = s; t[p] = b; t[q] = c; return at(...t); }, m = on(0.5, 0.5), x = on(0.9, 0.5), y = on(0.5, 0.9), d1 = x.map((v, k) => v - m[k]), d2 = y.map((v, k) => v - m[k]); let n = [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]]; const l = Math.hypot(...n) || 1, k = n.reduce((sum, v, i) => sum + v * (m[i] - mid[i]), 0) < 0 ? -1 / l : 1 / l; n = n.map((v) => v * k);
        for (const [b, c] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { const b_ = b ? 1 - e[p] : e[p], c_ = c ? 1 - e[q] : e[q], to = on(b_, c_), out = to.map((v, i) => v - mid[i]), far = Math.hypot(...out) || 1, soft = n.map((v, i) => v + 0.16 * (out[i] / far)), size = Math.hypot(...soft), u = f === 1 ? to[0] : Math.abs(n[0]) > Math.abs(n[2]) ? to[2] : to[0], v = f === 1 ? to[2] : to[1]; point(to, soft.map((c2) => c2 / size), hue(to, n), kind, 0, 0, 0, [u, v, 1 / own, 1 / own, skin, 1]); }
      }
      const id = (f, s, b, c) => first + (f * 2 + s) * 4 + (b ? (c ? 2 : 1) : c ? 3 : 0), quad = (a, b, c, d) => { const P = (n) => [pos[n * 3], pos[n * 3 + 1], pos[n * 3 + 2]], [A, B, C] = [P(a), P(b), P(c)], u = B.map((v, k) => v - A[k]), w = C.map((v, k) => v - A[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], out = n[0] * nor[a * 3] + n[1] * nor[a * 3 + 1] + n[2] * nor[a * 3 + 2] + n[0] * nor[c * 3] + n[1] * nor[c * 3 + 1] + n[2] * nor[c * 3 + 2]; if (out > 0) index.push(a, b, c); else index.push(a, c, b); if (d !== undefined) { if (out > 0) index.push(a, c, d); else index.push(a, d, c); } };
      for (let f = 0; f < 3; f += 1) for (let s = 0; s < 2; s += 1) quad(id(f, s, 0, 0), id(f, s, 1, 0), id(f, s, 1, 1), id(f, s, 0, 1));
      // (Along the axis r the sides f and p meet: f's second number runs along p, p's first along q = r.)
      for (let f = 0; f < 3; f += 1) { const p = (f + 1) % 3; for (let s = 0; s < 2; s += 1) for (let t = 0; t < 2; t += 1) quad(id(f, s, t, 0), id(f, s, t, 1), id(p, t, 1, s), id(p, t, 0, s)); }
      for (let a = 0; a < 2; a += 1) for (let b = 0; b < 2; b += 1) for (let c = 0; c < 2; c += 1) quad(id(0, a, b, c), id(1, b, c, a), id(2, c, a, b));
      return net;
    },
    /** A bar through several points. */
    rope(points, r, sides, hue, kind = OF.plain) { for (let n = 1; n < points.length; n += 1) net.bar(points[n - 1], points[n], r, r, sides, hue, kind); return net; },
    done() {
      const g = new BufferGeometry(), many = pos.length / 3; if (many > 65535) throw new Error(`Too many points: ${many}`);
      g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("normal", new BufferAttribute(new Int8Array(nor.map((v) => Math.round(v * 127))), 3, true)); g.setAttribute("dye", new BufferAttribute(new Uint8Array(tint.map((v) => Math.min(255, Math.round(Math.sqrt(Math.max(0, v)) * 255)))), 3, true)); g.setAttribute("stuff", new BufferAttribute(new Float32Array(stuff), 4)); g.setAttribute("laid", new BufferAttribute(new Float32Array(laid), 4)); g.setAttribute("skin", new BufferAttribute(new Float32Array(skins), 2)); g.setIndex(new BufferAttribute(new Uint16Array(index), 1)); return g;
    },
    get many() { return index.length / 3; },
  };
  return net;
};

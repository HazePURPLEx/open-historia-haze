/*! Open Historia — the ring of docks round the Liss' world: the clay its pieces are shaped from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// made/net.js, with what a piece of a ring needs: a sheet finds out for itself which of its sides is the outer one, round edges, flat lines of light, and `bent`: everything is laid out straight
// (x along the ring, y along its axis, z outward from the middle of its hull) and bent round the planet as it is made.
import { mix } from "../../noise.js";
import { createNet, OF } from "../../net.js";
import { OUT } from "./plan.js";

export const TURN = Math.PI * 2, PEARL = "#efe6d4", CREAM = "#e2d3b8", SHADE = "#b9b2a4", GOLD = "#dba645", SEA = "#12747c", DEEP = "#0d3440", GLOW = "#6fe9e4", AMBER = "#ffc27a", GREEN = "#3f7d3a", WHITE = "#fff3dc";
/** What only the ring is made of, beside OF (look.js draws each): `plates` a hull with its seams (skin: along and across, in mil), `panes` storeys of windows (the same), `ground` terraces with paths and beds (the same), `vault` glass one sees the garden through. */
export const IS = Object.freeze({ ...OF, plates: 20, panes: 21, ground: 22, vault: 23, crystal: 24, haze: 25 });
export const less = (many, fine, least = 3) => Math.max(least, Math.round(many * fine));
const bend = ([x, y, z]) => { const a = x / OUT; return [Math.sin(a) * (OUT + z), y, Math.cos(a) * (OUT + z) - OUT]; };

export const createClay = (fine, { bent = false } = {}) => {
  const n = createNet(), plain = n.sheet, put = bent ? (at) => (u, v) => bend(at(u, v)) : (at) => at;
  n.fine = fine; n.sheet = (at, nu, nv, hue, kind, more) => plain(put(at), nu, nv, hue, kind, more);
  /** `from(v)`: a point on the inner side of the sheet. `rough`: exactly so many squares, whatever the distance. */
  n.skin = (at, nu, nv, hue, kind = IS.plates, { from = () => [0, 0, 0], rough = false, ...more } = {}) => {
    const e = 0.01, [p, a, b, c, d] = [at(0.5, 0.5), at(0.5 + e, 0.5), at(0.5 - e, 0.5), at(0.5, 0.5 + e), at(0.5, 0.5 - e)], s = a.map((v, k) => v - b[k]), t = c.map((v, k) => v - d[k]), m = from(0.5), o = p.map((v, k) => v - m[k]), w = (s[1] * t[2] - s[2] * t[1]) * o[0] + (s[2] * t[0] - s[0] * t[2]) * o[1] + (s[0] * t[1] - s[1] * t[0]) * o[2];
    return n.sheet(at, rough ? nu : less(nu, fine, nu > 1 ? 2 : 1), rough ? nv : less(nv, fine, nv > 1 ? 2 : 1), hue, kind, { ...more, flip: w < 0 });
  };
  /** A round edge along a line of points, `r` thick (or r(v)). */
  n.edge = (line, r, many, hue = GOLD, kind = IS.metal, sides = 6) => n.sheet((u, v) => {
    const p = line(v), a = line(Math.max(0, v - 0.01)), b = line(Math.min(1, v + 0.01)), d = b.map((x, k) => x - a[k]), l = Math.hypot(...d) || 1, w = d.map((x) => x / l), s = Math.abs(w[1]) < 0.9 ? [w[2], 0, -w[0]] : [1, 0, 0], m = Math.hypot(...s) || 1, q = s.map((x) => x / m), t = [w[1] * q[2] - w[2] * q[1], w[2] * q[0] - w[0] * q[2], w[0] * q[1] - w[1] * q[0]], c = u * TURN, k = typeof r === "function" ? r(v) : r;
    return p.map((x, i) => x + (q[i] * Math.cos(c) + t[i] * Math.sin(c)) * k);
  }, less(sides, Math.min(1, fine * 1.6), 3), less(many, fine, many > 1 ? 2 : 1), hue, kind);
  /** A flat line of light along points, `w` wide, lying in the way of `to`. */
  n.lit = (line, w, many, hue = GLOW, to = [0, 1, 0]) => n.sheet((u, v) => { const p = line(v); return p.map((x, k) => x + to[k] * (u - 0.5) * w); }, 1, less(many, fine, many > 1 ? 2 : 1), hue, IS.light);
  return n;
};
export { mix };

/*! Open Historia — how the Hurn shape iron, horn and cloth © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Small makers for ../shapes.js's builder that everything in this folder is put together with. Metres; `low`: for whoever sees it from far.
import { BufferAttribute, BufferGeometry } from "three";
import { hash, mix } from "../../ground/land.js";
import { HOLD_KIND, HUES } from "./look.js";

const { stone, rooms, iron, plate, horn, fire, cloth, paving } = HOLD_KIND, { stone: STONE, dark: DARK, iron: IRON, lacquer: LAC, horn: HORN, fire: FIRE, cloth: CLOTH, bone: BONE } = HUES, TURN = Math.PI * 2;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
export { unit };
/** A smooth line through points that may carry more numbers. */
export const through = (points, many) => { const out = []; for (let n = 0; n < points.length - 1; n += 1) { const [a, b, c, d] = [points[Math.max(0, n - 1)], points[n], points[n + 1], points[Math.min(points.length - 1, n + 2)]]; for (let k = 0; k < many; k += 1) { const t = k / many; out.push(b.map((w, i) => 0.5 * (2 * w + (c[i] - a[i]) * t + (2 * a[i] - 5 * w + 4 * c[i] - d[i]) * t * t + (3 * w - a[i] - 3 * c[i] + d[i]) * t * t * t))); } } out.push([...points.at(-1)]); return out; };
/** A round thing along a line of [x, y, z, how thick]: horns, thorns, posts. `skin` counts its rings by its thickness, so a great horn has great rings. */
export const tube = (b, points, kind, hex, { sides = 8, many = 4, luck = 0, rings = 0, ridge = 0 } = {}) => {
  const line = through(points, many), last = line.length - 1; let side = null; const frames = line.map((p, n) => { const t = unit(sub(line[Math.min(last, n + 1)], line[Math.max(0, n - 1)])); side = side ? unit(sub(side, t.map((v) => v * (side[0] * t[0] + side[1] * t[1] + side[2] * t[2])))) : unit(cross(t, Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])); return [side, cross(t, side)]; });
  let long = 0; const far = line.map((p, n) => (long += n ? Math.hypot(...sub(p, line[n - 1])) : 0)); let turns = 0; const ring = line.map((p, n) => (turns += n ? (far[n] - far[n - 1]) / Math.max(0.05, p[3] * (rings || 1)) : 0));
  const rows = line.map((p, n) => Array.from({ length: sides + 1 }, (_, k) => { const a = (k / sides) * TURN, [s, w] = frames[n], c = Math.cos(a), e = Math.sin(a); const r = p[3] * (1 + ridge * Math.sin(ring[n] * TURN) * (0.35 + 1.1 * hash(Math.floor(ring[n] + 0.25), 3, 361))); return p.slice(0, 3).map((v, m) => v + (s[m] * c + w[m] * e) * r); }));
  return b.sheet((u, v) => { const n = Math.min(last - 1e-6, v * last), i = Math.floor(n), f = n - i, k = Math.min(sides - 1e-6, (1 - u) * sides), j = Math.floor(k), g = k - j; return [0, 1, 2].map((m) => mix(mix(rows[i][j][m], rows[i][j + 1][m], g), mix(rows[i + 1][j][m], rows[i + 1][j + 1][m], g), f)); }, sides, last, kind, hex, { luck, skin: (u, v) => { const n = Math.round(v * last); return [u * TURN * Math.max(0.1, line[0][3]), rings ? ring[n] : far[n]]; } });
};
/** A thorn from `p` that goes up and out along `a`, `long` metres, and curls. */
export const thorn = (b, [x, y, z], a, long, thick, low, { out = 0.45, curl = 0.35, kind = horn, hex = HORN } = {}) => { const dx = Math.sin(a), dz = -Math.cos(a), put = (h, o, r) => [x + dx * o * long, y + h * long, z + dz * o * long, r * thick]; return low ? b.bar([x, y, z], put(1, out - curl * 0.4, 1).slice(0, 3), thick, kind, hex, { sides: 3, r2: thick * 0.1 }) : tube(b, [put(-0.08, 0, 1), put(0.2, out * 0.42, 0.92), put(0.5, out * 0.92, 0.7), put(0.8, out, 0.4), put(1, out - curl, 0.05)], kind, hex, { sides: 7, many: 3, rings: 1.1 }); };

/** Outlines one over the other, joined by level strips: `rings` = [height, outline], each outline of as many corners. Each side of it is a flat wall whose middle is 0 across. */
export const loft = (b, rings, kind, hex, { luck = 0, up = false } = {}) => {
  let along_ = 0; for (let n = 1; n < rings.length; n += 1) { const [y0, lo] = rings[n - 1], [y1, hi] = rings[n], rise = up ? Math.hypot(y1 - y0, lo[0][0] - hi[0][0], lo[0][1] - hi[0][1]) : y1 - y0, v0 = up ? along_ : y0, v1 = v0 + rise; along_ += rise;
    for (let i = 0; i < lo.length; i += 1) { const m = (i + 1) % lo.length, [px, pz] = lo[i], [qx, qz] = lo[m], [sx, sz] = hi[i], [tx, tz] = hi[m], l0 = Math.hypot(px - qx, pz - qz) / 2, l1 = Math.hypot(sx - tx, sz - tz) / 2; b.quad([[qx, y0, qz], [px, y0, pz], [sx, y1, sz], [tx, y1, tz]], kind, hex, { luck, on: [[-l0, v0], [l0, v0], [l1, v1], [-l1, v1]] }); } }
  return b;
};
/** The outline of a tower: a box with its corners cut off. */
export const eight = (x, z, w, d, cut = 0.2) => { const c = Math.min(w, d) * cut; return [[x + w, z + d - c], [x + w - c, z + d], [x - w + c, z + d], [x - w, z + d - c], [x - w, z - d + c], [x - w + c, z - d], [x + w - c, z - d], [x + w, z - d + c]]; };
/** A band of iron lapped over what is below it, its lower edge standing off. */
export const band = (b, x, z, w, d, y, tall, low, luck = 0.7, cut = 0.2) => { const e = (k) => eight(x, z, w + k, d + k, cut); return loft(b, low ? [[y, e(0.34)], [y + tall, e(0.06)]] : [[y - 0.05, e(0.02)], [y, e(0.40)], [y + tall * 0.16, e(0.44)], [y + tall * 0.75, e(0.17)], [y + tall, e(0.05)]], iron, IRON, { luck }); };
/** Where flames stand: { x, y, z, r } of the thing that is being built. */
const flames = [];
/** Begins anew and gives back what stood there. */
export const takeFlames = () => flames.splice(0);
/** Coals in an iron basket on a post. */
export const basket = (b, x, y, z, r, low) => { flames.push([x, y + r * 0.1, z, r]); b.lathe(x, z, low ? [[y - r, r * 0.2], [y, r]] : [[y - r * 1.05, 0.04], [y - r * 0.9, r * 0.45], [y - r * 0.35, r * 0.88], [y, r], [y + 0.05, r * 1.06], [y + 0.05, r * 0.9]], iron, IRON, { sides: low ? 6 : 16, luck: 0.2 }).lathe(x, z, low ? [[y, r * 0.95], [y + r * 0.3, 0.02]] : [[y - 0.02, r * 0.92], [y + r * 0.16, r * 0.70], [y + r * 0.26, r * 0.35], [y + r * 0.28, 0.02]], fire, FIRE, { sides: low ? 5 : 12, luck: 0.8 }); if (!low) for (let n = 0; n < 6; n += 1) { const a = (n / 6) * TURN; thorn(b, [x + Math.sin(a) * r, y - 0.1, z - Math.cos(a) * r], a, r * 1.5, 0.045, false, { out: 0.35, curl: 0.45, kind: iron, hex: IRON }); } return b; };
export const banner = (b, x, y, z, turn, wide, long, luck = 0.3, hex = CLOTH) => { const c = Math.cos(turn), s = Math.sin(turn); return b.sheet((u, v) => { const w = (u - 0.5) * wide, cut = v > 0.86 ? (v - 0.86) * long * (1 - Math.abs(u - 0.5) * 2) * 0.9 : 0, h = v * long - cut, off = 0.10 * Math.sin(u * 11 + v * 5 + luck * 9) * Math.min(1, v * 3); return [x + w * c - off * s, y - h, z + w * s + off * c]; }, 8, 14, cloth, hex, { both: true, luck, skin: (u, v) => [(0.5 - u) * wide * (2.6 / wide), v * long * (2.6 / wide)] }); };
/** Several nets as one. What nobody can stand inside of is kept. */
export const joined = (nets) => {
  const made = new BufferGeometry(), many = nets.reduce((sum, one) => sum + one.attributes.position.count, 0), index = new Uint32Array(nets.reduce((sum, one) => sum + one.index.count, 0)); let o = 0, from = 0; for (const one of nets) { const rows = one.index.array; for (let k = 0; k < rows.length; k += 1) index[o + k] = rows[k] + from; o += rows.length; from += one.attributes.position.count; }
  for (const [name, size] of [["position", 3], ["normal", 3], ["tint", 3], ["stuff", 4]]) { const all = new Float32Array(many * size); let at = 0; for (const one of nets) { all.set(one.attributes[name].array, at); at += one.attributes[name].array.length; } made.setAttribute(name, new BufferAttribute(all, size)); } made.setIndex(new BufferAttribute(index, 1)); made.userData.holds = nets.flatMap((one) => one.userData.holds || []); for (const one of nets) one.dispose(); return made;
};

/*! Open Historia — the Bazaar of Ozhara: the Kessari's station, built in plates of bronze © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The outline is that of a model the owner picked (Neon Citadel Station): a broad dark tower in steps that goes on far below, with a wide wheel round it crowded with houses. The colours are the Kessari's own: dark bronze, brass
// and sand, and orange light. What is a frill in their city (walk/brass) is a collar of scales here. In metres: the axis of the ring along z, up; its middle at 0. Its street, lifts, spokes and harbours are where the wheel's are
// (look.js HARBOURS, wheel.js SPOKES).
import { KESSARI } from "../walk/brass/look.js";
import { bazaarCart, bazaarHall, bazaarMouth, bazaarSeen } from "./bazaarHall.js";
import { bazaarStreet } from "./bazaarStreet.js";
import { armAt, at, band, body, grown, masts, RIGHT, round, stood, TAU } from "./rings.js";
import { createSlabs, little, slabsLit } from "./slabs.js";
import { SPOKES } from "./wheel.js";

const LAMP = [1, 0.6, 0.24], EMBER = [1, 0.42, 0.12], ORANGE = "vec3(1., .47, .14)";
// What its own lamps throw on it: on the roofs of the wheel, under it, round the hub, and up the tower.
const LIGHT = `{ float r_ = length(o.xy); if (what_.w > .5) { float d_ = o.z + 74.; own += c * vec3(1.1, .55, .2) * (d_ < .4 ? .7 : .9 * exp(-d_ * .14)); }
    else if (r_ > 104.) own += c * ${ORANGE} * (1.5 * exp(-abs(o.z - 13.) * .35) + 1.1 * exp(-abs(o.z + 1.) * .3) * smoothstep(126., 131., r_));
    else own += c * ${ORANGE} * (.25 + 1.1 * exp(-abs(o.z - 12.) * .12) + .8 * exp(-abs(o.z + 78.) * .1)); }`;
const how = { light: LIGHT, dim: little(0.7, "vec3(1.25, .62, .22)"), skin: [0.125, 0.074, 0.044], shade: [0.05, 0.031, 0.022], edge: [0.36, 0.215, 0.085], dark: [0.055, 0.036, 0.025], glow: [2.6, 1.08, 0.26], cyan: 0, lit: 76, hue: [1.15, 0.56, 0.2], gold: [0.56, 0.33, 0.095], steel: [0.3, 0.19, 0.09] };
// Scales that lie over each other, as on the roofs of their houses, laid round the axis; one here and there of blue enamel.
const SCALED = (across, size) => `{ vec2 p_ = ${across} / ${size.toFixed(2)}; float d_ = 9.; vec2 id_ = vec2(0.); for (int n = 0; n < 4; n++) { float row_ = ceil((p_.y - 1.) * 2.) + float(n), cx_ = mod(row_, 2.), x_ = p_.x - cx_, at_ = floor(x_ * .5 + .5) * 2., far_ = length(vec2(x_ - at_, p_.y - row_ * .5)); if (far_ < 1.) { d_ = far_; id_ = vec2(at_ + cx_, row_); break; } } float px_ = max(fwidth(p_.x), fwidth(p_.y)), gone_ = smoothstep(.1, .7, min(px_, 2.)), r_ = dice(vec3(id_, 3.)); vec3 one_ = r_ < .07 ? vec3(.018, .105, .24) : r_ < .4 ? vec3(.30, .165, .05) : c * (.7 + .9 * r_); c = mix(mix(one_, vec3(.46, .27, .08), .75 * smoothstep(.8, .92, d_)) * (.6 + .4 * d_), c * 1.25, gone_); rough = .42; } `;
const ROUND = "vec2(atan(o.y, o.x) * max(6., floor(length(o.xy) / 12. + .5) * 12.), length(vec2(o.z, length(o.xy))))";
const SHINGLE = { paint: [0.15, 0.088, 0.05], rough: 0.42, metal: 0.55, plates: 0, seams: 0, more: `${SCALED(ROUND, 1.5)} { float r_ = length(o.xy); own += c * ${ORANGE} * (r_ > 104. ? .55 : .35); } lamps_ = 0.;` };
/** Its harbour (tones.js): walls of sand between ribs of bronze, scales over the roof, orange lamps. */
export const BRONZE = {
  ink: { sign: "#ffdca8", board: "#2a1a12", rule: "#5b3d28", words: "#f3e2c4", bright: "#f2a23c", quiet: "#c2a27c" }, day: [0.3, 0.2, 0.13], post: [2.7, 1.2, 0.34], table: [2.6, 1.05, 0.28], street: bazaarStreet, stuff: KESSARI, hall: bazaarHall, cart: bazaarCart, seen: bazaarSeen, mouth: bazaarMouth,
  wall: "#b98d5e", foot: "#4a3426", dark: "#2a1a12", frame: "#b8893f", rib: "#4a3426", line: "#b8893f", deck: "#8c6e4e", grate: "#6a4d35", end: "#b98d5e", shaft: "#d2b58a", pipes: ["#b8893f", "#a8522a", "#8c6e4e", "#4a3426"],
  pool: [2.35, 1.4, 0.66], fill: [0.42, 0.28, 0.18], soft: 0.8, lit: 0.85, fire: [1, 0.42, 0.1], tint: [1, 0.86, 0.7], lamps: [LAMP, EMBER],
  paints: { mark: { paint: [0.56, 0.33, 0.095], metal: 0.6, seams: 0, plates: 0.1 }, rib: { paint: [0.075, 0.042, 0.026], seams: 0 }, deck: { paint: [0.5, 0.36, 0.22], seams: 0.4, plates: 0.3 }, inside: { paint: [0.45, 0.28, 0.13], seams: 0, plates: 0.1, metal: 0 }, shaft: { paint: [0.6, 0.45, 0.25], seams: 0 }, shade: { paint: [0.06, 0.035, 0.022] }, pipe: { paint: [0.5, 0.31, 0.1] }, strip: { paint: [0.9, 0.5, 0.2], glows: [2.4, 1.15, 0.34] },
    scales: { paint: [0.12, 0.068, 0.038], rough: 0.42, metal: 0.4, plates: 0, seams: 0, glows: [0, 0, 0], more: `${SCALED("vec2(atan(o.y, o.x) * 17., o.z + length(o.xy) * .6)", 0.62)} own += c * vec3(1., .55, .22) * .75;` }, weave: { paint: [0.36, 0.13, 0.05], rough: 0.9, metal: 0, plates: 0.3, seams: 0, more: "own += c * vec3(1., .55, .22) * .7;" } },
};
// (Its rooms have walls of sand and no light but orange.)
const WARM = [["vec3(1., .82, .6)", "vec3(1.2, .66, .28)"], ["vec3(.62, .64, .65)", "vec3(.62, .48, .32)"], ["vec3(1.5) *", "vec3(1.9, 1.05, .4) *"]];
/** For look.js LOOKS. */
export const bronzePaints = () => ({ ...Object.fromEntries(Object.entries(slabsLit(how)).map(([name, one]) => [`slab-${name}`, name === "panes" || name === "glass" ? { ...one, paint: [0.11, 0.066, 0.038], more: WARM.reduce((text, [is, to]) => text.replaceAll(is, to), one.more) } : one])), "slab-sand": slabsLit({ ...how, skin: [0.4, 0.27, 0.15] }).skin, "slab-shingle": SHINGLE });
/** Its parts, as wheel.js gives them. */
export const bronzeParts = () => [0, 1].map((level) => { const b = createSlabs({ seed: 57, fine: !level }), lamps = []; ring(b, lamps); for (const way of SPOKES) spoke(b, way * RIGHT); tower(b, lamps); return { level, turns: false, shapes: b.done(), lamps }; });

const WIDE = { most: [11, 8], bare: 0.05, odd: 0.16, field: 3.4 }, GOLD = { most: [14, 9], bare: 0, odd: 0, gap: 0.02, bevel: 0.12, field: 6, lift: [0.3, 0.32] };
// A house on a flat place: `p`: its foot, with its ways; `w`, `d`: half as wide and as deep; storeys with lit windows, an eave of scales, a brass edge.
const home = (b, foot, [x, y, z], w, d, high, dice) => {
  const p = (s, h, t) => foot.map((v, k) => v + x[k] * s + y[k] * h + z[k] * t), name = dice() < 0.6 ? "sand" : "skin", face = (as, a, c, y0, y1, out, how_) => b.quad(as, [p(a[0], y0, a[1]), p(c[0], y0, c[1]), p(c[0], y1, c[1]), p(a[0], y1, a[1])], { out, ...how_ }), corners = [[w, -d], [w, d], [-w, d], [-w, -d]], outs = [x, z, x.map((v) => -v), z.map((v) => -v)];
  corners.forEach((a, k) => { const c = corners[(k + 1) % 4], l = k % 2 ? w : d; face(name, a, c, 0, high, outs[k]); const m = (v, by) => [v[0] * by, v[1] * by]; if (high > 2.4) { const s = k % 2 ? [[0.8, 1.01], [0.8, 1.01]] : [[1.01, 0.8], [1.01, 0.8]], q = (v) => [v[0] * s[0][0], v[1] * s[0][1]]; void m; face("panes", q(a), q(c), 0.9, high - 0.7, outs[k], { fields: [Math.max(1, Math.round(l * 1.1)), Math.max(1, Math.round((high - 1.6) / 1.9))] }); } });
  const out = 0.55, lid = corners.map(([s, t]) => [s + Math.sign(s) * out, t + Math.sign(t) * out]), top = corners.map(([s, t]) => [s * 0.72, t * 0.72]); lid.forEach((a, k) => { const c = lid[(k + 1) % 4], e = top[k], g = top[(k + 1) % 4]; b.quad("shingle", [p(a[0], high - 0.2, a[1]), p(c[0], high - 0.2, c[1]), p(g[0], high + 1, g[1]), p(e[0], high + 1, e[1])], { out: outs[k].map((v, i) => v + y[i]) }); if (b.fine) b.quad("gold", [p(a[0], high - 0.45, a[1]), p(c[0], high - 0.45, c[1]), p(c[0], high - 0.2, c[1]), p(a[0], high - 0.2, a[1])], { out: outs[k] }); }); b.quad(dice() < 0.25 ? "glow" : "shade", top.map(([s, t]) => p(s, high + 1, t)), { out: y });
  if (b.fine && dice() < 0.3) b.pipe("gold", [p(0, high + 1, 0), p(0, high + 2.6 + 2 * dice(), 0)], 0.09, 5);
};
// A collar of scales round something: `line(by)` gives its corners seen from above, `by` metres further out; it opens upward from `z` (or down, `rise` below 0).
const collar = (b, line, z, reach, rise, ribs) => {
  const long = (pts) => pts.map((v, n) => Math.hypot(pts[(n + 1) % pts.length][0] - v[0], pts[(n + 1) % pts.length][1] - v[1])), along = (pts) => { const l = long(pts), all = l.reduce((sum, v) => sum + v, 0); return (t) => { let d = (t % 1) * all, k = 0; while (d > l[k] && k < l.length - 1) { d -= l[k]; k += 1; } const a = pts[k], c = pts[(k + 1) % pts.length], f = d / (l[k] || 1); return [a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f]; }; };
  const rows = [[0, 0], [0.55, 0.55], [1, 0.8]].map(([out, up]) => [along(line(reach * out)), z + rise * up]), p = (k, t, dip = 0) => { const [x, y] = rows[k][0](t); return [x, y, rows[k][1] - dip]; }, many = b.fine ? ribs * 2 : ribs, up = Math.sign(rise);
  for (let k = 0; k < 2; k += 1) for (let n = 0; n < many; n += 1) { const a = n / many, c = (n + 1) / many, dip = (m) => (b.fine && m % 2 && k ? 0.5 * up : 0), low = (m) => (b.fine && m % 2 ? 0.25 * k * up : 0), q = [p(k, a, low(n)), p(k, c, low(n + 1)), p(k + 1, c, dip(n + 1)), p(k + 1, a, dip(n))], mid = q[0]; b.quad("shingle", q, { out: [-mid[0], -mid[1], up * 20] }); b.quad("shingle", q.map((v) => [v[0], v[1], v[2] - 0.12 * up]), { out: [mid[0], mid[1], -up * 20] }); }
  if (b.fine) for (let n = 0; n < ribs; n += 1) b.pipe("gold", [0, 1, 2].map((k) => p(k, n / ribs)), 0.17, 5);
};

const BAYS = 72, STEP = TAU / BAYS;
const ring = (b, lamps) => {
  const top = [[112, 12.4], [128, 12.4], [131, 9.4], [133.4, 5.4]], foot = [[118, -15.6], [127, -14.6], [131.6, -10], [133.8, -5]].toReversed(), back = [[109.4, -11.6], [107.8, -7]];
  for (const line of [top, foot, [[118, -15.6], ...back].toReversed()]) band(b, "dark", grown(line, line === top || line === foot ? -0.3 : 0.3), { many: BAYS, face: line === top || line === foot ? 1 : -1 });
  round(b, "shingle", [top[1], top[3]], { many: BAYS, plate: { ...GOLD, field: 9 } }); round(b, "shade", [top[0], top[1]], { many: BAYS, plate: { most: [9, 9], bare: 0.04 } }); round(b, "skin", foot, { many: BAYS, plate: WIDE }); round(b, "skin", [...back.toReversed(), [118, -15.6]], { many: BAYS, plate: WIDE, face: -1 });
  // Two rows of windows round the outside between bands of brass, with a post of bronze at every bay.
  band(b, "panes", [[133.3, 5], [133.6, 0.7]], { many: BAYS, fields: [5, 2] }); band(b, "panes", [[133.7, -0.7], [133.6, -4.8]], { many: BAYS, fields: [5, 2] }); for (const z of [5.3, 0, -5]) round(b, "gold", [[134, z + 0.55], [134.3, z], [134, z - 0.55]], { many: BAYS, plate: GOLD }); band(b, "glow", [[134.75, 0.14], [134.75, -0.14]], { many: BAYS });
  band(b, "panes", [[108.4, 11.6], [107.9, -6.6]], { many: BAYS, fields: [5, 6], face: -1 }); for (const z of [12, 3, -6.8]) round(b, "gold", [[108, z + 0.5], [107.6, z], [108, z - 0.5]].toReversed(), { many: BAYS, plate: GOLD, face: -1 }); band(b, "shade", [[107.6, 12.4], [112, 12.4]], { many: BAYS });
  for (let n = 0; n < BAYS; n += 1) { const a = n * STEP, { along, out, up, down } = stood(a), inn = out.map((v) => -v); if (b.fine) { b.box(n % 6 ? "skin" : "gold", at(133.3, a, -5), [along, up, out], [n % 6 ? 0.3 : 0.55, 10.4, 1.3], { bevel: 0.1 }); b.box("skin", at(108.4, a, -7), [along, up, inn], [0.32, 19, 0.9], { bevel: 0.1 }); }
    // On its top, houses close together, some of them on others; and here and there one that hangs below.
    const d = b.dice, mid = a + STEP / 2, w = stood(mid); for (const [r, deep] of [[124.6, 2.5], [118.6, 2.6], [112.6, 2.3]]) { if (d() < 0.12) continue; const high = [3.2, 5, 5, 7, 9.4, 12.6][Math.floor(d() * 6)] * (r > 122 ? 0.72 : 1), half = 2.2 + 1.9 * d(), base = at(r, mid + (d() - 0.5) * 0.012, 12.3); home(b, base, [w.along, up, w.out], half, deep * (0.8 + 0.25 * d()), high, d); if (high > 6 && d() < 0.55) home(b, at(r, mid, 12.3 + high + 0.8), [w.along, up, w.out], half * 0.56, deep * 0.55, 2.6 + 2 * d(), d); }
    if (n % 3 === 1) { const high = 3 + 5 * d(); home(b, at(121 + 4 * (d() - 0.5), mid, -15), [w.along, down, w.out], 2 + d(), 2.4, high, d); } }
  // Six gates with a collar, over the lifts in its spokes, and masts beside them.
  for (const way of SPOKES) { const a = way * RIGHT, w = stood(a), c = at(120.6, a, 0); home(b, at(120.6, a, 12.3), [w.along, w.up, w.out], 4.6, 6, 14, () => 0.3); collar(b, (by) => [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([s, t]) => [c[0] + w.along[0] * s * (4.3 + by) + w.out[0] * t * (5.6 + by), c[1] + w.along[1] * s * (4.3 + by) + w.out[1] * t * (5.6 + by)]), 27, 3.4, 3.6, 24); masts(b, at(120.6, a, 0), w, 27, 46, [[0, 0, 1, 0.42], [1.2, 0.8, 0.7, 0.26], [-1.4, -0.6, 0.5, 0.26]], lamps); lamps.at(-1)[4] = EMBER; }
  for (let n = 0; n < 24; n += 1) lamps.push([...at(127, (n + 0.5) * (TAU / 24), -15.8), 1.7, n % 3 ? LAMP : EMBER]);
};
const spoke = (b, way) => {
  const it = armAt(way); body(b, it, "skin", { from: 40, to: 110, half: 5, low: -6.4, high: 4.6, slant: 1.8, plate: WIDE, row: [[-2.6, 0.8]], window: "panes", over: "shingle", ends: [false, false] });
  for (const d of [47, 64, 81, 98]) body(b, it, "gold", { from: d - 0.5, to: d + 0.5, half: 5.7, low: -7.1, high: 5.3, slant: 2, plate: GOLD }); if (b.fine) for (const s of [-1, 1]) b.pipe("steel", [it.p(44, s * 3.1, 5.4), it.p(108, s * 3.1, 5.4)], 0.3, 8); for (const s of [-1, 1]) b.pipe("glow", [it.p(48, s * 5.55, 1.35), it.p(106, s * 5.55, 1.35)], 0.13, 4);
};

const plan = (hx, hy, c) => (by) => { const x = hx + by, y = hy + by; return [[x, c - y], [x, y - c], [x - c, y], [c - x, y], [-x, y - c], [-x, c - y], [c - x, -y], [x - c, -y]]; };
// A step of the tower with its corners cut off, `hx` and `hy` half as wide: plates, and columns of windows from its foot to its top. `eaves`: a roof of scales round its top.
const step = (b, hx, hy, z0, z1, { cut = 2.4, eaves = true, columns = 1 } = {}) => {
  const line = plan(hx, hy, cut), pts = line(0); pts.forEach((a, k) => {
    const c = pts[(k + 1) % 8], long = Math.hypot(c[0] - a[0], c[1] - a[1]), out = [(c[1] - a[1]) / long, -(c[0] - a[0]) / long, 0], p = (t, z, o = 0) => [a[0] + (c[0] - a[0]) * t + out[0] * o, a[1] + (c[1] - a[1]) * t + out[1] * o, z], lay = (as, t0, t1, y0, y1, o, how_) => { const q = [p(t0, y0, o), p(t1, y0, o), p(t1, y1, o), p(t0, y1, o)]; if (how_) b.quad(as, q, { out, ...how_ }); else { b.quad("dark", [p(t0, y0, -0.25), p(t1, y0, -0.25), p(t1, y1, -0.25), p(t0, y1, -0.25)], { out }); b.plated(as, q, out, WIDE); } };
    if (k % 2 || long < 7) { lay("skin", 0, 1, z0, z1, 0); if (b.fine) b.pipe("gold", [p(0, z0), p(0, z1)], 0.3, 6); return; }
    const many = Math.max(1, Math.round((long / 11) * columns)), wide = Math.min(0.62, 6.4 / (long / many)); for (let n = 0; n < many; n += 1) { const t0 = n / many, t1 = (n + 1) / many, m0 = t0 + ((1 - wide) / 2) / many, m1 = t1 - ((1 - wide) / 2) / many; lay("skin", t0, m0, z0, z1, 0); lay("skin", m1, t1, z0, z1, 0); const y0 = z0 + 1.6, y1 = z1 - 1.8; lay("panes", m0, m1, y0, y1, -0.35, { fields: [Math.max(2, Math.round((long * (m1 - m0)) / 1.25)), Math.max(1, Math.round((y1 - y0) / 1.9))] }); lay("skin", m0, m1, z0, y0, 0); lay("skin", m0, m1, y1, z1, 0); if (b.fine) for (const t of [m0, m1]) b.pipe("gold", [p(t, y0, 0.12), p(t, y1, 0.12)], 0.16, 5); if (b.fine) for (let y = y0 + 5.7; y < y1 - 2; y += 5.7) lay("gold", m0, m1, y - 0.16, y + 0.16, 0.1, {}); }
    if (b.fine) for (let n = Math.round((long * (z1 - z0)) / 260); n > 0; n -= 1) { const t = 0.05 + 0.9 * b.dice(), y = z0 + 2 + (z1 - z0 - 8) * b.dice(), u = [(c[0] - a[0]) / long, (c[1] - a[1]) / long, 0]; b.box(b.dice() < 0.5 ? "shade" : "sand", p(t, y, 0.3), [u, out, [0, 0, 1]], [0.8 + 1.4 * b.dice(), 0.7 + 1.2 * b.dice(), 1 + 1.8 * b.dice()], { bevel: 0.1, fields: [2, 2] }); }
  });
  const ringOf = (as, o0, y0, o1, y1, up) => { const [p, q] = [line(o0), line(o1)]; p.forEach((a, k) => { const c = p[(k + 1) % 8], e = q[(k + 1) % 8], g = q[k], out = [a[0] + c[0], a[1] + c[1], 0]; b.quad(as, [[...a, y0], [...c, y0], [...e, y1], [...g, y1]], { out: up ? [0, 0, up] : out }); }); };
  if (eaves) { ringOf("shingle", 2, z1 - 1, -1.6, z1 + 1.6, 1); ringOf("gold", 2, z1 - 1.5, 2, z1 - 1, 0); ringOf("shade", 0, z1 - 1.5, 2, z1 - 1.5, -1); ringOf("glow", 0.12, z1 - 1.9, 0.12, z1 - 1.6, 0); }
  const cap = line(eaves ? -1.5 : 0); for (const [z, s] of [[z1 + (eaves ? 1.5 : 0), 1], [z0, -1]]) for (let k = 0; k < 4; k += 1) b.quad("shade", [cap[k], cap[7 - k], cap[(6 - k + 8) % 8], cap[k + 1]].map((v) => [...v, z]), { out: [0, 0, s], fields: [4, 4] });
};
const tower = (b, lamps) => {
  // The hub: a round place of its own with houses on it, that the spokes run into.
  round(b, "shingle", [[43, 9], [47.4, 4.6]], { many: 36, plate: GOLD }); round(b, "shade", [[24, 9], [43, 9]], { many: 36, plate: { most: [9, 9], bare: 0.04 } }); band(b, "panes", [[46, 4.2], [46, -7]], { many: 48, fields: [3, 5] }); for (const z of [4.4, -1.4, -7.2]) round(b, "gold", [[46.4, z + 0.6], [46.8, z], [46.4, z - 0.6]], { many: 48, plate: GOLD }); round(b, "skin", [[46, -7.4], [42, -12], [26, -17]], { many: 36, plate: WIDE }); if (b.fine) for (let n = 0; n < 48; n += 1) { const { along, out, up } = stood((n / 48) * TAU); b.box("skin", at(46, (n / 48) * TAU, -7), [along, up, out], [0.35, 11.4, 0.9], { bevel: 0.1 }); }
  for (let n = 0; n < 30; n += 1) { const a = (n / 30) * TAU, w = stood(a), d = b.dice; home(b, at(38.4, a, 8.9), [w.along, w.up, w.out], 2.6 + d(), 2.4, 3 + 5 * d(), d); }
  // Upward: broad and thin, step on step, each with its collar; at the top masts.
  const UP = [[27, 13, 8, 40, 1], [23.5, 11, 40, 66, 1], [19.5, 9.4, 66, 88, 1], [14.5, 7.6, 88, 106, 1], [9, 5.6, 106, 120, 1]]; UP.forEach(([hx, hy, z0, z1], n) => { step(b, hx, hy, z0, z1); if (n < 4) collar(b, plan(hx - 2.4, hy - 1.6, 2.4), z1 + 1.4, 5.4 - n * 0.6, 5 - n * 0.6, 44 - n * 8); });
  masts(b, [0, 0], stood(0), 121, 152, [[0, 0, 1, 0.7], [-5, 0, 0.62, 0.4], [5.4, 0, 0.45, 0.4], [2, 2, 0.35, 0.25]], lamps); lamps.at(-1)[4] = EMBER;
  // Downward: the block the harbours go through, and a long drop in ever smaller steps to a point.
  step(b, 29, 25, -78, -14, { cut: 5, eaves: false }); collar(b, plan(29, 25, 5), -77.6, 6, -5.4, 56); for (const z of [-16.5, -77]) { const p = plan(29.4, 25.4, 5)(0); p.forEach((a, k) => { const c = p[(k + 1) % 8]; b.quad("gold", [[...a, z - 0.7], [...c, z - 0.7], [...c, z + 0.7], [...a, z + 0.7]], { out: [a[0] + c[0], a[1] + c[1], 0] }); }); }
  [[23, 12, -108, -78], [18, 9.6, -136, -108], [13, 7.4, -162, -136], [8, 5.2, -184, -162], [4, 3.2, -200, -184]].forEach(([hx, hy, z0, z1], n) => { step(b, hx, hy, z0, z1, { eaves: false, cut: Math.min(2.4, hy * 0.4) }); if (n < 4) collar(b, plan(hx - 1.4, hy - 1.2, 1.6), z0 + 0.6, 3.6 - n * 0.5, -3.4 + n * 0.5, 36 - n * 6); });
  masts(b, [0, 0], stood(0), -200, -222, [[0, 0, 1, 0.8], [1.6, 0.8, 0.5, 0.3], [-1.6, -0.6, 0.35, 0.3]], lamps); lamps.at(-1)[4] = EMBER;
  for (const [hx, z] of [[31, -14], [25, 40], [21, 66], [16, 88]]) for (const s of [-1, 1]) lamps.push([s * (hx + 2), 0, z, 2, LAMP]); for (let n = 0; n < 12; n += 1) lamps.push([...at(47.6, (n / 12) * TAU, -2.6), 1.7, n % 3 ? LAMP : EMBER]);
};

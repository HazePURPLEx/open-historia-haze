/*! Open Historia — the ring of the Liss, built in plates of pearl © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The outline is that of a model the owner picked (docs/integration/space-stations/README.md): a slender ring round a tower, held by two great crescents. The colours are the Liss's own: pearl, pale gold and sea blue, with
// turquoise light and no other. In metres: the axis of the ring along z, up; its middle at 0. It stands still. Its street, lifts, spokes and harbours are where the wheel's are (look.js HARBOURS, wheel.js SPOKES).
import { armAt, at, band, body, grown, hoop, RIGHT, round, stood, TAU } from "./rings.js";
import { createSlabs, little, slabsLit } from "./slabs.js";
import { TIDES } from "./tide.js";
import { tideCart, tideHall, tideMouth, tideSeen } from "./tideHall.js";
import { tideStreet } from "./tideStreet.js";
import { SPOKES } from "./wheel.js";

const SEA = [0.35, 1, 0.94], PALE = [0.82, 1, 0.98], TURQUOISE = "vec3(.16, .92, .86)";
/** The crescents: which way they stand (away from the two harbours, so that ships have a free way in), and their shape: how far out and how high, from the ring up to one end and down to the other. */
export const CRESCENTS = Object.freeze([0, 180]);
const bow = (t) => (t >= 0 ? [83 + 69 * Math.cos(t * 1.42), 62 * Math.sin(t * 1.42)] : [72 + 80 * Math.cos(t * 1.42), 100 * Math.sin(t * 1.42)]);

const LIGHT = `{ float r_ = length(o.xy), way_ = atan(o.y, o.x), thin2_ = 1. - abs(dot(normalize(eye - p), f)); c = mix(c, c * vec3(.8, 1.03, 1.08), .8 * thin2_ * thin2_); c = mix(c, c * vec3(1.08, 1., .92), .35 * smoothstep(.35, .75, cloudy(o * .021 + 4., 3)));
    if (what_.w > .5) { float d_ = o.z + 74.; own += c * vec3(.62, 1.1, 1.05) * (d_ < .4 ? .6 : .8 * exp(-d_ * .16)); }
    else if (r_ > 104. && abs(o.z) < 17.) own += c * ${TURQUOISE} * (.95 * exp(-max(0., abs(o.z + 1.) - 4.6) * .34) * smoothstep(126., 131., r_) + .7 * exp(-max(0., abs(o.z - 9.) - 1.) * .4) * smoothstep(116., 109., r_));
    else if (r_ > 62.) own += c * ${TURQUOISE} * .3;
    else own += c * ${TURQUOISE} * .45 * (exp(-abs(o.z + 1.) * .16) + exp(-abs(fract((o.z - 26.) / 15.) - .5) * 9.) * step(18., o.z) * step(o.z, 64.) + .7 * exp(-abs(o.z + 80.) * .12)); }`;
// (What grows behind its glass is the green of deep water.)
const LEAVES = "vec3(.05, .16, .05), vec3(.26, .46, .12)";
// The floor of the harbour and the water in its lift, seen from outside: as tide.js has them within.
const SCALES = `{ vec2 p_ = o.xz / 1.3; float d_ = 9., id_ = 0.; for (int n = 0; n < 4; n++) { float row_ = ceil((p_.y - 1.) * 2.) + float(n), cx_ = mod(row_, 2.), x_ = p_.x - cx_, at_ = floor(x_ * .5 + .5) * 2., far_ = length(vec2(x_ - at_, p_.y - row_ * .5)); if (far_ < 1.) { d_ = far_; id_ = dice(vec3(at_ + cx_, row_, 3.)); break; } } float px_ = max(fwidth(o.x), fwidth(o.z)), rim_ = smoothstep(.945 - px_ * .7, .955, d_), gone_ = smoothstep(.04, .5, px_); c = mix(paint * (.88 + .16 * id_) * (1. - .16 * mod(floor(d_ * 4.), 2.) * (1. - gone_)), vec3(.56, .38, .15), rim_ * mix(.9, .3, gone_)); rough = .4; } `, FLOWS = "{ float a_ = cloudy(o * vec3(.9, .16, .9), 3), b_ = cloudy(o * vec3(2.2, .3, 2.2) + a_ * 2., 3); c = vec3(.03, .10, .13); rough = .08; own += vec3(.05, .34, .33) * (.5 + 1.3 * smoothstep(.38, .62, a_)) + vec3(.10, .40, .38) * smoothstep(.55, .7, b_); lamps_ = 0.; }";
const WATER = { paint: [0.02, 0.12, 0.17], rough: 0.06, metal: 0, plates: 0.2, seams: 0, more: `{ float a_ = cloudy(o * .22, 3), b_ = cloudy(o * vec3(.9, .9, .4) + a_ * 3., 3), line_ = smoothstep(.09, .0, abs(b_ - .5)); c = paint * (.6 + a_); f = normalize(f + vec3(b_ - .5, a_ - .5, 0.) * .22); rough = .06; own += vec3(.03, .42, .44) * (.18 + .4 * a_ + .55 * line_); lamps_ = 0.; }` };
const how = { light: LIGHT, dim: little(0.5, "vec3(.42, 1.05, 1.)"), skin: [0.63, 0.615, 0.575], shade: [0.035, 0.1, 0.17], edge: [0.86, 0.84, 0.79], dark: [0.2, 0.21, 0.21], glow: [0.32, 2.2, 2.05], cyan: 160, lit: 96, soft: true, hue: [0.5, 1, 0.94], gold: [0.64, 0.42, 0.16], steel: [0.52, 0.39, 0.19] };
/** Its harbour (tones.js): pearl walls between sea-blue ribs, lines of gold, and a water light in its power plant. */
export const PEARL = {
  ink: { sign: "#eafffb", board: "#0f2c47", rule: "#1f4e79", words: "#f1eee6", bright: "#7fe9df", quiet: "#b8cbd2" }, day: [0.9, 1, 0.99], post: [0.42, 0.98, 0.92], table: [0.4, 1.0, 0.94], street: tideStreet, stuff: TIDES, hall: tideHall, cart: tideCart, seen: tideSeen, mouth: tideMouth,
  wall: "#e9e5db", foot: "#2b5f80", dark: "#12324f", frame: "#c9a45c", rib: "#1f4e79", line: "#c9a45c", deck: "#6f8d98", grate: "#7f97a0", end: "#e4dfd3", shaft: "#f1eee6", pipes: ["#c9a45c", "#4fd1c9", "#e4dfd3", "#1f4e79"],
  pool: [1.72, 2.02, 1.92], fill: [0.8, 0.95, 0.94], soft: 1.2, fire: [0.2, 1, 0.93], tint: [0.9, 1.02, 1.08], lamps: [PALE, SEA],
  paints: { mark: { paint: [0.6, 0.4, 0.15], metal: 0.6, seams: 0, plates: 0.1 }, rib: { paint: [0.03, 0.09, 0.16] }, deck: { paint: [0.42, 0.47, 0.46], seams: 0, plates: 0, over: SCALES }, inside: { paint: [0.66, 0.65, 0.61], seams: 0, plates: 0.04, metal: 0 }, weed: { paint: [0.03, 0.2, 0.2], rough: 0.6, metal: 0, plates: 0.2, seams: 0, glows: [0.01, 0.09, 0.085] }, glint: { paint: [0.05, 0.3, 0.3], rough: 0.1, metal: 0, plates: 0, seams: 0, more: FLOWS }, shaft: { paint: [0.74, 0.72, 0.67], seams: 0, plates: 0.05 }, shade: { paint: [0.05, 0.13, 0.21] }, pipe: { paint: [0.5, 0.37, 0.17] }, strip: { paint: [0.8, 0.9, 0.9], glows: [1.1, 1.5, 1.42] } },
};
/** For look.js LOOKS. */
export const pearlPaints = () => ({ ...Object.fromEntries(Object.entries(slabsLit(how)).map(([name, one]) => [`slab-${name}`, one.more ? { ...one, more: one.more.replaceAll(LEAVES, "vec3(.02, .13, .14), vec3(.12, .50, .46)") } : one])), "slab-water": WATER });
/** Its parts, as wheel.js gives them. */
export const pearlParts = (levels = [0, 1]) => levels.map((level) => { const b = createSlabs({ seed: 41, fine: !level }), lamps = []; ring(b, lamps); for (const way of CRESCENTS) crescent(b, way * RIGHT, lamps); for (const way of SPOKES) spoke(b, way * RIGHT); core(b, lamps); return { level, turns: false, shapes: b.done(), lamps }; });

const WIDE = { most: [19, 15], bare: 0, odd: 0, field: 7, gap: 0.02, bevel: 0.05, lift: [0.3, 0.38] }, FINE = { ...WIDE, most: [9, 9], field: 4.5 }, GOLD = { most: [14, 9], bare: 0, odd: 0, gap: 0.02, bevel: 0.12, field: 6, lift: [0.3, 0.32] };
// A soft curve in many short steps: from one angle of an oval to another, `mid`: [how far out, how high].
const oval = ([r, z], wide, high, from, to, many) => Array.from({ length: many + 1 }, (_, n) => { const a = (from + ((to - from) * n) / many) * RIGHT; return [r + Math.cos(a) * wide, z + Math.sin(a) * high]; });

const BAYS = 72, STEP = TAU / BAYS, MID = [120.6, -1];
const ring = (b, lamps) => {
  const over = oval(MID, 13.6, 13.4, 112, 22, 6), under = oval(MID, 13.6, 13.4, -22, -140, 7), back = [[109.8, -9.6], [108.6, -6]];
  for (const line of [over, under]) { band(b, "dark", grown(line, -0.2), { many: BAYS }); round(b, "skin", line, { many: BAYS / 2, plate: WIDE }); }
  // The band of glass round the outside, between two lines of gold and two of light.
  const [r1, z1] = over.at(-1), [r0, z0] = under[0]; band(b, "glass", [[r1 - 0.5, z1], [r1 + 0.5, (z0 + z1) / 2], [r0 - 0.5, z0]], { many: BAYS, fields: [3, 1] });
  for (const [z, s] of [[z1, 1], [z0, -1]]) { round(b, "gold", s > 0 ? [[r1 - 0.1, z + 1.1], [r1 + 0.5, z - 0.1]] : [[r1 + 0.5, z + 0.1], [r1 - 0.1, z - 1.1]], { many: BAYS, plate: GOLD }); band(b, "glow", [[r1 + 0.62, z - s * 0.15 + 0.16], [r1 + 0.62, z - s * 0.15 - 0.16]], { many: BAYS }); }
  if (b.fine) for (let n = 0; n < BAYS; n += 1) { const { along, out, up } = stood(n * STEP); b.box(n % 6 ? "skin" : "gold", at(r0 - 0.3, n * STEP, z0), [along, up, out], [n % 6 ? 0.16 : 0.4, z1 - z0, 0.95], { bevel: 0.08 }); }
  // Water stands in a channel all along the inner edge of its top, and falls over the gallery of windows under it.
  const [rim] = over; band(b, "water", [[108.2, 9.2], [rim[0] + 0.2, 9.2]], { many: BAYS, fields: [4, 2] }); band(b, "shade", [[rim[0], 9.2], [rim[0], rim[1]]], { many: BAYS, face: -1 }); round(b, "gold", [[106.6, 7.2], [106.9, 9.8], [108.2, 9.8]], { many: BAYS, plate: GOLD, face: 1 }); band(b, "shade", [[108.2, 9.8], [108.2, 9.1]], { many: BAYS });
  band(b, "panes", [[108.4, 7.4], [108.4, -6]], { many: BAYS, fields: [4, 3], face: -1 }); band(b, "glow", [[107.9, 7.3], [107.9, 6.9]], { many: BAYS, face: -1 }); round(b, "skin", back.toReversed(), { many: BAYS, plate: FINE, face: -1 }); band(b, "shade", [[106.7, 7.2], [108.4, 7.2]], { many: BAYS, face: -1 });
  for (let n = 0; n < BAYS; n += 1) { const { along, out, up } = stood(n * STEP); if (n % 6 === 3) b.quad("water", [[-1, 6.9], [1, 6.9], [1, -6], [-1, -6]].map(([s, z]) => { const v = at(107.8, n * STEP, z); return [v[0] + along[0] * s * 1.5, v[1] + along[1] * s * 1.5, z]; }), { out: out.map((v) => -v), fields: [1, 4] }); else if (n % 3 === 0) b.box("skin", at(107.8, n * STEP, -6.2), [along, up, out], [0.45, 13.4, 0.9], { bevel: 0.16 }); }
  // Eight sleeves of pearl and gold round the ring, and small lamps along its foot.
  const whole = oval(MID, 14.6, 14.4, 100, -134, 14); for (let n = 0; n < 8; n += 1) { const way = (n * 45 + 22.5) * RIGHT, half = 2.5 * RIGHT; band(b, "dark", grown(whole, -0.2), { many: 2, from: way - half, to: way + half }); round(b, "skin", whole, { many: 2, from: way - half, to: way + half, plate: FINE }); for (const s of [-1, 1]) { const a = way + s * half; round(b, "gold", grown(whole, 0.35), { many: 1, from: a - 0.24 * RIGHT, to: a + 0.24 * RIGHT, plate: GOLD }); closed(b, whole, a, s); } }
  for (let n = 0; n < 24; n += 1) lamps.push([...at(121, (n + 0.5) * (TAU / 24), -15.4), 1.7, n % 3 ? PALE : SEA]);
};
// The side of a piece of the ring, from its outer line in to the middle of it.
const closed = (b, line, a, s) => { const { along } = stood(a), inn = line.map(([r, z]) => [MID[0] + (r - MID[0]) * 0.86, MID[1] + (z - MID[1]) * 0.86]); for (let k = 0; k < line.length - 1; k += 1) b.quad("skin", [at(inn[k][0], a, inn[k][1]), at(line[k][0], a, line[k][1]), at(line[k + 1][0], a, line[k + 1][1]), at(inn[k + 1][0], a, inn[k + 1][1])], { out: along.map((v) => v * s) }); };

// A crescent: broad where it holds the ring, thin as a blade at both ends; gold along its edges, light and windows along its inner side.
const crescent = (b, way, lamps) => {
  const { p } = armAt(way), MANY = b.fine ? 44 : 22, spine = Array.from({ length: MANY + 1 }, (_, n) => { const t = (n / MANY) * 2 - 1, k = Math.abs(t), [r, z] = bow(t), [ra, za] = bow(t - 0.01), [rb, zb] = bow(t + 0.01), l = Math.hypot(rb - ra, zb - za), slim = (1 - k ** 1.7) ** 0.75; return { r, z, n: [(zb - za) / l, -(rb - ra) / l], half: 0.5 + 15.5 * slim, thick: 0.4 + 7.4 * slim }; });
  // (`u`: across the blade, -1 to 1; `v`: outward from its middle.)
  const spot = ({ r, z, n, half, thick }, u, v) => p(r + n[0] * v * thick, u * half, z + n[1] * v * thick), OUT = [[-1, 0], [-0.8, 0.5], [-0.42, 0.86], [0, 1], [0.42, 0.86], [0.8, 0.5], [1, 0]], INN = [[1, 0], [0.62, -0.42], [0.2, -0.56], [-0.2, -0.56], [-0.62, -0.42], [-1, 0]];
  const facing = (q, a, u, v) => { const o = p(a.r, 0, a.z), m = q[0].map((_, i) => q.reduce((sum, w) => sum + w[i], 0) / 4), c = spot(a, u * 0.3, v * 0.3); return m.map((x, i) => x - (c[i] + o[i]) / 2); };
  for (let n = 0; n < MANY; n += 1) {
    const a = spine[n], c = spine[n + 1];
    for (const [line, inner] of [[OUT, false], [INN, true]]) for (let k = 0; k < line.length - 1; k += 1) { const [e, g] = [line[k], line[k + 1]], q = [spot(a, ...e), spot(a, ...g), spot(c, ...g), spot(c, ...e)], out = facing(q, a, (e[0] + g[0]) / 2, (e[1] + g[1]) / 2), mid = inner && k === 2, broad = Math.min(a.half, c.half) > 3.4; if (mid && broad) b.quad("glass", q, { out, fields: [2, 1] }); else if (b.fine) b.slab("skin", q, out, { lift: 0.2, gap: 0.03, bevel: 0.05, field: 9 }); else b.quad("skin", q, { out }); }
  }
  for (const u of [-1, 1]) { b.pipe("gold", spine.map((one) => spot(one, u, 0)), b.fine ? 0.55 : 0.7, b.fine ? 8 : 4); b.pipe("glow", spine.slice(2, -2).map((one) => spot(one, u * 0.23, -0.6)), 0.16, 4); }
  // A row of round windows on its outer side, and gold clasps where it holds the ring.
  for (const s of [-1, 1]) { const [r, z] = [152.4, s * 21]; b.box("gold", p(r - 9, 0, z), [stood(way).along, stood(way).out, stood(way).up], [15.4, 9.6, 0.7], { bevel: 0.3 }); }
  for (const s of [-1, 1]) body(b, armAt(way, s * 9), "skin", { from: 128, to: 147, half: 3, low: -8, high: 6, slant: 2.4, plate: FINE });
  for (const end of [spine[0], spine.at(-1)]) lamps.push([...spot(end, 0, 0), 3.4, SEA]); lamps.push([...p(160.4, 0, 0), 3, PALE]);
};

// A slender spoke, thicker where it meets the ring and the hub.
const spoke = (b, way) => {
  const it = armAt(way), rows = [[44, 7.4, 6.4], [54, 5, 4.6], [68, 3.9, 3.7], [84, 3.9, 3.7], [97, 5, 4.8], [109, 8, 7]];
  for (let n = 0; n < rows.length - 1; n += 1) { const [[from, half, high], [to, h2, t2]] = [rows[n], rows[n + 1]]; body(b, it, "skin", { from, to, half, low: -high - 1, high: high - 1, then: { half: h2, low: -t2 - 1, high: t2 - 1 }, slant: 2.4, plate: FINE, row: n === 2 || n === 1 || n === 3 ? [[-2, 0.4]] : [], ends: [false, false] }); }
  for (const d of [54, 97]) body(b, it, "gold", { from: d - 0.6, to: d + 0.6, half: 5.5, low: -6.4, high: 4.4, slant: 2.6, plate: GOLD });
  for (const s of [-1, 1]) b.pipe("glow", [it.p(57, s * 1.6, 2.9), it.p(94, s * 1.6, 2.9)], 0.14, 4);
};

const core = (b, lamps) => {
  const { fine } = b, sides = (r) => (r > 34 ? 48 : r > 18 ? 36 : r > 9 ? 24 : 16), skin = (line) => { const many = sides(Math.max(...line.map((v) => v[0]))); band(b, "dark", grown(line, -0.2), { many }); round(b, "skin", line, { many, plate: { ...FINE, most: [12, 16] } }); }, gold = (r, z, high = 1.1) => round(b, "gold", [[r - 0.3, z + high / 2], [r, z], [r - 0.3, z - high / 2]], { many: sides(r), plate: GOLD });
  const glass = (r, top, low, fields = [2, 3], name = "glass", posts = 0.28) => { const many = sides(r); band(b, name, [[r, top], [r, low]], { many, fields }); if (fine) for (let n = 0; n < many; n += 1) { const { along, out, up } = stood((n / many) * TAU); b.box("skin", at(r - 0.1, (n / many) * TAU, low), [along, up, out], [posts, top - low, 0.7], { bevel: 0.1 }); } for (const z of [top - 0.3, low + 0.3]) band(b, "glow", [[r + 0.1, z + 0.12], [r + 0.1, z - 0.12]], { many }); };
  // The hub: a shell with a round water on top of it, and a gallery all round.
  skin(oval([30, -1], 20, 12, 78, 14, 6)); skin(oval([30, -1], 20, 12, -14, -84, 6)); glass(49, 1.8, -3.8, [3, 1]); gold(50, 2.4); gold(50, -4.4); band(b, "water", [[18, 9.8], [34, 9.8]], { many: 48, fields: [2, 3], face: -1 }); band(b, "shade", [[17, 9.4], [34.4, 9.4]], { many: 48, face: -1 });
  // Over it: three shells like opened leaves, each on a drum of glass, and a spire.
  for (const [z, r, drum] of [[27, 27, 17.4], [42, 22.4, 14.4], [57, 18, 11.6]]) { glass(drum, z - 3, z - 15, [2, 3]); skin(oval([drum - 1, z - 3.4], r - drum + 1, 6.4, 88, -8, 6)); skin([[r, z - 4.3], [drum + 3, z - 5.4], [drum, z - 5]]); gold(r + 0.3, z - 3.9, 0.8); }
  skin(eased([[1, 134], [1.7, 118], [3.1, 100], [5.6, 82], [9.6, 66], [12, 58]], fine ? 3 : 1)); for (const [r, z] of [[2.3, 112], [4.2, 91], [7.4, 74.6]]) gold(r + 0.8, z, 0.9); b.pipe("gold", [[0, 0, 132], [0, 0, 150]], 0.34, 8); lamps.push([0, 0, 151, 3.6, SEA]);
  for (let n = 0; n < 5; n += 1) leaf(b, (n / 5) * TAU + 0.3, [[25.4, 25], [28.6, 34], [28, 48], [24, 62], [17.6, 76]], 3.6);
  // Under it: a fluted stem that the harbours go through, a shell, and a long drop.
  glass(19.4, -13, -74, [2, 14], "panes", 0.7); for (let n = 0; n < 12; n += 1) { const way = ((n + 0.5) / 12) * TAU; body(b, armAt(way), "skin", { from: 17, to: 22.6, half: 1.9, low: -76, high: -11, slant: 0.9, plate: FINE, ends: [false, true] }); }
  skin(oval([17, -80], 13, 7, 80, -80, 8)); gold(30.4, -80); glass(15.6, -87, -101, [2, 3]); skin(oval([12.6, -105], 9, 5, 80, -80, 7)); gold(21.9, -105, 0.8); skin(eased([[13, -110], [12.4, -124], [9.4, -142], [6, -160], [2.8, -182], [0.8, -204]], fine ? 3 : 1)); for (const [r, z] of [[12.6, -121], [8.2, -149], [4.6, -170]]) gold(r + 0.8, z, 0.9); b.pipe("gold", [[0, 0, -202], [0, 0, -218]], 0.3, 8); lamps.push([0, 0, -219, 3.6, SEA]);
  for (let n = 0; n < 5; n += 1) leaf(b, (n / 5) * TAU + 0.9, [[20.6, -103], [22.6, -114], [21, -129], [16.4, -144], [10.6, -157]], 2.8);
  if (fine) for (const [r, z] of [[34.6, 10.4], [17.2, 10.4]]) hoop(b, "gold", r, z, 0.3, { many: 72 }); for (let n = 0; n < 8; n += 1) lamps.push([...at(50.8, (n / 8) * TAU, -6), 1.8, PALE]);
};
// A curve through points, `more` steps from each to the next.
const eased = (points, more) => points.flatMap((v, n) => { const next = points[n + 1]; if (!next) return [v]; const a = points[n - 1] || v, d = points[n + 2] || next; return Array.from({ length: more }, (_, k) => { const t = k / more; return v.map((q, i) => 0.5 * (2 * q + (next[i] - a[i]) * t + (2 * a[i] - 5 * q + 4 * next[i] - d[i]) * t * t + (3 * q - a[i] - 3 * next[i] + d[i]) * t ** 3)); }); });
// A long thin leaf that stands off the tower: `line`: [how far out, how high], from its foot to its end.
const leaf = (b, way, points, wide) => {
  const line = eased(points, b.fine ? 5 : 2);
  const { p, along } = armAt(way), many = line.length - 1, half = line.map((_, n) => wide * Math.sin(Math.PI * (0.18 + 0.82 * (n / many))) + 0.12); for (let n = 0; n < many; n += 1) { const [a, c] = [line[n], line[n + 1]], l = Math.hypot(c[0] - a[0], c[1] - a[1]), up = Math.sign(c[1] - a[1]), n_ = [((c[1] - a[1]) / l) * up, (-(c[0] - a[0]) / l) * up]; for (const s of [-1, 1]) for (const [side, off] of [[1, 0.7], [-1, -0.7]]) { const q = [p(a[0] + n_[0] * off, 0, a[1] + n_[1] * off), p(a[0], s * half[n], a[1]), p(c[0], s * half[n + 1], c[1]), p(c[0] + n_[0] * off, 0, c[1] + n_[1] * off)], o = p(n_[0] * side, 0, n_[1] * side); if (b.fine) b.slab("skin", q, o.map((v, i) => v + along[i] * s * 0.2), { lift: 0.08, gap: 0.02, bevel: 0.04, field: 9 }); else b.quad("skin", q, { out: o }); } }
  for (const s of [-1, 1]) b.pipe("gold", line.map((v, n) => p(v[0], s * half[n], v[1])), 0.2, 6);
};

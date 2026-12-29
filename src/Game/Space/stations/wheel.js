/*! Open Historia — the grey ring station, built in plates © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Its outline and its colours are those of the model the owner picked (docs/integration/space-stations/README.md); its surface is built anew, so that it is as sharp close by as the harbour is. In metres: the axis of the ring along z, up; its middle at 0.
import { createSlabs, little } from "./slabs.js";

// (Where the mouth of its harbour is: look.js HARBOURS.)
const HARBOURS_AT = 74, TAU = Math.PI * 2, RIGHT = Math.PI / 180, at = (r, way, z) => [Math.cos(way) * r, Math.sin(way) * r, z];
/** Where its spokes are, in degrees: over the lifts of the street (aboard.js), a sixth of a round from one to the next. `FINS`: those that go on outside the ring. */
export const SPOKES = Object.freeze([30.5, 90.5, 150.5, 210.5, 270.5, 330.5]), FINS = Object.freeze([30.5, 150.5, 210.5, 330.5]);
// The ring, cut across: [how far out, how high], from one groove to the next.
const RIM = Object.freeze({
  inside: [[107.4, 12.2], [107.7, 22], [109.6, 25.8], [116.2, 25.8]], over: [[120.2, 26.7], [127, 24.4], [131.4, 21.6], [133.3, 12.6], [134.2, 3.2]], under: [[134.5, -5.4], [133.4, -15.5], [131.8, -22.6], [121, -25.8]], back: [[116.8, -22.6], [111, -21.4], [108.4, -18], [106.8, -9.4], [106.8, -3.8]],
});
// The core: the same, from its top to its foot. What stands between two of them is glass, or a groove.
const CORE = Object.freeze({
  deck: [[14, 52.2], [17.4, 52.2], [18.2, 50.8], [18.2, 45], [17, 43.6], [14.4, 43.6]], step: [[14.8, 34.6], [20.6, 33.8], [23, 30], [23, 23.4], [21.6, 22], [17, 22]], shelf: [[17, 16.2], [25.6, 16], [27, 14.4], [35, 12.6], [35.4, 8], [36.4, 6.6]], disc: [[45, 6.4], [56.4, 6.4], [57.6, 5]], hub: [[57.6, -10.4], [56, -12.6], [47, -13.4]], belly: [[42, -13.4], [27, -16.4]], neck: [[26, -16.4], [22, -19.4]], collar: [[21.8, -56], [29, -59.4], [29.9, -61]], plate: [[29.9, -70.6], [28.4, -72.8], [12, -74]],
  foot: [[12.2, -74], [11.9, -95]], foot2: [[11.4, -96], [9.9, -119]], brim: [[9.6, -119.4], [12.2, -121], [12.2, -123.6], [8.4, -125.4]], leg: [[8.2, -126], [6.6, -143]], leg2: [[6, -144], [5.3, -170]], tip: [[3.5, -171], [2.5, -192]], end: [[3.2, -193], [3.2, -202], [1.4, -205]], tower: [[11.4, 56.6], [13.4, 56.4], [14.2, 52]], tower2: [[7, 65.3], [8.4, 65], [11, 57]], tower3: [[5, 80.4], [5.4, 80], [6.8, 66]], tower4: [[3.4, 96.3], [4, 96], [4.9, 81]], cap: [[1.4, 101], [3.4, 97]],
});

/** The lamps on its plates, for slabs.js: what the glass throws on the wall over and under it, and the floodlights along the foot of the band. */
const pool = (step, first, far, wide, grows) => `{ float d_ = ${far}, side_ = (fract((way_ - ${first}) / ${step} + .5) - .5) * ${step} * r_; if (d_ > -.6) own += c * WARM_ * exp(-d_ * .09) * exp(-side_ * side_ / (${wide} + d_ * d_ * ${grows})) * smoothstep(-.6, .8, d_); }`;
const COLD = "mix(vec3(1., .72, .4), vec3(.35, .95, 1.15), step(.35, dice(which_ + 7.)))";
export const LIGHT = `{ float r_ = length(o.xy), way_ = atan(o.y, o.x); const vec3 WARM_ = vec3(1.25, 1.05, .78);
    if (what_.w > .5) { float d_ = o.z + ${HARBOURS_AT.toFixed(1)}; own += c * WARM_ * (d_ < .4 ? .7 : .9 * exp(-d_ * .2)); ${pool(".7854", ".3927", "d_", "3.", ".1").replace("float d_ = d_,", "float")} }
    else if (r_ > 118. && o.z < -21.5) ${pool(".2618", ".0654", "r_ - 121.", "4.", ".3")}
    else if (r_ > 128.) { own += c * vec3(.16, .85, 1.1) * 1.2 * (o.z > 0. ? exp(-max(0., o.z - 3.) * .5) : exp(-max(0., -5.2 - o.z) * .5)); if (o.z < -5.) ${pool(".2618", ".0654", "-5.6 - o.z", "3.", ".16")} }
    else if (r_ > 104.) { own += c * vec3(.2, .85, 1.05) * .6 * smoothstep(17., 5., abs(o.z - 4.)); if (r_ < 117.) ${little(0.5, COLD)} }
    else if (r_ > 62.) own += c * WARM_ * .3 * smoothstep(100., 62., r_) * smoothstep(3., -9., o.z);
    else if (o.z < -9. && o.z > -20.) ${pool(".5236", "0.", "r_ - 24.", "5.", ".2")}
    if (r_ < 62.) ${little(0.45, COLD)} }`;
/** Its parts: [{ level: 0 near or 1 far, turns, shapes: [[plate of slabs.js, shape]], lamps: [[x, y, z, how large, colour]] }]. */
export const wheelParts = () => [0, 1].flatMap((level) => [true, false].map((turns) => { const b = createSlabs({ seed: turns ? 31 : 57, fine: !level }), lamps = []; (turns ? rim : core)(b, lamps); return { level, turns, shapes: b.done(), lamps }; }));

const RED = [1, 0.22, 0.16], WHITE = [1, 0.93, 0.8];
// (The lower edge first: what runs down a plate, and which way up a room is.)
const risen = (q) => (q[0][2] > q[3][2] ? [q[3], q[2], q[1], q[0]] : q);
// A strip of plates round the axis: `line` cut into `many`, all the way round or from one angle to another.
const round = (b, name, line, { many = 48, from = 0, to = TAU, off = 0, plate = {}, face = 1 }) => {
  const moved = off ? grown(line, off * face) : line;
  for (let k = 0; k < moved.length - 1; k += 1) { const [[r0, z0], [r1, z1]] = [moved[k], moved[k + 1]], out = [(z0 - z1) * face, (r1 - r0) * face], tilt = Math.hypot(...out); for (let n = 0; n < many; n += 1) { const a0 = from + ((to - from) * n) / many, a1 = from + ((to - from) * (n + 1)) / many, mid = (a0 + a1) / 2; b[plate.whole ? "slab" : "plated"](name, risen([at(r0, a0, z0), at(r0, a1, z0), at(r1, a1, z1), at(r1, a0, z1)]), [(Math.cos(mid) * out[0]) / tilt, (Math.sin(mid) * out[0]) / tilt, out[1] / tilt], plate); } }
};
const grown = (line, off) => line.map((v, n) => { let x = 0, y = 0; for (const [a, b] of [[line[n - 1], v], [v, line[n + 1]]]) if (a && b) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); x += (a[1] - b[1]) / l; y += (b[0] - a[0]) / l; } const l = Math.hypot(x, y) || 1; return [v[0] + (x / l) * off, v[1] + (y / l) * off]; });
// The same without plates: what is under them, a window band, a strip of light.
const band = (b, name, line, { many = 48, from = 0, to = TAU, fields = [1, 1], face = 1 }) => { for (let k = 0; k < line.length - 1; k += 1) for (let n = 0; n < many; n += 1) { const [[r0, z0], [r1, z1]] = [line[k], line[k + 1]], a0 = from + ((to - from) * n) / many, a1 = from + ((to - from) * (n + 1)) / many, mid = (a0 + a1) / 2; b.quad(name, risen([at(r0, a0, z0), at(r0, a1, z0), at(r1, a1, z1), at(r1, a0, z1)]), { out: [Math.cos(mid) * (z0 - z1) * face, Math.sin(mid) * (z0 - z1) * face, (r1 - r0) * face], fields }); } };
const hoop = (b, name, r, z, thick, { from = 0, to = TAU, many = 96, sides = 6 } = {}) => { if (b.fine) b.pipe(name, Array.from({ length: many + 1 }, (_, n) => at(r, from + ((to - from) * n) / many, z)), thick, sides); };
/** The ways of something that stands at `way` round the axis: along the ring, outward, up. */
const stood = (way) => ({ along: [-Math.sin(way), Math.cos(way), 0], out: [Math.cos(way), Math.sin(way), 0], up: [0, 0, 1], down: [0, 0, -1] });

// A beam from one place outward to another: `stations`: [how far out, half as wide, its foot, its top].
const girder = (b, way, stations, { most = [8, 5], glass = [], channel = 0 } = {}) => {
  const { along, up, down } = stood(way), p = ([r, half, low, high], s, top, inn = 0) => { const v = at(r, way, top ? high - (top === 2 ? 1.1 : 0) : low); return [v[0] + along[0] * s * (half - inn), v[1] + along[1] * s * (half - inn), v[2]]; };
  for (let n = 0; n < stations.length - 1; n += 1) {
    const a = stations[n], c = stations[n + 1], more = { most };
    for (const s of [-1, 1]) {
      const side = [p(a, s, 0), p(c, s, 0), p(c, s, 1), p(a, s, 1)], out = along.map((v) => v * s); b.quad("dark", side.map((v, k) => [v[0] - out[0] * 0.25, v[1] - out[1] * 0.25, v[2] + (k < 2 ? 0.1 : -0.1)]), { out });
      if (glass.includes(n)) { const cut = (t) => [side[0].map((v, k) => v + (side[3][k] - v) * t), side[1].map((v, k) => v + (side[2][k] - v) * t)], lines = [0, 0.3, 0.68, 1].map(cut), piece = (k) => [lines[k][0], lines[k][1], lines[k + 1][1], lines[k + 1][0]]; b.plated("skin", piece(0), out, more).plated("skin", piece(2), out, more); b.quad("glass", piece(1), { out, fields: [Math.max(2, Math.round((c[0] - a[0]) / 2.6)), Math.max(1, Math.round((a[3] - a[2]) * 0.1))] }); }
      else b.plated("skin", side, out, more);
    }
    b.quad("dark", [p(a, -1, 0), p(c, -1, 0), p(c, 1, 0), p(a, 1, 0)].map((v) => [v[0], v[1], v[2] + 0.25]), { out: down }); b.plated("skin", [p(a, -1, 0), p(c, -1, 0), p(c, 1, 0), p(a, 1, 0)], down, more);
    if (!channel) { b.quad("dark", [p(a, -1, 1), p(c, -1, 1), p(c, 1, 1), p(a, 1, 1)].map((v) => [v[0], v[1], v[2] - 0.25]), { out: up }); b.plated("skin", [p(a, -1, 1), p(c, -1, 1), p(c, 1, 1), p(a, 1, 1)], up, more); continue; }
    // (A channel along the top of it, with pipes in it.)
    for (const s of [-1, 1]) { const inn = (one) => one[1] - channel; b.plated("skin", [p(a, s, 1), p(c, s, 1), p(c, s, 1, inn(c)), p(a, s, 1, inn(a))], up, more); b.quad("shade", [p(a, s, 1, inn(a)), p(c, s, 1, inn(c)), p(c, s, 2, inn(c)), p(a, s, 2, inn(a))], { out: along.map((v) => -v * s), fields: [4, 1] }); }
    b.quad("dark", [p(a, -1, 2, a[1] - channel), p(c, -1, 2, c[1] - channel), p(c, 1, 2, c[1] - channel), p(a, 1, 2, a[1] - channel)], { out: up, fields: [2, 5] });
    if (b.fine) for (const [s, r] of [[-0.62, 0.3], [-0.2, 0.17], [0.05, 0.17], [0.55, 0.36]]) { const q = (one) => { const v = at(one[0], way, one[3] - 0.7); return [v[0] + along[0] * s * channel, v[1] + along[1] * s * channel, v[2]]; }; b.pipe(s > 0 ? "steel" : "shade", [q(a), q(c)], r, 10); }
  }
};

const BAYS = 72, STEP = TAU / BAYS, FRAME = 3;
const rim = (b, lamps) => {
  const { fine } = b;
  // What is under the plates, all the way round, and the plates on it.
  for (const line of Object.values(RIM)) {
    band(b, "dark", grown(line, -0.3), { many: BAYS, fields: [8, 4] });
    // (Large calm plates, three bays to a frame; one bay in five is cut up small, and one here and there is open.)
    for (let n = 0; n < BAYS; n += 1) { const busy = b.dice() < 0.2, edge = 0.06; round(b, "skin", line, { many: 1, from: (n + (n % FRAME ? 0 : edge)) * STEP, to: (n + 1 - ((n + 1) % FRAME ? 0 : edge)) * STEP, plate: busy ? { most: [6, 5], bare: 0.16 } : { most: [19, 11], bare: 0.012, field: 4.4, gap: 0.12, bevel: 0.2, lift: [0.45, 0.6] } }); }
    for (let n = 0; n < BAYS; n += FRAME) { const a = n * STEP; round(b, "shade", line, { many: 1, from: a - STEP * 0.065, to: a + STEP * 0.065, off: 0.75, plate: { whole: true, lift: 0.2, deep: 1.2, bevel: 0.16, gap: 0.02, fields: [1, 3] } }); }
  }
  // A belt of pipes and boxes where the outer wall bends, over the glass and under it.
  for (const [r, z] of [[133.9, 12.8], [134, -15.4]]) { for (const [up, thick] of [[0.7, 0.2], [0.2, 0.12], [-0.5, 0.26]]) hoop(b, "steel", r + 0.5, z + up, thick, { many: BAYS * 2, sides: 8 }); if (fine) for (let n = 0; n < BAYS; n += 1) { const way = (n + 0.25 + 0.5 * b.dice()) * STEP, { along, out, up } = stood(way); b.box("shade", at(r - 0.2, way, z - 1.1), [along, up, out], [0.5 + 1.6 * b.dice(), 2.1, 1.2], { bevel: 0.12, fields: [2, 2] }); } }
  // The grooves over and under: lights along them, pipes, and boxes that stand across.
  for (const [a, c, y, s] of [[RIM.inside.at(-1), RIM.over[0], 21.6, 1], [RIM.under.at(-1), RIM.back[0], -20.6, -1]]) {
    const [r0, r1] = [Math.min(a[0], c[0]) - 0.15, Math.max(a[0], c[0]) + 0.15]; band(b, "dark", [[r0, y], [r1, y]], { many: BAYS, fields: [12, 2], face: s }); band(b, "shade", [[r0, y], [r0, a[0] < c[0] ? a[1] : c[1]]], { many: BAYS, fields: [6, 2], face: -s }); band(b, "shade", [[r1, y], [r1, a[0] < c[0] ? c[1] : a[1]]], { many: BAYS, fields: [6, 2], face: s });
    for (const [t, thick] of [[0.24, 0.24], [0.4, 0.13], [0.78, 0.32]]) hoop(b, t > 0.5 ? "steel" : "shade", r0 + (r1 - r0) * t, y + s * 0.6, thick, { sides: 8 });
    for (let n = 0; n < BAYS; n += 1) { const way = (n + 0.5) * STEP, mid = (r0 + r1) / 2, { along, out, up, down } = stood(way), axes = [along, s > 0 ? up : down, out]; if (fine) { b.box("shade", at(mid, way + STEP * 0.42, y), axes, [0.5, 3 + b.dice(), (r1 - r0) / 2], { bevel: 0.1 }); if (b.dice() < 0.6) b.box("steel", at(mid + 0.3, way + STEP * (b.dice() - 0.5) * 0.5, y), axes, [0.7 + b.dice(), 1.1 + b.dice(), 0.8], { bevel: 0.08 }); } if (b.dice() < 0.72) { const from = way - STEP * (0.2 + 0.2 * b.dice()), to = way + STEP * 0.32; band(b, "glow", [[mid - 0.28, y + s * 0.12], [mid + 0.28, y + s * 0.12]], { many: 3, from, to, face: s }); } }
  }
  // The band of glass round the outside, three floors of window into the street's houses, with a strip of blue light over and under; here and there it is shut.
  const top = RIM.over.at(-1), foot = RIM.under[0]; band(b, "shade", [[132.4, top[1]], top], { many: BAYS, fields: [12, 1], face: -1 }); band(b, "shade", [foot, [132.4, foot[1]]], { many: BAYS, fields: [12, 1], face: -1 });
  for (let n = 0; n < BAYS; n += 1) {
    const a = n * STEP, shut = b.dice() < 0.14, wall = [[132.9, top[1]], [132.9, foot[1]]]; if (shut) round(b, "shade", wall, { many: 1, from: a, to: a + STEP, plate: { most: [6, 5], bare: 0.3 } }); else band(b, "glass", wall, { many: 1, from: a, to: a + STEP, fields: [4, 3] });
    for (const z of [foot[1] + 0.75, top[1] - 0.25]) band(b, "glow", [[133.6, z], [133.6, z - 0.4]], { many: 1, from: a, to: a + STEP });
    const { along, out, up } = stood(a); b.box("skin", at(132.8, a, foot[1]), [along, up, out], [0.55, top[1] - foot[1], 1.25], { bevel: 0.12 }); if (fine) for (const t of [0.5]) { const v = stood(a + STEP * t); b.box("shade", at(132.8, a + STEP * t, foot[1]), [v.along, up, v.out], [0.16, top[1] - foot[1], 0.55], { bevel: 0.05 }); }
  }
  // The wall towards the axis, four floors of it, with a gallery of light over and under.
  const high = RIM.inside[0], deep = RIM.back.at(-1), wall = 110.2; band(b, "shade", [[wall, high[1]], high], { many: BAYS, fields: [6, 1], face: 1 }); band(b, "shade", [deep, [wall, deep[1]]], { many: BAYS, fields: [6, 1], face: 1 });
  band(b, "panes", [[wall, deep[1]], [wall, high[1]]], { many: BAYS, fields: [6, 4], face: 1 }); for (const y of [deep[1] + 0.4, high[1] - 0.6]) band(b, "glow", [[wall - 0.12, y], [wall - 0.12, y + 0.24]], { many: BAYS, face: 1 }); for (const y of [0.2, 4.2, 8.2]) hoop(b, "shade", wall - 0.1, y, 0.16);
  for (let n = 0; n < BAYS; n += 1) { const { along, out, up } = stood(n * STEP); b.box("skin", at(wall - 1, n * STEP, deep[1]), [along, up, out], [0.5, high[1] - deep[1], 1.6], { bevel: 0.14 }); }
  // Thick collars where a spoke meets the ring, over all of it but the grooves.
  for (const spoke of SPOKES) { const way = spoke * RIGHT, half = 5.4 * RIGHT, whole = [...RIM.over, ...RIM.under]; for (const line of [RIM.inside, whole, RIM.back]) { const over = grown(line, 1.5); round(b, "skin", line, { many: 4, from: way - half, to: way + half, off: 1.5, plate: { most: [8, 8], lift: [0.2, 0.4], bare: 0.03 } }); band(b, "dark", grown(line, 1.3), { many: 4, from: way - half, to: way + half });
    for (const s of [-1, 1]) for (let k = 0; k < line.length - 1; k += 1) { const a = way + s * half, { along } = stood(a), inn = grown(line, -0.4); b.quad("shade", [at(...[inn[k][0], a, inn[k][1]]), at(over[k][0], a, over[k][1]), at(over[k + 1][0], a, over[k + 1][1]), at(inn[k + 1][0], a, inn[k + 1][1])], { out: along.map((v) => v * s), fields: [2, 3] }); }
    } }
  for (const spoke of SPOKES) girder(b, spoke * RIGHT, [[61, 8, -9.4, 2.2], [66, 7.6, -8, 2.4], [73, 7.2, -6.8, 1.6], [83, 7.2, -9, 2.6], [92, 7.2, -13, 4.8], [100, 7.4, -18, 8.8], [108, 7.8, -19.4, 10.4]], { glass: [3, 4], channel: 3.2 });
  for (const fin of FINS) { const way = fin * RIGHT; girder(b, way, [[134, 10.4, -21, 5.4], [145, 9.4, -22, -1], [152, 8, -20.4, -5], [160, 6.8, -18.4, -7.8], [168, 6, -16.6, -9], [176, 5.6, -16, -10]], { glass: [0, 2], channel: 2.4 }); mouths(b, way, lamps); }
  // The ring that holds the spokes, round the hub.
  { const line = [[58.2, 2.4], [61.6, 2.4], [62.4, 1.4], [62.4, -8.6], [61.6, -9.8], [58.2, -9.8]]; band(b, "dark", grown(line, -0.2), { many: 48 }); round(b, "skin", line, { many: 24, plate: { most: [9, 11], bare: 0.03 } }); }
  // Masts and dishes on the top of the ring, over every second spoke, and a rail along the edge of the groove.
  if (fine) for (const [k, spoke] of SPOKES.entries()) { const way = (spoke + 8.5) * RIGHT, { along, out, up } = stood(way), foot_ = at(112.6, way, 26), p = (s, t, z) => foot_.map((v, i) => v + along[i] * s + out[i] * t + up[i] * z); b.box("shade", foot_, [along, up, out], [2.4, 1.1, 1.6], { bevel: 0.14, fields: [2, 1] }); for (const [s, t, h, r] of [[-1.6, 0.6, 9, 0.09], [-0.9, -0.7, 6.4, 0.07], [0.2, 0.5, 12.5, 0.11], [1.7, -0.4, 4.6, 0.06]]) { b.pipe("steel", [p(s, t, 1), p(s, t, h)], r, 6); b.pipe("shade", [p(s, t, 1), p(s, t, 1.9)], r * 2.4, 8); } for (const h of [4.2, 7.4]) b.pipe("steel", [p(-1.2, 0.5, h), p(1.6, 0.5, h)], 0.05, 5); lamps.push([...p(0.2, 0.5, 12.7), 1.2, RED]);
    if (k % 2) dish(b, [p(5.6, 0, 0), p(5.6, 0, 2.6)], [out[0] * 0.5 + along[0] * 0.3, out[1] * 0.5 + along[1] * 0.3, 0.8], 2.6); }
  if (fine) for (const r of [115.6, 120.9]) { const z = r < 118 ? 26.4 : 27.2; for (const h of [0.55, 1.05]) hoop(b, "steel", r, z + h, 0.035, { many: BAYS * 2, sides: 4 }); for (let n = 0; n < BAYS * 6; n += 1) b.pipe("steel", [at(r, (n / (BAYS * 6)) * TAU, z - 0.1), at(r, (n / (BAYS * 6)) * TAU, z + 1.05)], 0.035, 4); }
  // Two pods that hang on the inside, and floodlights along the foot of it.
  for (const pod of [120.5, 300.5]) { const { along, out, up } = stood(pod * RIGHT); b.box("skin", at(103.4, pod * RIGHT, -21), [along, up, out], [6, 11, 4.4], { bevel: 1.2, fields: [4, 3] }); b.box("shade", at(101.6, pod * RIGHT, -23), [along, up, out], [4, 15, 2.6], { bevel: 0.6, fields: [3, 4] }); b.quad("glass", [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([s, t]) => { const v = at(98.95, pod * RIGHT, -20 + t * 6); return [v[0] + along[0] * s * 3.4, v[1] + along[1] * s * 3.4, v[2]]; }), { out: out.map((v) => -v), fields: [3, 2] }); }
  for (let n = 0; n < 24; n += 1) { const way = (n + 0.25) * (TAU / 24); lamps.push([...at(135.8, way, foot[1] - 0.8), 1.6, WHITE]); if (fine) { const { along, out, up } = stood(way); b.box("shade", at(134.8, way, foot[1] - 1.3), [along, up, out], [0.5, 0.7, 0.9], { bevel: 0.08 }); } } for (const fin of FINS) lamps.push([...at(177.4, fin * RIGHT, -8.4), 4, RED]);
};
// A dish on a post, looking along `way`.
const dish = (b, [foot, top], way, r) => { const l = Math.hypot(...way), w = way.map((v) => v / l), x = [w[1], -w[0], 0], m = Math.hypot(...x) || 1, u = x.map((v) => v / m), v_ = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]], p = (a, k, off) => top.map((c, i) => c + (u[i] * Math.cos(a) + v_[i] * Math.sin(a)) * r * k + w[i] * off); b.pipe("shade", [foot, top], 0.22, 10); for (const [name, off, s] of [["skin", 0.06, 1], ["shade", 0, -1]]) for (let ring = 0; ring < 4; ring += 1) for (let n = 0; n < 20; n += 1) { const a = (n / 20) * TAU, c = ((n + 1) / 20) * TAU, k0 = ring / 4 + 0.001, k1 = (ring + 1) / 4, deep = (k) => off + 0.32 * r * k * k; b.quad(name, [p(a, k0, deep(k0)), p(c, k0, deep(k0)), p(c, k1, deep(k1)), p(a, k1, deep(k1))], { out: w.map((q) => q * s) }); } b.pipe("steel", [p(0, 0, 0.1), p(0, 0, r * 0.75)], 0.05, 6); b.pipe("steel", [p(0, 0, r * 0.7), p(0, 0, r * 0.82)], 0.16, 8); };
// Two berths for small craft at the end of a fin.
const mouths = (b, way, lamps) => { const { along, out, up } = stood(way), off = (r, s, z) => { const v = at(r, way, z); return [v[0] + along[0] * s, v[1] + along[1] * s, v[2]]; }; b.quad("shade", [off(176, -5.6, -16), off(176, 5.6, -16), off(176, 5.6, -10), off(176, -5.6, -10)], { out, fields: [4, 2] }); for (const s of [-2.7, 2.7]) { b.pipe("skin", [off(175.6, s, -13), off(177.6, s, -13)], 2.1, 20); b.pipe("glow", [off(177.4, s, -13), off(177.68, s, -13)], 1.75, 20); b.box("dark", off(177.7, s, -13), [along, out, up], [1.2, 0.05, 1.2]); lamps.push([...off(178.2, s, -13), 2.2, WHITE]); } };

const core = (b, lamps) => {
  const sides = (r) => (r > 40 ? 36 : r > 19 ? 24 : r > 9 ? 16 : 12), most = (r) => (r > 40 ? [10, 9] : r > 19 ? [7, 7] : r > 9 ? [5, 8] : [4, 9]);
  for (const line of Object.values(CORE)) { const r = Math.max(...line.map((v) => v[0])), many = sides(r); band(b, "dark", grown(line, -0.2), { many: many * 2, fields: [2, 3] }); round(b, "skin", line, { many, plate: { most: most(r), lift: r > 9 ? [0.2, 0.42] : [0.12, 0.22], bare: r > 9 ? 0.07 : 0.03, gap: r > 9 ? 0.09 : 0.05 } }); }
  // Glass between the decks: floors of it, with posts before them.
  const glass = (r, top, low, many, fields, name = "glass", posts = 0.35) => { band(b, name, [[r, top], [r, low]], { many, fields }); for (let n = 0; n < many; n += 1) { const { along, out, up } = stood((n / many) * TAU); b.box("skin", at(r - 0.2, (n / many) * TAU, low), [along, up, out], [posts, top - low, 0.9], { bevel: 0.1 }); } for (const z of [top - 0.35, low + 0.3]) band(b, "glow", [[r + 0.12, z + 0.1], [r + 0.12, z - 0.1]], { many: many * 2 }); };
  glass(14.2, 43.6, 34.6, 16, [2, 3]); glass(16.8, 22, 16.2, 16, [2, 2]); glass(21.4, -19.4, -56, 16, [3, 10], "panes", 0.8); glass(29.2, -61, -70.6, 24, [3, 3], "panes", 0.4); glass(57, 5, -10.4, 36, [4, 4], "panes", 0.4);
  // The two grooves on the disc, and the one under it.
  for (const [r0, r1, y, s] of [[36.4, 45, 5, 1], [42, 47, -11.8, -1]]) {
    band(b, "dark", s > 0 ? [[r0, y], [r1, y]] : [[r0, y], [r1, y]], { many: 72, fields: [3, 4], face: s }); band(b, "shade", [[r0, y], [r0, y + s * 1.6]], { many: 36, fields: [3, 1], face: -s }); band(b, "shade", [[r1, y], [r1, y + s * 1.5]], { many: 36, fields: [3, 1], face: s }); hoop(b, "steel", r0 + (r1 - r0) * 0.3, y + s * 0.4, 0.3, { many: 72, sides: 8 }); hoop(b, "shade", r0 + (r1 - r0) * 0.42, y + s * 0.3, 0.17, { many: 72 }); hoop(b, "steel", r0 + (r1 - r0) * 0.86, y + s * 0.4, 0.22, { many: 72, sides: 8 });
    for (let n = 0; n < 36; n += 1) { const way = (n + 0.5) * (TAU / 36), { along, out, up, down } = stood(way), axes = [along, s > 0 ? up : down, out], r = r0 + (r1 - r0) * 0.64; if (n % 4) band(b, "glow", [[r - 0.2, y + s * 0.1], [r + 0.2, y + s * 0.1]], { many: 1, from: way - TAU / 90, to: way + TAU / 90, face: s }); if (b.fine && b.dice() < 0.7) b.box("shade", at(r0 + (r1 - r0) * (0.2 + 0.5 * b.dice()), way + 0.05, y), axes, [0.6 + b.dice(), 0.8 + b.dice(), 0.7 + b.dice()], { bevel: 0.08 }); }
  }
  // Long ribs up the towers, and what stands beside them: three spires over the deck and three under the plate.
  for (const [r0, z0, r1, z1, many, w] of [[13.3, 57, 8.6, 65.5, 6, 0.5], [7.1, 66.5, 5.6, 80, 6, 0.4], [12.4, -75, 12.1, -95, 8, 0.7], [11.6, -96.5, 10.1, -118.6, 8, 0.6], [8.4, -126.5, 6.8, -143, 6, 0.45]]) for (let n = 0; n < many; n += 1) { const way = (n / many) * TAU, { along, out } = stood(way), v = at(r1, way, z1), u = at(r0, way, z0), axis = [v[0] - u[0], v[1] - u[1], v[2] - u[2]], l = Math.hypot(...axis); b.box("shade", u, [along, axis.map((x) => x / l), out], [w, l, w], { bevel: 0.1, fields: [1, 6] }); if (n % 2) b.box("glow", u, [along, axis.map((x) => x / l), out], [w * 0.22, l * 0.8, w + 0.06]); }
  const spire = (way, r, z, tip, wide) => { const { along, out } = stood(way), s = Math.sign(tip - z), long = Math.abs(tip - z), mid = at(r, way, 0), rows = [[1, 0], [1, 0.12], [0.86, 0.14], [0.78, 0.36], [0.64, 0.38], [0.54, 0.62], [0.4, 0.64], [0.28, 0.9], [0.1, 1]], p = (n, k) => { const a = (k / 8) * TAU + TAU / 16, q = wide * rows[n][0]; return [mid[0] + (along[0] * Math.cos(a) + out[0] * Math.sin(a)) * q, mid[1] + (along[1] * Math.cos(a) + out[1] * Math.sin(a)) * q, z + s * long * rows[n][1]]; }; for (let n = 0; n < rows.length - 1; n += 1) for (let k = 0; k < 8; k += 1) { const a = ((k + 0.5) / 8) * TAU + TAU / 16, way_ = [along[0] * Math.cos(a) + out[0] * Math.sin(a), along[1] * Math.cos(a) + out[1] * Math.sin(a), 0], step = rows[n + 1][1] - rows[n][1] < 0.03; b.slab(step ? "shade" : "skin", [p(n, k), p(n, k + 1), p(n + 1, k + 1), p(n + 1, k)], step ? [0, 0, s] : way_, { lift: 0.14, gap: 0.05, bevel: 0.06, field: 2.4 }); } lamps.push([mid[0], mid[1], tip + s * 0.6, 2, RED]); };
  for (const [way, tip] of [[90, 88], [210, 90], [330, 86]]) spire(way * RIGHT, 14.3, 52, tip, 3); for (const [way, tip] of [[0, -112], [135, -118], [225, -133]]) spire(way * RIGHT, 20, -73, tip, 3.6);
  for (const [x, y, z0, z1, r] of [[0, 0, 100, 113, 0.42], [0, 0, 112, 120.4, 0.16], [1.6, 0.5, 97, 108, 0.1], [-1.2, 1.2, 97, 104, 0.09], [0, 0, -204, -214, 0.7], [0, 0, -213, -221.6, 0.25]]) b.pipe("steel", [[x, y, z0], [x, y, z1]], r, 10); lamps.push([0, 0, 120.8, 3, RED], [0, 0, -222, 3, RED]);
};

/** The outside of a harbour, `r` round and `deep` long from its mouth at `z`, along z: plates in hoops, with ribs, pipes and a row of windows on each side. */
export const harbourPlates = (r, z, deep) => {
  const b = createSlabs({ seed: 83, lamps: 1 }), out = r * 1.12, line = [[r * 0.86, z + deep + 4], [out, z + deep], [out, z + 2], [r, z]], bays = Math.round((deep - 2) / 7), many = 24;
  band(b, "dark", grown(line, -0.3), { many: many * 2, fields: [2, 6] }); round(b, "skin", [line[0], line[1]], { many, plate: { most: [9, 9] } }); round(b, "skin", [line[2], line[3]], { many, plate: { most: [9, 9], bare: 0 } });
  band(b, "shade", [[r + 0.1, z], [r * 0.8, z]], { many: 48, fields: [1, 2] });
  for (let n = 0; n < bays; n += 1) { const y1 = line[1][1] - ((deep - 2) * n) / bays, y0 = line[1][1] - ((deep - 2) * (n + 1)) / bays; for (let k = 0; k < many; k += 1) { const a = (k / many) * TAU, to = ((k + 1) / many) * TAU, glass = n > 0 && n < bays - 1 && [0, 11, 12, 23].includes(k); if (glass) { band(b, "panes", [[out - 0.1, y1], [out - 0.1, y0]], { many: 1, from: a, to, fields: [2, 3] }); continue; } const busy = b.dice() < 0.22; round(b, "skin", [[out, y1], [out, y0]], { many: 1, from: a, to, plate: busy ? { most: [3.4, 4], bare: 0.3 } : { most: [9, 8], bare: 0.03, lift: [0.35, 0.5] } }); }
    round(b, "shade", [[out + 0.7, y1 + 0.45], [out + 0.7, y1 - 0.45]], { many, plate: { whole: true, lift: 0.2, deep: 1.2, bevel: 0.14, gap: 0.02 } }); }
  for (let k = 0; k < 4; k += 1) { const way = (k + 0.5) * (TAU / 4), { along } = stood(way); for (const [s, thick] of [[-0.9, 0.34], [-0.1, 0.2], [0.5, 0.2]]) { const p = (y) => { const v = at(out + 1.1, way, y); return [v[0] + along[0] * s, v[1] + along[1] * s, y]; }; b.pipe(s < -0.5 ? "steel" : "shade", [p(z + 3), p(z + deep)], thick, 10); } }
  return b.done();
};

/*! Open Historia — the tall houses of a grown city, each kind of them, and the market hall of a town © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// ground/houses.js says which stands where. The teal one with the gabled roof, the cream one with balconies all round and the white frame are after a waterfront,
// the dark one with the slanting top and the stepped one of stone after the skyline of a huge old city, the two white shafts with bridges after a white tower, the
// seat of the government after a white citadel, the black tower after another, the four towers in a garden after a city by a river and the estate after blocks of flats round a garden, all of them CC0 models from Meshy: built after them, not loaded.
import { hash } from "../ground/land.js";
import { SHIPPED } from "../human/tones.js";
import { greatTower } from "./greatTower.js";
import { FLOOR, GROUND_FLOOR } from "./plan.js";
import { circle, KIND, rounded } from "./shapes.js";
import { ROOM } from "./shopRoom.js";
import { roundShop } from "./shopSpots.js";
import { DOORWAY, WINDOW } from "./seatInside.js";

const { printed, panel, metal, glass, wall, paving, grass, lamp, shop, solar, paint, office, darkOffice } = KIND;
// (Walls are cast from the ground of the place, `castOf`; plates, marks and lines of light are the same everywhere: human/tones.js. One glass for all.)
const { white: WHITE, dark: BLACK, steel: STEEL, orange: ORANGE, blue: GLOW } = SHIPPED, PLATE = "#dddbd5", GREY = "#a19d96", PANE = "#56707e", DARK = "#3a4046", LEAFY = "#55762c", FLAT = "#a9a59d";
const castOf = (b, h, only = [2, 1, 2, 0]) => b.clays[only[Math.floor(h.luck * 89) % only.length]];
const PLAIN = ["round", "fins", "stone", "garden"], floorAt = (f) => GROUND_FLOOR + f * FLOOR;

export const balcony = (b, x, z, w, y, side, hex) => { b.box(x, z + side * 0.75, w, 0.75, y - 0.18, y, panel, WHITE).box(x, z + side * 1.44, w, 0.05, y, y + 1.02, paint, hex); for (const s of [-1, 1]) b.box(x + s * (w - 0.05), z + side * 0.75, 0.05, 0.72, y, y + 1.02, paint, hex); };
export const roofThings = (b, h, high, luck) => {
  if (luck > 0.35) b.box(h.x - h.w * 0.35, h.z, 1.7, 2.2, high, high + 2.4, panel, GREY, { r: 0.2 }); b.box(h.x + h.w * 0.3, h.z - h.d * 0.4, 1.1, 0.8, high, high + 1.1, metal, STEEL);
  if (luck < 0.6) for (let n = 0; n < 3; n += 1) { const z = h.z - h.d * 0.45 + n * 2.3; b.quad([[h.x + h.w * 0.1, high + 0.5, z + 0.9], [h.x + h.w * 0.75, high + 0.5, z + 0.9], [h.x + h.w * 0.75, high + 1.2, z - 0.7], [h.x + h.w * 0.1, high + 1.2, z - 0.7]], solar, "#ffffff", { both: true }); }
};
// Round, with fins of steel, of printed stone, or with gardens on some of its floors.
const plain = (b, h, trees) => {
  const look = PLAIN.indexOf(h.kind), r = [4.2, 1.2, 0.6, 5][look], hex = [PLATE, GREY, castOf(b, h), PLATE][look], luck = (h.luck * 7.7) % 1, base = rounded(h.x, h.z, h.w - 1.1, h.d - 1.1, r), out = rounded(h.x, h.z, h.w, h.d, r), tint = "#6f8894";
  shopFloor(b, h, base, GROUND_FLOOR - 0.5, WHITE, luck); b.block(rounded(h.x, h.z, h.w + 1.2, h.d + 1.2, r + 0.8), GROUND_FLOOR - 0.5, GROUND_FLOOR, panel, hex, { under: true, top: grass, lid: LEAFY });
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.bar([h.x + sx * (h.w - 0.6 - r * 0.3), 0, h.z + sz * (h.d - 0.6 - r * 0.3)], [h.x + sx * (h.w - 0.6 - r * 0.3), GROUND_FLOOR - 0.4, h.z + sz * (h.d - 0.6 - r * 0.3)], 0.38, printed, hex, { sides: 12 });
  const shaft = (w, d, from, floors, own) => {
    const line = rounded(h.x, h.z, w, d, Math.min(own, w * 0.9)), skin = rounded(h.x, h.z, w - 0.55, d - 0.55, Math.max(0.02, Math.min(own, w * 0.9) - 0.5));
    for (let f = 0; f < floors; f += 1) {
      const y = from + f * FLOOR, garden = look === 3 && f % 7 === 5;
      if (look === 2) { b.walls(line, y, y + FLOOR, wall, hex, { luck: 0.5 + luck / 2 }); if (f % 4 === 3) b.block(rounded(h.x, h.z, w + 0.25, d + 0.25, own), y + FLOOR - 0.2, y + FLOOR + 0.12, panel, WHITE, { under: true }); continue; }
      const face = garden ? rounded(h.x, h.z, w - 2.6, d - 2.6, own) : skin; b.walls(face, y, y + FLOOR, office, tint, { luck });
      // (Every floor's edge stands out a little: that is what the eye counts them by.)
      b.block(line, y - 0.2, y + 0.16, panel, hex, { under: true, top: panel, lid: "#b7b4ad" });
      if (garden) { b.band(line, face, y + 0.17, grass, LEAFY).walls(line, y + 0.16, y + 1, panel, hex); for (let n = 0; n < line.length; n += 2) { const [x, z] = line[n]; trees.push({ x: h.x + (x - h.x) * 0.88, y: y + 0.2, z: h.z + (z - h.z) * 0.88, r: 0.9 + hash(n, f, 3) * 0.5, bush: true }); } }
      else if (look === 0 && f % 2 === 0) for (const side of [-1, 1]) { const x = h.x + (hash(f, Math.round(h.x), side) - 0.5) * (w - 4); b.box(x, h.z + side * (d + 0.5), 3, 0.75, y - 0.2, y + 0.16, panel, hex).box(x, h.z + side * (d + 1.2), 3, 0.05, y + 0.16, y + 1.15, paint, hex); }
    }
    if (look === 1) { const top = from + floors * FLOOR; for (let n = 0, long = line.length; n < long; n += 1) { const [ax, az] = line[n], [bx, bz] = line[(n + 1) % long], far = Math.hypot(bx - ax, bz - az), many = Math.max(1, Math.round(far / 1.5)); for (let k = 0; k < many; k += 1) { const x = ax + ((bx - ax) * k) / many, z = az + ((bz - az) * k) / many; b.box(x, z, 0.07, 0.07, from, top, metal, n % 9 ? STEEL : ORANGE); } } }
    const top = from + floors * FLOOR; b.block(line, top - 0.2, top + 0.2, panel, hex, { under: true }).walls(line, top + 0.2, top + 1.2, panel, hex).walls(rounded(h.x, h.z, w - 0.3, d - 0.3, own), top + 0.2, top + 1.2, panel, hex, { inside: true }).band(line, rounded(h.x, h.z, w - 0.3, d - 0.3, own), top + 1.2, panel, hex); return top;
  };
  let top = shaft(h.w, h.d, GROUND_FLOOR, h.floors - 1, r); if (h.top) top = shaft(h.w * 0.62, h.d * 0.66, top, h.top, Math.min(r, 3)); roofThings(b, { ...h, w: h.w * 0.6, d: h.d * 0.6 }, top + 0.2, h.luck);
  if (h.floors > 22) b.bar([h.x, top, h.z], [h.x, top + 14 + h.luck * 9, h.z], 0.22, metal, STEEL, { r2: 0.05 });
};

// An outline that can be asked for a little wider (k > 0) or narrower: with round corners, or with its corners cut off.
const roundly = (x, z, w, d, r, steps = 4) => (k = 0) => rounded(x, z, w + k, d + k, Math.max(0.02, r + k), 0, steps);
const cut = (x, z, w, d, c) => (k = 0) => { const a = w + k, b = d + k, e = c + k * 0.6; return [[a, b - e], [a - e, b], [e - a, b], [-a, b - e], [-a, e - b], [e - a, -b], [a - e, -b], [a, e - b]].map(([px, pz]) => [x + px, z + pz]); };
/** The ground floor of a house, shops with a window all round, and where it has one to look into (shopSpots.js: `h.shop`) that is left out. */
export const shopFloor = (b, h, line, top, hex, luck) => {
  if (!h.shop) return b.walls(line, 0, 0.4, paint, "#4a4845").walls(line, 0.4, top, shop, hex, { luck });
  const round = roundShop(line, h.shop), { x, z, side } = h.shop, w = ROOM.half; b.walls(round, 0, 0.4, paint, "#4a4845", { open: true }).walls(round, 0.4, top, shop, hex, { luck, open: true, whole: line }); if (top > ROOM.top) b.quad([[x - side * w, ROOM.top, z], [x + side * w, ROOM.top, z], [x + side * w, top, z], [x - side * w, top, z]], panel, hex); return b;
};
const foot = (b, h, line, hex, luck) => { shopFloor(b, h, line(-1.1), GROUND_FLOOR - 0.5, WHITE, luck).block(line(1.1), GROUND_FLOOR - 0.5, GROUND_FLOOR, panel, hex, { under: true, top: grass, lid: LEAFY }); for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.bar([h.x + sx * (h.w - 1.4), 0, h.z + sz * (h.d - 1.4)], [h.x + sx * (h.w - 1.4), GROUND_FLOOR - 0.4, h.z + sz * (h.d - 1.4)], 0.34, printed, hex, { sides: 10 }); };
// A low wall round the edge of a roof, with the roof behind it.
const edge = (b, line, y, high, hex, lid = FLAT, top = paving) => b.walls(line(), y, y + high, panel, hex).walls(line(-0.3), y, y + high, panel, hex, { inside: true }).band(line(), line(-0.3), y + high, panel, hex).flat(line(-0.3), y + 0.03, top, lid);
const greens = (b, h, w, d, y, many, trees) => { for (let n = 0; n < many; n += 1) trees.push({ x: h.x + (hash(n, Math.round(h.x), 13) - 0.5) * w * 1.7, y, z: h.z + (hash(n, Math.round(h.z), 14) - 0.5) * d * 1.7, r: 0.8 + hash(n, 1, 12) * 0.7, bush: true }); };
const machines = (b, h, w, d, y) => { b.box(h.x - w * 0.2, h.z, w * 0.3, d * 0.42, y, y + 2.6, panel, GREY).box(h.x + w * 0.5, h.z + d * 0.3, 1.3, 1, y, y + 1.3, metal, STEEL).box(h.x + w * 0.45, h.z - d * 0.4, 1.6, 0.9, y, y + 0.9, panel, "#b9bbb9"); };
// Upright bars along the four sides of a house, as far apart as `every` says, `out` in front of the wall.
const uprights = (b, h, { every, wide, deep, out, from, to, kind, hex, w = h.w, d = h.d, ends = true }) => { for (const [half, far, along] of [[w, d, true], [d, w, false]]) { const many = Math.max(2, Math.round((half * 2) / every)); for (let n = ends ? 0 : 1; n <= many - (ends ? 0 : 1); n += 1) { const t = -half + (2 * half * n) / many; for (const s of [-1, 1]) if (along) b.box(h.x + t, h.z + s * (far + out), wide, deep, from, to, kind, hex); else b.box(h.x + s * (far + out), h.z + t, deep, wide, from, to, kind, hex); } } };

/** The market hall in the middle of some plots of low houses, after a low white building from Meshy (CC0): one floor of windows under a thick white edge, two gates, planted boxes, solar panels and air machines on its roof. */
export const hall = (b, h, trees) => {
  const { x, z, w, d } = h, f = h.look % 2 ? 1 : -1, white = PLATE, dark = BLACK, glow = GLOW, line = roundly(x, z, w, d, 3.2), luck = (h.luck * 7.7) % 1, box = (l, s, a, c, y0, y1, kind, hex, how) => b.box(x + f * l, z + f * s, a, c, y0, y1, kind, hex, how);
  b.block(line(0.3), 0, 0.3, panel, dark).walls(line(0.31), 0.16, 0.22, lamp, glow).walls(line(), 0.3, 1, panel, white).band(line(), line(-0.25), 1, panel, white).walls(line(-0.25), 1, 3.9, shop, white, { luck }).walls(line(-0.1), 3.75, 4.15, panel, dark).flat(line(-0.1), 3.75, panel, dark, { down: true }).block(line(0.35), 4.1, 5.1, panel, white, { under: true, top: panel, lid: "#454b50" }).walls(line(-0.4), 5.1, 5.35, panel, dark).walls(line(-0.6), 5.1, 5.35, panel, dark, { inside: true }).band(line(-0.4), line(-0.6), 5.35, panel, dark);
  for (const l of [-0.62, 0.28, 0.74]) for (const s of [-1, 1]) box(l * w, s * (d - 0.12), 0.45, 0.2, 1, 3.9, panel, white);
  // (The gate, with a round white frame, and a lit line on the ground before it; planted boxes either side.)
  const g = -w * 0.18; for (const e of [-1, 1]) { box(g + e * 1.75, d + 0.35, 0.45, 0.75, 0, 3.7, panel, white, { r: 0.2 }); box(g + e * 0.66, d + 0.3, 0.62, 0.08, 0.1, 3, metal, "#59626a"); box(g + e * 1.28, d + 0.42, 0.04, 0.04, 0.3, 2.9, lamp, glow); } box(g, d + 0.35, 2.2, 0.75, 3.05, 3.95, panel, white, { r: 0.2 }); box(g, d + 1.13, 1.1, 0.03, 3.4, 3.5, lamp, glow); box(g, d + 1.9, 2.1, 0.05, 0.004, 0.03, lamp, glow);
  for (const l of [-w * 0.66, w * 0.5]) { box(l, d + 0.75, 2.4, 0.55, 0, 0.75, panel, white, { r: 0.3, top: grass, lid: LEAFY }); for (let n = 0; n < 4; n += 1) trees.push({ x: x + f * (l - 1.6 + n * 1.05), y: 0.65, z: z + f * (d + 0.75), r: 0.45 + 0.25 * hash(n, Math.round(x + l), 6), bush: true }); }
  // (At one end the way in for goods.)
  box(w + 0.35, 0, 0.6, 2, 0, 3.6, panel, white, { r: 0.2 }); box(w + 0.92, 0, 0.06, 1.5, 0.1, 2.9, metal, "#59626a"); for (const s of [-1, 1]) box(w + 0.98, s * 1.62, 0.04, 0.07, 0.2, 3, lamp, SHIPPED.warm);
  for (let n = 0; n < 7; n += 1) for (const s of [-1, 1]) { const l = (n - 3) * 1.55 - 1, px = x + l, pz = z + s * 1.35; b.quad([[px - 0.7, 5.35, pz + 1.15], [px + 0.7, 5.35, pz + 1.15], [px + 0.7, 5.85, pz - 1.05], [px - 0.7, 5.85, pz - 1.05]], solar, "#ffffff", { both: true }); }
  for (const [l, s, a, c, tall] of [[-w * 0.78, -0.4, 1.3, 1.6, 1.3], [w * 0.62, 0.9, 1.5, 1.1, 1.5], [w * 0.8, -d * 0.45, 1, 0.8, 0.9]]) { box(l, s, a, c, 5.1, 5.1 + tall, panel, white, { r: 0.3 }); box(l, s, a * 0.7, c + 0.03, 5.4, 5.1 + tall * 0.7, metal, dark); }
  const [mx, mz] = [x + f * w * 0.42, z - f * d * 0.5]; b.bar([mx, 5.1, mz], [mx, 9.4, mz], 0.08, metal, STEEL, { r2: 0.03 }).lathe(mx + f * 1.5, mz, [[5.1, 0.12], [6.1, 0.1], [6.2, 0.2], [6.5, 0.75], [6.75, 1], [6.78, 0.96], [6.5, 0.6], [6.35, 0.02]], panel, white, { sides: 20 });
};
/** The lights before the seat of the government, which stands at `h`. */
export const seatLights = (h) => { const f = h.look ? 1 : -1; return [[-5.5, 13.5], [5.5, 13.5], [-15, 9], [15, 9]].map(([l, s]) => ({ x: h.x + f * l, y: 3, z: h.z + f * s, tint: SHIPPED.cool, power: 60, reach: 26 })); };
/** The colours of the night quarter's pictures and lamps, by a house's `look`: cool blue, and on some a little orange. Its lines of light are blue throughout. */
export const NEON = [SHIPPED.blue, "#8fcdf6", SHIPPED.orange, SHIPPED.blue];

const KINDS = {
  // Of washed clay, its corners cut off, a balcony all round every floor; on top two smaller floors with gardens before them.
  cream(b, h, trees) {
    const hex = b.clays[[2, 1, 2][h.look % 3]], line = cut(h.x, h.z, h.w, h.d, Math.min(h.w, h.d) * 0.44), luck = 0.5 + ((h.luck * 7.7) % 1) / 2, top = floorAt(h.floors - 1), face = Math.min(h.w * 0.34, 5); foot(b, h, line, hex, luck);
    b.walls(line(-1.35), GROUND_FLOOR, top, wall, hex, { luck });
    for (let f = 0; f < h.floors - 1; f += 1) { const y = floorAt(f); b.block(line(), y - 0.2, y + 0.06, panel, hex, { under: true, top: paving, lid: FLAT }).walls(line(), y + 0.06, y + 0.98, panel, f % 5 === 4 ? WHITE : hex).walls(line(-0.14), y + 0.06, y + 0.98, panel, hex, { inside: true }).band(line(), line(-0.14), y + 0.98, panel, hex); }
    for (const s of [-1, 1]) { b.box(h.x, h.z + s * (h.d - 0.62), face, 0.72, GROUND_FLOOR, top, wall, hex, { luck: luck * 0.98 }); for (const e of [-1, 1]) b.box(h.x + e * face, h.z + s * (h.d + 0.02), 0.28, 0.2, GROUND_FLOOR, top + 1, panel, WHITE); b.box(h.x + s * (h.w - 0.4), h.z, 0.55, 0.9, GROUND_FLOOR, top + 1, panel, WHITE); }
    for (const [x, z] of line(-0.3)) b.bar([x, GROUND_FLOOR, z], [x, top, z], 0.24, panel, WHITE, { sides: 8 });
    edge(b, line, top, 1.1, hex, LEAFY, grass); greens(b, h, h.w * 0.95, h.d * 0.95, top, 9, trees); if (h.room < 9) return;
    const second = cut(h.x, h.z, h.w * 0.74, h.d * 0.72, h.d * 0.3), third = cut(h.x, h.z, h.w * 0.5, h.d * 0.48, h.d * 0.2); b.walls(second(), top, top + FLOOR, wall, hex, { luck }).block(second(0.5), top + FLOOR - 0.1, top + FLOOR + 0.25, panel, WHITE, { under: true, top: grass, lid: LEAFY }).walls(third(), top + FLOOR, top + FLOOR * 2, panel, hex); edge(b, third, top + FLOOR * 2, 0.7, WHITE); greens(b, h, h.w * 0.7, h.d * 0.7, top + FLOOR + 0.2, 6, trees);
  },
  // Glass between white uprights, a round balcony at each corner, and a roof with a gable and a tall window in it.
  teal(b, h, trees) {
    const line = roundly(h.x, h.z, h.w, h.d, 1.6, 3), top = floorAt(h.floors - 1), luck = (h.luck * 7.7) % 1, tint = PANE; foot(b, h, line, WHITE, luck); b.walls(line(-0.7), GROUND_FLOOR, top, darkOffice, tint, { luck });
    uprights(b, h, { every: 3, wide: 0.2, deep: 0.3, out: -0.45, from: GROUND_FLOOR, to: top, kind: panel, hex: WHITE, ends: false }); for (const s of [-1, 1]) b.box(h.x, h.z + s * (h.d - 0.3), 1.1, 0.45, GROUND_FLOOR, top + 1, wall, castOf(b, h), { luck: 0.8 });
    for (let f = 0; f < h.floors; f += 1) { const y = floorAt(f); b.block(line(-0.45), y - 0.14, y + 0.12, panel, WHITE, { under: true }); if (f < h.floors - 1) for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const own = rounded(h.x + sx * (h.w - 1.45), h.z + sz * (h.d - 1.45), 1.75, 1.75, 1.7, 0, 2); b.block(own, y - 0.18, y + 0.1, panel, WHITE, { under: true }).block(own, y + 0.1, y + 1, panel, b.clays[2], { top: panel, lid: FLAT }); } }
    edge(b, line, top, 1.1, WHITE); greens(b, h, h.w * 0.9, h.d * 0.9, top, 4, trees); if (h.room < 14) return;
    const w = h.w * 0.76, d = h.d * 0.76, second = roundly(h.x, h.z, w, d, 0.3), rise = 6.5, y0 = top + FLOOR * 2, up = (t) => y0 + rise * (1 - Math.abs(2 * t - 1)) ** 1.3, N = 12; b.walls(second(-0.3), top, y0, darkOffice, tint, { luck }); uprights(b, h, { every: 2.4, wide: 0.24, deep: 0.3, out: 0, from: top, to: y0, kind: panel, hex: WHITE, w, d }); b.block(second(0.35), y0 - 0.3, y0 + 0.1, panel, WHITE, { under: true });
    b.sheet((u, v) => [h.x + (2 * u - 1) * (w + 0.6), up(u) + 0.35, h.z + (1 - 2 * v) * (d + 0.6)], 14, 1, panel, b.clays[0], { thick: 0.3, skin: (u, v) => [u * w * 2, v * d * 2], inner: [panel, WHITE] });
    for (const s of [-1, 1]) for (let n = 0; n < N; n += 1) { const [t0, t1] = [n / N, (n + 1) / N], x = (t) => h.x + s * (2 * t - 1) * w, z = h.z + s * d, arch = (t) => y0 - 5.4 + 8.8 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)), wx = (t) => h.x + s * (2 * t - 1) * w * 0.3; b.quad([[x(t0), y0, z], [x(t1), y0, z], [x(t1), up(t1), z], [x(t0), up(t0), z]], panel, WHITE).quad([[wx(t0), y0 - 5.4, z + s * 0.36], [wx(t1), y0 - 5.4, z + s * 0.36], [wx(t1), arch(t1), z + s * 0.36], [wx(t0), arch(t0), z + s * 0.36]], darkOffice, PANE, { luck }); const e = 1.16; b.quad([[h.x + (wx(t0) - h.x) * e, y0 - 5.4, z + s * 0.32], [h.x + (wx(t1) - h.x) * e, y0 - 5.4, z + s * 0.32], [h.x + (wx(t1) - h.x) * e, arch(t1) + 0.5, z + s * 0.32], [h.x + (wx(t0) - h.x) * e, arch(t0) + 0.5, z + s * 0.32]], panel, PLATE); }
    for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.bar([h.x + sx * w, y0, h.z + sz * d], [h.x + sx * w, y0 + 5.5, h.z + sz * d], 0.3, panel, WHITE, { sides: 8, r2: 0.03 });
  },
  // Dark blue glass deep behind a white frame.
  frame(b, h) {
    const line = roundly(h.x, h.z, h.w, h.d, 0), top = floorAt(h.floors - 1), luck = (h.luck * 7.7) % 1, hex = [PLATE, b.clays[2], PLATE, GREY][h.look], belt = Math.round(h.floors * 0.62); foot(b, h, line, hex, luck); b.walls(line(-0.75), GROUND_FLOOR, top, darkOffice, PANE, { luck });
    uprights(b, h, { every: 4.6, wide: 0.24, deep: 0.42, out: -0.42, from: GROUND_FLOOR, to: top, kind: panel, hex, ends: false }); for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.box(h.x + sx * (h.w - 0.5), h.z + sz * (h.d - 0.5), 0.56, 0.56, GROUND_FLOOR, top, panel, hex);
    for (let f = 1; f < h.floors - 1; f += 1) { const y = floorAt(f), wide = f === belt; b.block(line(wide ? 0.12 : -0.2), y - (wide ? 0.7 : 0.18), y + (wide ? 0.5 : 0.16), panel, hex, { under: true }); if (wide) b.walls(line(0.14), y - 0.16, y - 0.04, paint, ORANGE); }
    b.block(line(0.1), top - 0.7, top, panel, hex, { under: true }); edge(b, line, top, 1.7, hex); machines(b, h, h.w * 0.8, h.d * 0.8, top + 0.03);
  },
  // Dark glass: one side goes up straight, the other bends in towards the top, which slants.
  wing(b, h) {
    const luck = (h.luck * 7.7) % 1, side = h.look % 2 ? 1 : -1, top = floorAt(h.floors - 1), slant = Math.min(6, h.room * 0.5), w = h.w - 0.4, d = h.d - 0.4, tint = PANE, light = PLATE, N = h.floors, base = roundly(h.x, h.z, h.w, h.d, 0.4); foot(b, h, base, GREY, luck);
    const bend = (v) => { const t = Math.max(0, (v - 0.5) / 0.5); return w - w * 0.95 * t ** 2.2; }, yAt = (u, v) => GROUND_FLOOR + (top - GROUND_FLOOR) * v + slant * (1 - u) * v ** 4, at = (u, v, z) => [h.x + side * (-w + (bend(v) + w) * u), yAt(u, v), z];
    const face = (own, nu, nv, kind, hex, skin) => b.sheet(side > 0 ? own : (u, v) => own(1 - u, v), nu, nv, kind, hex, { luck, skin: skin && (side > 0 ? skin : (u, v) => skin(1 - u, v)) });
    face((u, v) => at(u, v, h.z + d), 3, N, darkOffice, tint, (u, v) => [-(u * (bend(v) + w)), yAt(u, v)]); face((u, v) => at(1 - u, v, h.z - d), 3, N, darkOffice, tint, (u, v) => [u * (bend(v) + w), yAt(1 - u, v)]);
    face((u, v) => at(1, v, h.z + d * (1 - 2 * u)), 1, N, darkOffice, tint, (u, v) => [-u * d * 2, yAt(1, v)]); face((u, v) => at(0, v, h.z - d * (1 - 2 * u)), 1, N, darkOffice, tint, (u, v) => [-u * d * 2, yAt(0, v)]); face((u, v) => at(u, 1, h.z + d * (1 - 2 * v)), 2, 1, panel, "#4d585e", (u, v) => [u * 6, v * 6]);
    const along = (u, z, r, kind, hex) => { for (let n = 0; n < N; n += 1) b.bar(at(u, n / N, z), at(u, (n + 1) / N, z), r, kind, hex, { sides: 6 }); }; for (const s of [-1, 1]) { along(1, h.z + s * d, 0.42, panel, light); along(0, h.z + s * d, 0.3, panel, light); b.bar(at(0, 1, h.z + s * d), at(1, 1, h.z + s * d), 0.36, panel, light); along(0.34, h.z + s * (d + 0.06), 0.16, metal, light); }
    for (let f = 1; f < h.floors; f += 1) { const v = f / N, [x, y] = at(1, v, 0); b.bar([x, y, h.z - d], [x, y, h.z + d], 0.17, panel, light, { sides: 4 }); } for (const u of [0, 1]) b.bar(at(u, 1, h.z - d), at(u, 1, h.z + d), 0.36, panel, light);
    if (h.room > 20) b.bar([h.x - side * w * 0.8, top + slant - 1, h.z], [h.x - side * w * 0.8, top + slant + 8, h.z], 0.16, metal, STEEL, { r2: 0.04 });
  },
  // Stone, in steps that get smaller, and a needle.
  deco(b, h, trees) {
    const hex = b.clays[[2, 1, 2, 0][h.look]], luck = ((h.luck * 7.7) % 1) / 2, whole = (v) => Math.max(1.55, Math.round(v / 1.55) * 1.55), steps = h.room > 25 ? [[1, 0.56], [0.8, 0.26], [0.6, 0.18]] : [[1, 1]], many = h.floors - 1 + (h.room > 25 ? 5 : 0); let y = GROUND_FLOOR;
    foot(b, h, roundly(h.x, h.z, h.w, h.d, 0), hex, luck);
    for (const [k, part] of steps) {
      const w = whole((h.w - 0.4) * k), d = whole((h.d - 0.4) * k), line = roundly(h.x, h.z, w, d, 0), to = y + Math.max(1, Math.round(many * part)) * FLOOR; b.walls(line(), y, to, wall, hex, { luck }); uprights(b, h, { every: 3.1, wide: 0.3, deep: 0.26, out: 0.1, from: y, to: to + 0.9, kind: printed, hex, w, d });
      b.block(line(0.25), to - 1.1, to - 0.7, printed, hex, { under: true }); edge(b, line, to, 1.2, hex); if (k > 0.7) greens(b, h, w * 0.9, d * 0.9, to, 4, trees); for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.box(h.x + sx * w, h.z + sz * d, 0.62, 0.62, to - 2, to + 2.4, printed, hex); y = to;
    }
    if (h.room > 25) b.lathe(h.x, h.z, [[y, 3.5], [y + 2.6, 3.2], [y + 2.6, 2.5], [y + 6, 2.1], [y + 6, 2.5], [y + 6.4, 2.4], [y + 13, 0.35]], metal, STEEL, { sides: 8 }).bar([h.x, y + 12, h.z], [h.x, y + 24 + h.luck * 8, h.z], 0.2, metal, STEEL, { r2: 0.03 });
  },
  // Two white shafts on one base with bridges between them, dark glass set into them, plants on the steps, and a thin line of light round the glass.
  twin(b, h, trees) {
    const luck = (h.luck * 7.7) % 1, white = PLATE, glow = GLOW, line = roundly(h.x, h.z, h.w, h.d, 2.4), all = h.floors - 1, side = h.look % 2 ? 1 : -1, w = h.w * 0.3, d = h.d - 1; shopFloor(b, h, line(-1.1), GROUND_FLOOR - 0.5, WHITE, luck).block(line(), GROUND_FLOOR - 0.7, GROUND_FLOOR + 0.5, panel, white, { under: true, top: paving, lid: FLAT }).walls(line(0.03), GROUND_FLOOR - 0.3, GROUND_FLOOR - 0.22, lamp, glow);
    const shaft = (x, own, floors) => {
      const to = floorAt(floors), body = roundly(x, h.z, own, d, 2.2), strips = [[x, h.z + d, own * 0.42, 0], [x, h.z - d, own * 0.42, 0], [x + own, h.z, d * 0.4, 1], [x - own, h.z, d * 0.4, 1]]; b.walls(body(), GROUND_FLOOR, to, panel, white, { luck });
      for (const [px, pz, half, turned] of strips) { const own_ = (k, deep) => (turned ? rounded(px, pz, deep, half + k) : rounded(px, pz, half + k, deep)); b.block(own_(0.32, 0.12), GROUND_FLOOR + 1, to - 1.6, paint, BLACK).block(own_(0.12, 0.16), GROUND_FLOOR + 1.2, to - 1.8, lamp, glow).block(own_(0, 0.22), GROUND_FLOOR + 1.3, to - 1.9, darkOffice, PANE, { luck, top: paint, lid: BLACK }); for (let f = 1; f < floors; f += 1) b.block(own_(0.02, 0.36), floorAt(f) - 0.16, floorAt(f) + 0.16, paint, BLACK, { under: true }); }
      for (let f = 7; f < floors - 3; f += 8) b.walls(body(0.02), floorAt(f) - 0.9, floorAt(f) + 0.1, paint, "#3a4247").block(body(0.7), floorAt(f) + 0.1, floorAt(f) + 1.2, panel, white, { under: true, top: grass, lid: LEAFY }); edge(b, body, to, 1.2, white); b.walls(body(0.03), to - 0.5, to - 0.42, lamp, glow); return to;
    };
    const high = Math.max(2, all), less = Math.max(2, Math.round(all * 0.76)), ax = h.x - side * (h.w - w - 0.8), bx = h.x + side * (h.w - w - 1.4), a = shaft(ax, w, high), c = shaft(bx, w * 0.86, less), from = Math.min(ax, bx) + w * 0.8, to = Math.max(ax, bx) - w * 0.8;
    for (const part of [0.34, 0.62, 0.9]) { const y = floorAt(Math.max(1, Math.round(less * part) - 1)); b.box((from + to) / 2, h.z, (to - from) / 2, 1.9, y, y + FLOOR, darkOffice, PANE, { luck, top: panel, lid: white }).box((from + to) / 2, h.z, (to - from) / 2, 2.1, y - 0.35, y + 0.15, panel, white).box((from + to) / 2, h.z, (to - from) / 2, 2.1, y + FLOOR - 0.2, y + FLOOR + 0.3, panel, white); }
    // (The steps between the two, each with a garden.)
    for (const [k, y0, y1] of [[1, GROUND_FLOOR, floorAt(1)], [0.72, floorAt(1), floorAt(2)]]) { if (less < 4) break; const own = roundly(h.x, h.z + d * (1 - k) * 0.6, (to - from) / 2 + 1, d * k, 1.2); b.walls(own(-0.5), y0, y1 - 0.6, office, PANE, { luck }).block(own(), y1 - 0.7, y1 + 0.35, panel, white, { under: true, top: grass, lid: LEAFY }); for (let n = 0; n < 5; n += 1) trees.push({ x: h.x + (n - 2) * 2.1, y: y1 + 0.3, z: h.z + d * (0.86 - (1 - k) * 0.1), r: 0.8 + hash(n, Math.round(y1), 3) * 0.5, bush: true }); }
    greens(b, { x: ax, z: h.z }, w * 0.8, d * 0.8, a, 5, trees); if (h.room > 20) for (const [x, y, k] of [[ax, a, 11], [ax + 1.1, a, 7], [bx, c, 8]]) b.bar([x, y, h.z - 1], [x, y + k, h.z - 1], 0.13, metal, STEEL, { r2: 0.03 }).box(x, h.z - 1, 0.5, 0.08, y + k * 0.5, y + k * 0.5 + 0.5, metal, STEEL);
  },
  // Of the night quarter: dark grey metal and dark glass, with a line of blue light up one corner and round its roof, a lit picture on its side and small ones over the shops.
  neon(b, h) {
    const luck = (h.luck * 7.7) % 1, hex = NEON[h.look], next = NEON[(h.look + 1) % 4], line = roundly(h.x, h.z, h.w - 0.9, h.d - 0.9, 0.3), top = floorAt(h.floors - 1), W = h.w - 0.9, D = h.d - 0.9, side = h.luck > 0.5 ? 1 : -1, coal = "#59616a", glow = SHIPPED.blue;
    b.walls(line(), 0, 0.4, paint, "#26292c").walls(line(), 0.4, GROUND_FLOOR - 1.3, shop, "#5a5f63", { luck }).walls(line(0.1), GROUND_FLOOR - 1.3, GROUND_FLOOR, paint, "#1f2327").block(line(0.9), GROUND_FLOOR - 0.1, GROUND_FLOOR + 0.25, metal, coal, { under: true }).walls(line(0.93), GROUND_FLOOR + 0.02, GROUND_FLOOR + 0.12, lamp, glow);
    for (const s of [-1, 1]) for (let n = -1; n <= 1; n += 1) { const wide = W * 0.27, x = h.x + n * W * 0.62, z = h.z + s * (D + 0.16), y0 = GROUND_FLOOR - 1.15, y1 = GROUND_FLOOR - 0.2; b.advert([[x - s * wide, y0, z], [x + s * wide, y0, z], [x + s * wide, y1, z], [x - s * wide, y1, z]], (n + h.look + 5) % 2 ? 4 : 2, n ? hex : next); }
    b.walls(line(-0.35), GROUND_FLOOR, top, darkOffice, "#3c4a56", { luck }); uprights(b, h, { every: 3, wide: 0.34, deep: 0.26, out: -0.2, from: GROUND_FLOOR, to: top, kind: panel, hex: coal, w: W, d: D });
    for (let f = 1; f < h.floors - 1; f += 1) { const y = floorAt(f); b.block(line(f % 5 === 0 ? 0.75 : -0.12), y - 0.22, y + 0.18, panel, f % 5 === 0 ? "#6e757d" : coal, { under: true }); if (f % 5 === 0) b.walls(line(0.7), y + 0.85, y + 0.93, metal, STEEL).walls(line(0.7), y + 0.5, y + 0.55, metal, STEEL); }
    for (const [sx, sz] of [[side, 1], [-side, -1]]) b.box(h.x + sx * (W + 0.1), h.z + sz * (D + 0.1), 0.16, 0.16, GROUND_FLOOR + 1, top + 0.5, lamp, glow);
    if (h.floors > 9) { const y1 = floorAt(Math.round(h.floors * 0.72)), tall = Math.min(15, y1 - floorAt(2)), wide = 2.3, x = h.x + side * W * 0.4, px = h.x + side * (W + 0.55); for (const s of [-1, 1]) b.box(x, h.z + s * (D + 0.3), wide + 0.25, 0.22, y1 - tall - 0.25, y1 + 0.25, metal, "#22262a").advert([[x - s * wide, y1 - tall, h.z + s * (D + 0.55)], [x + s * wide, y1 - tall, h.z + s * (D + 0.55)], [x + s * wide, y1, h.z + s * (D + 0.55)], [x - s * wide, y1, h.z + s * (D + 0.55)]], Math.floor(h.luck * 50 + s + 5) % 5, s > 0 ? hex : next); b.box(h.x + side * (W + 0.28), h.z, 0.24, 3.3, y1 - 6.4, y1 + 0.3, metal, "#22262a").advert([[px, y1 - 6, h.z + side * 3], [px, y1 - 6, h.z - side * 3], [px, y1, h.z - side * 3], [px, y1, h.z + side * 3]], h.look % 2, next); }
    edge(b, line, top, 1.3, coal, "#6e757d"); b.walls(line(0.04), top + 0.5, top + 0.72, lamp, glow); machines(b, h, W, D, top + 0.03); b.box(h.x - W * 0.4, h.z, 2.2, 2.2, top, top + 4, metal, "#59616a").walls(rounded(h.x - W * 0.4, h.z, 2.24, 2.24), top + 3.2, top + 3.4, lamp, glow); for (let n = 0; n < 3; n += 1) b.bar([h.x - W * 0.4 + n - 1, top + 4, h.z + (n % 2)], [h.x - W * 0.4 + n - 1, top + 8 + n * 2.4, h.z + (n % 2)], 0.09, metal, STEEL, { r2: 0.03 });
  },
  // The black tower in the middle of it: a wide foot with shops, a bundle of dark shafts of all heights, great lit pictures on four sides, masts on top.
  landmark(b, h) {
    const H = h.high, coal = "#363d45", iron = "#59616a", [blue_, cool, amber] = NEON, { x, z } = h, luck = (h.luck * 7.7) % 1, round = (r, n = 48) => circle(x, z, r, n);
    b.walls(round(14), 0, 0.4, paint, "#26292c").walls(round(14), 0.4, 4.2, shop, "#5a5f63", { luck }).lathe(x, z, [[4.1, 14], [4.1, 16.6], [4.5, 17], [5, 17], [5.4, 15.6], [8, 11.6], [8.2, 12.2], [9, 12.2], [9.2, 8]], panel, coal, { sides: 48 }).walls(round(17.04), 4.66, 4.84, lamp, blue_).walls(round(12.24), 8.5, 8.68, lamp, blue_);
    for (let n = 0; n < 16; n += 1) { const a = ((n + 0.5) / 16) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); b.bar([x + c * 17.2, 0, z + s * 17.2], [x + c * 15.4, 4.3, z + s * 15.4], 0.34, metal, iron, { sides: 8 }).bar([x + c * 15.6, 5.3, z + s * 15.6], [x + c * 8.4, 13 + (n % 3) * 2, z + s * 8.4], 0.4, metal, iron, { sides: 6, r2: 0.25 }); }
    const core = roundly(x, z, 6.6, 6.6, 1.6), up = Math.round((H * 0.84 - 9.2) / FLOOR), y0 = floorAt(1); b.walls(core(), y0, floorAt(up), darkOffice, "#3a4854", { luck }); for (let f = 3; f < up; f += 1) b.block(core(0.1), floorAt(f) - 0.2, floorAt(f) + 0.2, panel, coal, { under: true });
    for (let n = 0; n < 12; n += 1) {
      const a = ((n + 0.5) / 12) * Math.PI * 2, r = 7.4 + (n % 2) * 1.1, c = Math.cos(a), s = Math.sin(a), px = x + c * r, pz = z + s * r, w = 1.15 + hash(n, 1, 71) * 0.8, to = H * (0.5 + 0.5 * hash(n, 2, 71)), glow = blue_;
      b.block(rounded(px, pz, w, w * 0.8, 0.3, a), 8, to, panel, n % 4 ? coal : iron, { luck: hash(n, 3, 71) }).box(px + c * (w + 0.02), pz + s * (w + 0.02), 0.06, 0.12, 14, to - 3, lamp, glow, { turn: a }); for (let y = 20 + n; y < to - 4; y += 17) b.box(px, pz, w + 0.25, w + 0.1, y, y + 1.1, metal, iron, { turn: a });
      b.bar([px, to, pz], [px, to + 5 + 9 * hash(n, 4, 71), pz], 0.16, metal, STEEL, { r2: 0.04 }).box(px, pz, w * 0.5, w * 0.5, to, to + 2.2, metal, iron, { turn: a });
    }
    for (const [k, r] of [[0.34, 11.6], [0.66, 11]]) b.lathe(x, z, [[H * k - 2, 7.5], [H * k - 0.3, r], [H * k + 0.5, r], [H * k + 0.5, 7]], panel, iron, { sides: 40 }).walls(circle(x, z, r + 0.04, 40), H * k, H * k + 0.18, lamp, blue_);
    // (The four great pictures and four small ones.)
    for (const [cx, cz, one, tint, small] of [[0, 1, 0, blue_, 3], [1, 0, 2, cool, 1], [0, -1, 1, blue_, 4], [-1, 0, 3, amber, 0]]) for (const [wide, y1, tall, which, far, own] of [[5, H * 0.62, H * 0.24, one, 11.3, tint], [3.4, H * 0.29, H * 0.13, small, 11.1, NEON[one % 3]]]) {
      const mx = x + cx * far, mz = z + cz * far, rx = cz, rz = -cx, at = (k, y, out = 0) => [mx + rx * wide * k + cx * out, y, mz + rz * wide * k + cz * out]; b.box(mx - cx * 0.3, mz - cz * 0.3, cz ? wide + 0.35 : 0.3, cz ? 0.3 : wide + 0.35, y1 - tall - 0.35, y1 + 0.35, metal, "#22262a").advert([at(-1, y1 - tall, 0.06), at(1, y1 - tall, 0.06), at(1, y1, 0.06), at(-1, y1, 0.06)], which, own); for (const y of [y1 - tall * 0.2, y1 - tall * 0.8]) b.bar([mx, y, mz], [x + cx * 6, y, z + cz * 6], 0.3, metal, iron);
    }
    const top = floorAt(up); b.block(core(0.6), top - 0.4, top + 1, panel, iron, { under: true }).lathe(x, z, [[top + 1, 5], [top + 5, 4.2], [top + 5, 4.8], [top + 5.8, 4.8], [top + 12, 1.6], [top + 12, 0.4]], panel, coal, { sides: 24 }).walls(circle(x, z, 4.84, 24), top + 5.3, top + 5.5, lamp, blue_).bar([x, top + 11, z], [x, top + 30, z], 0.35, metal, STEEL, { r2: 0.05, sides: 8 });
  },
  // The seat of the government: white, two round wings, a tall middle with a window of six corners over the gate, a round room with glass all round on top.
  seat(b, h) {
    const f = h.look ? 1 : -1, to = (line) => line.map(([l, s]) => [h.x + f * l, h.z + f * s]), p = (l, y, s) => [h.x + f * l, y, h.z + f * s], box = (l, s, a, c, y0, y1, kind, hex, how = {}) => b.block(to(rounded(l, s, a, c, how.r || 0)), y0, y1, kind, hex, { under: y0 > 0.02, ...how }), white = PLATE, dark = BLACK, glow = GLOW, ink = PANE;
    // (`lift`: the storeys of its wings lie elsewhere than those of a tower; so high the floor of their rooms is moved, for whoever looks in.)
    for (const e of [-1, 1]) {
      const wing = (k = 0) => to(rounded(e * 14.6, -1.4, 7.6 + k, 6.4 + k, 4.4 + k)); b.block(wing(0.35), 0, 0.8, panel, dark).walls(wing(), 0.8, 3, panel, white).walls(wing(0.03), 3, 3.12, lamp, glow).walls(wing(-0.35), 3.1, 5.9, office, ink, { luck: 0.21, lift: 1.85 }).block(wing(0.2), 5.7, 7, panel, white, { under: true }).walls(wing(0.22), 6.9, 7, lamp, glow).walls(wing(-0.35), 7, 9.6, office, ink, { luck: 0.57, lift: 1.35 }).block(wing(0.15), 9.4, 11, panel, white, { under: true, top: panel, lid: "#7d8488" }).walls(wing(-0.4), 11.9, 11.98, metal, dark).walls(wing(-0.4), 11.4, 11.46, metal, dark);
      for (let n = 0; n < 16; n += 1) { const line = wing(-0.4), [px, pz] = line[Math.floor((n * line.length) / 16)]; b.bar([px, 11, pz], [px, 12, pz], 0.05, metal, dark, { sides: 4 }); } for (const l of [-3.6, 0, 3.6]) box(e * 14.6 + l, 4.86, 0.22, 0.3, 0.8, 9.6, panel, white);
      box(e * 14.6, -2, 2.4, 1.9, 11, 13.6, panel, white, { r: 0.7 }); box(e * 14.6, -2, 2.44, 1.2, 11.7, 12.9, darkOffice, ink); box(e * 14.6, -2, 1.3, 1, 13.6, 14.1, panel, dark);
      // (The pillars either side of the middle, with masts.)
      box(e * 8.9, 4.6, 2, 2.9, 0, 1.2, panel, dark); box(e * 8.9, 4.6, 1.8, 2.7, 1.2, 3.4, panel, white, { r: 0.3 }); box(e * 8.9, 3.6, 1.3, 2.3, 3.4, 14.6, panel, white, { r: 0.3 }); box(e * 8.9, 5.92, 0.5, 0.06, 4.4, 13.6, paint, dark); box(e * 8.9, 5.98, 0.16, 0.06, 9.4, 13.2, lamp, glow); box(e * 8.9, -3.4, 1.4, 4.4, 9, 13.4, panel, white, { r: 0.4 }); for (const [l, s, k] of [[0, 3.4, 8.5], [0.7, 2.4, 5.5], [-0.6, 2.2, 4]]) b.bar(p(e * 8.9 + l, 14.6, s), p(e * 8.9 + l, 14.6 + k, s), 0.16, metal, dark, { r2: 0.05 });
    }
    const middle = (k = 0) => to([[7.9 + k, 4.6 + k], [5.6 + k, 6.9 + k], [-5.6 - k, 6.9 + k], [-7.9 - k, 4.6 + k], [-7.9 - k, -7.6 - k], [7.9 + k, -7.6 - k]]); b.block(middle(0.3), 0, 0.8, panel, dark).block(middle(0.35), 14.6, 15.3, panel, white, { under: true, lid: "#c9ccce" });
    // (Its front is left open for the doors and the great window: seatInside.js has the doors, the glass and the rooms behind.)
    const S = 6.98, F = 6.9, D = DOORWAY.half, [[y0, a0], [y1, a1], [y2, a2]] = WINDOW, face = (l0, y0_, l1, y1_, l2, y2_, l3, y3_) => b.quad([p(l0, y0_, F), p(l1, y1_, F), p(l2, y2_, F), p(l3, y3_, F)], panel, white); b.walls(to([[-5.6, F], [-7.9, 4.6], [-7.9, -7.6], [7.9, -7.6], [7.9, 4.6], [5.6, F]]), 0.8, 14.8, panel, white, { open: true, whole: middle() });
    face(-5.6, 0.8, -D, 0.8, -D, DOORWAY.high, -5.6, DOORWAY.high); face(D, 0.8, 5.6, 0.8, 5.6, DOORWAY.high, D, DOORWAY.high); face(-5.6, DOORWAY.high, 5.6, DOORWAY.high, 5.6, y0, -5.6, y0); face(-5.6, y2, 5.6, y2, 5.6, 14.8, -5.6, 14.8); face(-5.6, y0, -a0, y0, -a1, y1, -5.6, y1); face(-5.6, y1, -a1, y1, -a2, y2, -5.6, y2); face(a0, y0, 5.6, y0, 5.6, y1, a1, y1); face(a1, y1, 5.6, y1, 5.6, y2, a2, y2);
    for (const [q, r, kind, hex, out] of [[0.34, 0, panel, white, 0.05], [0.1, 0.42, lamp, glow, 0.2]]) for (const e of [-1, 1]) for (const [y0, a0, y1, a1] of [[6.9, 4.3, 9.75, 5.6], [9.75, 5.6, 13.9, 3.9]]) b.bar(p(e * (a0 + r), y0, S + out), p(e * (a1 + r), y1, S + out), q, kind, hex, { sides: 6 }); for (const [y, a] of [[6.9, 4.4], [9.75, 5.6], [13.9, 4]]) b.bar(p(-a, y, S + 0.05), p(a, y, S + 0.05), 0.36, panel, white); for (const l of [-2.6, 0, 2.6]) b.bar(p(l, 6.9, S + 0.02), p(l * 0.9, 13.9, S + 0.02), 0.08, metal, dark, { sides: 4 });
    // (The gate with its two doors, and the steps up to it.)
    for (const e of [-1, 1]) { box(e * 3.5, 8, 0.95, 1.5, 0, 5.4, panel, white, { r: 0.25 }); box(e * 3.5, 9.52, 0.18, 0.05, 1.6, 4.4, lamp, glow); box(e * 3.45, 10.1, 0.5, 0.9, 0, 1, panel, white); box(e * 2.9, 10.2, 0.05, 1, 0.3, 0.42, lamp, glow); }
    box(0, 8, 4.45, 1.5, 4.7, 6.3, panel, white, { r: 0.3 }); box(0, 9.3, 2.5, 0.05, 4.62, 4.7, lamp, "#f2fbff"); box(0, 8.3, 2.55, 1.5, 0, 0.8, panel, "#6d7478"); for (let n = 0; n < 4; n += 1) box(0, 9.7 + n * 0.36, 2.8, 0.45, 0, 0.64 - n * 0.16, panel, "#7d8488");
    const [cx, , cz] = p(0, 0, -0.8), ring = { sides: 24 }; b.lathe(cx, cz, [[15.3, 7], [16.8, 6.6], [17.2, 5.9]], panel, white, ring).lathe(cx, cz, [[17.2, 5.7], [19.4, 6.6]], darkOffice, ink, ring).lathe(cx, cz, [[19.3, 6.4], [19.4, 7.2], [20.1, 7.3], [21.6, 5.9], [21.7, 3.6]], panel, white, ring).lathe(cx, cz, [[21.7, 3.5], [22.4, 3.5]], paint, dark, ring).lathe(cx, cz, [[22.4, 3.7], [22.9, 3.6], [23.2, 2.6], [23.25, 0.01]], panel, white, ring).walls(circle(cx, cz, 7.32, 24), 19.9, 20.02, lamp, glow);
  },
  // Of the gardens: round, wide at its foot and narrow above it, white ribs that close to an arch on each side, planted floors inside two of the arches.
  bloom(b, h, trees) {
    const { x, z } = h, N = h.floors - 1, H = floorAt(N), R = 10.6, luck = (h.luck * 7.7) % 1, white = PLATE, tint = PANE, S = 30, turn = h.look * (Math.PI / 2) + Math.PI / 4, rAt = (y) => { const v = y / H; return R * (0.57 + 0.4 * Math.max(0, 1 - v / 0.42) ** 2 + 0.11 * v * v); }, at = (a, y, out = 0) => { const r = rAt(y) + out; return [x + Math.cos(a) * r, y, z + Math.sin(a) * r]; };
    b.walls(circle(x, z, R - 1.2, 36), 0, 0.4, paint, "#4a4845").walls(circle(x, z, R - 1.2, 36), 0.4, GROUND_FLOOR - 0.5, shop, WHITE, { luck }).block(circle(x, z, R + 0.7, 36), GROUND_FLOOR - 0.5, GROUND_FLOOR, panel, white, { under: true, top: grass, lid: LEAFY });
    b.lathe(x, z, Array.from({ length: N + 1 }, (_, f) => [floorAt(f), rAt(floorAt(f))]), darkOffice, tint, { sides: S, luck }); for (let f = 1; f < N; f += 1) { const y = floorAt(f), r = rAt(y); b.lathe(x, z, [[y - 0.12, r - 0.05], [y - 0.12, r + 0.26], [y + 0.12, r + 0.26], [y + 0.12, r - 0.05]], panel, white, { sides: S }); }
    const spread = (y, k) => 0.62 * Math.sqrt(Math.max(0, 1 - (y / (H * k)) ** 2.6));
    for (let n = 0; n < 4; n += 1) {
      const a = turn + (n * Math.PI) / 2, planted = n % 2 === 0, k = planted ? 0.94 : 0.8, steps = 22; for (const s of [-1, 1]) for (let q = 0; q < steps; q += 1) { const y0 = GROUND_FLOOR + (H * k - GROUND_FLOOR) * (1 - (1 - q / steps) ** 1.6), y1 = GROUND_FLOOR + (H * k - GROUND_FLOOR) * (1 - (1 - (q + 1) / steps) ** 1.6); b.bar(at(a + s * spread(y0, k), y0, 0.4), at(a + s * spread(y1, k), y1, 0.4), 0.42, panel, white, { sides: 6 }); }
      if (planted) for (let f = 1; f < N - 1; f += 1) { const y = floorAt(f), wide = spread(y, k) - 0.07; if (wide < 0.08) break; const r = rAt(y), out = 1.15, line = [...Array.from({ length: 7 }, (_, q) => { const t = a - wide + (2 * wide * q) / 6; return [x + Math.cos(t) * (r + out), z + Math.sin(t) * (r + out)]; }), [x + Math.cos(a + wide) * (r - 0.3), z + Math.sin(a + wide) * (r - 0.3)], [x + Math.cos(a - wide) * (r - 0.3), z + Math.sin(a - wide) * (r - 0.3)]]; b.walls(line, y - 0.2, y + 0.55, panel, white).lid(line, y + 0.5, grass, LEAFY).lid(line, y - 0.2, panel, white, { down: true }); for (const t of f % 2 ? [-0.6, 0.1, 0.7] : [-0.2, 0.45]) { const p = at(a + t * wide, y + 0.4, 0.5); trees.push({ x: p[0], y: p[1], z: p[2], r: 0.7 + 0.4 * hash(f, n, 7), bush: true }); } }
    }
    const r = rAt(H); b.lathe(x, z, [[H - 0.3, r], [H, r + 0.7], [H + 2.6, r + 1], [H + 3, r + 0.7], [H + 3, r + 0.3], [H + 0.3, r - 0.1]], panel, white, { sides: S }).flat(circle(x, z, r, S), H + 0.3, grass, LEAFY).walls(circle(x, z, r + 1.03, S), H + 2.45, H + 2.6, lamp, GLOW); for (let n = 0; n < 7; n += 1) { const a = n * 0.9; trees.push({ x: x + Math.cos(a) * r * 0.6, y: H + 0.3, z: z + Math.sin(a) * r * 0.6, r: 1 + 0.6 * hash(n, h.look, 9), bush: true }); }
  },
  // One block of an estate: shops with a garden on their roof, and two halves of flats that stand a little apart, with balconies of deep clay and pale ones by turns.
  estate(b, h, trees) {
    const lies = h.lies, long = lies ? h.w : h.d, deep = lies ? h.d : h.w, at = (l, s) => (lies ? [h.x + l, h.z + s] : [h.x + s, h.z + l]), put = (l, s, a, c, y0, y1, kind, hex, how) => { const [x, z] = at(l, s); b.box(x, z, lies ? a : c, lies ? c : a, y0, y1, kind, hex, how); }, luck = (h.luck * 7.7) % 1, base = roundly(h.x, h.z, h.w, h.d, 3), roof = floorAt(1), cream = PLATE, own = b.clays[0], SAND = b.clays[2], top = floorAt(h.floors - 1);
    b.walls(base(-0.5), 0, 0.4, paint, "#4a4845").walls(base(-0.5), 0.4, GROUND_FLOOR - 0.35, shop, cream, { luck }).block(base(), GROUND_FLOOR - 0.45, GROUND_FLOOR + 0.35, panel, cream, { under: true }).walls(base(-0.5), GROUND_FLOOR + 0.35, roof - 0.3, glass, "#6f8894", { luck: luck + 0.13 }).block(base(0.35), roof - 0.4, roof + 0.7, panel, cream, { under: true, top: grass, lid: LEAFY });
    uprights(b, h, { every: 5, wide: 0.42, deep: 0.36, out: -0.3, from: 0, to: roof - 0.3, kind: printed, hex: cream, w: h.w - 0.2, d: h.d - 0.2, ends: false });
    for (const half of [-1, 1]) {
      const L = (long - 2.4) / 2, l0 = half * L, s0 = half * 0.9, D = deep - 2.6, [cx, cz] = at(l0, s0), body = roundly(cx, cz, lies ? L : D, lies ? D : L, 0); b.walls(body(-0.5), roof, top, wall, SAND, { luck: 0.55 + luck * 0.4 });
      // (Along each side from its outer end: a balcony of the deep clay, a pale one, a grey upright, a pale one, a deep one.)
      const bays = [[0.13, 1.75, 1], [0.38, 1.6, 0], [0.62, 1.6, 0], [0.87, 1.6, 1]].map(([t, wide, isOwn]) => [half * (2 * L - t * 2 * L), wide, isOwn]);
      for (const s of [-1, 1]) { put(l0, s0 + s * (D - 0.35), 0.55, 0.6, roof, top + 1, panel, GREY); for (const t of [0.255, 0.745]) put(half * 2 * L * t, s0 + s * (D - 0.4), 0.3, 0.5, roof, top, panel, GREY); }
      for (let f = 2; f < h.floors - 1; f += 1) { const y = floorAt(f); for (const s of [-1, 1]) for (const [l, wide, isOwn] of bays) if (isOwn) { const [x, z] = at(l, s0 + s * (D + 0.05)); b.block(rounded(x, z, lies ? wide : 1.05, lies ? 1.05 : wide, 0.9, 0, 2), y - 0.2, y + 1, panel, own, { under: true, lid: FLAT }); } else put(l, s0 + s * (D - 0.1), wide, 0.5, y - 0.2, y + 0.95, panel, cream, { lid: FLAT }); const [x, z] = at(l0 + half * (L + 0.02), s0); b.block(rounded(x, z, lies ? 0.75 : 2.1, lies ? 2.1 : 0.75, 0.7, 0, 2), y - 0.2, y + 1, panel, own, { under: true, lid: FLAT }); }
      b.block(body(-0.15), top - 0.3, top, panel, WHITE, { under: true }); edge(b, body, top, 1.3, WHITE, FLAT); put(l0 - half * L * 0.35, s0, 2.6, 2.2, top, top + 3.6, panel, PLATE); put(l0 + half * L * 0.45, s0 - 1, 1.4, 1.1, top, top + 1.8, panel, GREY); put(l0 + half * L * 0.1, s0 + 1.6, 1.8, 0.8, top, top + 1.2, metal, STEEL);
    }
    for (let n = 0; n < 10; n += 1) { const [x, z] = at((n / 9 - 0.5) * 1.8 * (long - 1.2), (n % 2 ? 1 : -1) * (deep - 0.9)); trees.push({ x, y: roof + 0.6, z, r: 0.75 + hash(n, Math.round(h.x), 5) * 0.4, bush: true }); }
  },
};
export const tower = (b, h, trees) => (h.kind === "great" ? greatTower : KINDS[h.kind] || plain)(b, h, trees);

/** What stands between the four towers of the gardens: lawns with paths across them, a ring of garden on pillars over it, and bridges from tower to tower. */
export const gardenMiddle = (b, { x, z }, at, homes, trees) => {
  const white = PLATE; for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const line = Array.from({ length: 13 }, (_, n) => { const a = 0.17 + (n / 12) * (Math.PI / 2 - 0.34); return [x + sx * Math.cos(a) * 15.5, z + sz * Math.sin(a) * 15.5]; }), whole = [...line, [x + sx * 3, z + sz * 3]], round = sx * sz > 0 ? whole : whole.reverse(); b.walls(round, 0, 0.26, printed, b.clays[2]).lid(round, 0.25, grass, "#4a6b28"); for (const [r, a] of [[9, 0.79], [13, 0.4], [13, 1.17]]) trees.push({ x: x + sx * Math.cos(a) * r, y: 0.2, z: z + sz * Math.sin(a) * r, r: 1.7 + hash(at, Math.round(r + a * 9 + sx * 3 + sz), 8) }); }
  b.lathe(x, z, [[8.6, 15.4], [8.2, 15.8], [8.2, 19.2], [8.6, 19.6], [9.7, 19.6], [9.7, 19.3]], panel, white, { sides: 48 }).walls(circle(x, z, 15.4, 48), 8.6, 9.7, panel, white, { inside: true }).band(circle(x, z, 19.3, 48), circle(x, z, 15.4, 48), 9.6, grass, LEAFY).band(circle(x, z, 15.8, 48), circle(x, z, 19.2, 48), 8.2, panel, white).walls(circle(x, z, 19.63, 48), 8.75, 8.86, lamp, GLOW);
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * Math.PI * 2, p = [x + Math.cos(a) * 17.5, z + Math.sin(a) * 17.5]; b.lathe(...p, [[0, 0.9], [0.4, 0.45], [6, 0.42], [8.2, 1.5]], panel, white, { sides: 16 }); } for (let n = 0; n < 26; n += 1) { const a = (n / 26) * Math.PI * 2; trees.push({ x: x + Math.cos(a) * 17.5, y: 9.5, z: z + Math.sin(a) * 17.5, r: 0.8 + 0.6 * hash(n, at, 9), bush: true }); }
  homes.forEach((one, n) => { const to = homes[(n + 1) % homes.length], y = floorAt(9), dx = to.x - one.x, dz = to.z - one.z, long = Math.hypot(dx, dz), turn = Math.atan2(dz, dx), mx = (one.x + to.x) / 2, mz = (one.z + to.z) / 2, half = long / 2 - 5.6; b.box(mx, mz, half, 2, y - 0.5, y + 0.15, panel, white, { turn }).box(mx, mz, half, 1.6, y + 0.15, y + 3, darkOffice, PANE, { turn }).box(mx, mz, half, 2, y + 3, y + 3.4, panel, white, { turn }).box(mx, mz, half, 2.03, y - 0.2, y - 0.08, lamp, GLOW, { turn }); });
};
/** The lamps of an estate's garden: [[x, z], …]. */
export const yardLamps = ({ x, z }) => [[-11, 0], [11, 0], [0, -31.5], [0, 31.5], [-21, -14], [-21, 14], [21, -14], [21, 14]].map(([a, b]) => [x + a, z + b]);
/** The garden in the middle of an estate: two lawns with a path between them and one round them, hedges, trees and benches. */
export const estateYard = (b, { x, z }, at, trees) => {
  for (const s of [-1, 1]) {
    const mid = z + s * 16.5, lawn = roundly(x, mid, 15.5, 13, 5); b.block(lawn(0.35), 0, 0.22, printed, b.clays[2]).flat(lawn(), 0.24, grass, "#4a6b28");
    for (let n = 0; n < 9; n += 1) { const px = x - 10.5 + (n % 3) * 10.5 + (hash(n, at, 51) - 0.5) * 4, pz = mid - 8 + Math.floor(n / 3) * 8 + (hash(n, at, 52) - 0.5) * 3; trees.push({ x: px, y: 0.2, z: pz, r: 2 + 1.1 * hash(n, at, 53) }); }
    for (const e of [-1, 1]) { b.box(x + e * 18.2, mid, 0.55, 9, 0, 0.95, grass, "#3f5f27", { r: 0.3 }); for (const p of [-6, 6]) b.box(x + p, z + s * 1.9, 0.95, 0.24, 0.4, 0.48, KIND.panel, "#e8eaec").box(x + p - 0.7, z + s * 1.9, 0.06, 0.2, 0, 0.4, metal, DARK).box(x + p + 0.7, z + s * 1.9, 0.06, 0.2, 0, 0.4, metal, DARK); }
  }
  for (const [a, c] of yardLamps({ x, z })) b.bar([a, 0, c], [a, 3.5, c], 0.06, metal, DARK, { sides: 8 }).lathe(a, c, [[3.5, 0.1], [3.62, 0.42], [3.72, 0.42], [3.8, 0.05]], metal, DARK, { sides: 16 }).lathe(a, c, [[3.6, 0.36], [3.5, 0.34], [3.44, 0.02]], lamp, "#ffe0b0", { sides: 16 });
  b.block(circle(x, z, 1.3, 20), 0, 0.5, printed, b.clays[2], { top: grass, lid: LEAFY }); trees.push({ x, y: 0.4, z, r: 1.6 });
};

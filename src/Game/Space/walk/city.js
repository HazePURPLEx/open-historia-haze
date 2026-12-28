/*! Open Historia — the streets, houses and domes of a city, close enough to walk in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// plan.js says what stands where; this builds it. One net of points for each plot and one for the streets. Nothing is by chance (`hash`), so the same city is
// built the same way every time. Gives { parts, frames, glass, trees, lawns, lights }.
import { BufferAttribute, BufferGeometry, IcosahedronGeometry } from "three";
import { hash } from "../ground/land.js";
import { glassTower } from "./glassTower.js";
import { ACROSS, DOME, DOME_HIGH, FLOOR, GROUND_FLOOR, hexagon, plotMiddle } from "./plan.js";
import { builder, circle, KIND, rounded } from "./shapes.js";

const { printed, panel, metal, glass, wall, paving, road, grass, lamp, wood, water, shop, trodden, solar, paint, crop } = KIND;
const WHITE = "#d9d7d1", CLAY = ["#b5694a", "#c58a62", "#d8c3a2", "#a5553c"], PALE = ["#dcd8cf", "#cfc8ba", "#e2ded6", "#c9cdcf"], DARK = "#3a4046", STEEL = "#8d9499", GOLD = "#b98a45", PAVE = "#a89a88", LANE = "#7d7b78", LAWN = "#4a6b28", LEAFY = "#55762c", SOILS = "#6b4a34";

// --- Houses
const balcony = (b, x, z, w, y, side, hex) => { b.box(x, z + side * 0.75, w, 0.75, y - 0.18, y, panel, WHITE).box(x, z + side * 1.44, w, 0.05, y, y + 1.02, paint, hex); for (const s of [-1, 1]) b.box(x + s * (w - 0.05), z + side * 0.75, 0.05, 0.72, y, y + 1.02, paint, hex); };
const roofThings = (b, h, high, luck) => {
  if (luck > 0.35) b.box(h.x - h.w * 0.35, h.z, 1.7, 2.2, high, high + 2.4, panel, "#b9bbb9", { r: 0.2 }); b.box(h.x + h.w * 0.3, h.z - h.d * 0.4, 1.1, 0.8, high, high + 1.1, metal, STEEL);
  if (luck < 0.6) for (let n = 0; n < 3; n += 1) { const z = h.z - h.d * 0.45 + n * 2.3; b.quad([[h.x + h.w * 0.1, high + 0.5, z + 0.9], [h.x + h.w * 0.75, high + 0.5, z + 0.9], [h.x + h.w * 0.75, high + 1.2, z - 0.7], [h.x + h.w * 0.1, high + 1.2, z - 0.7]], solar, "#ffffff", { both: true }); }
};
const low = (b, h, open, trees) => {
  const clay = h.look < 2, hex = clay ? CLAY[Math.floor(h.luck * 97) % 4] : PALE[Math.floor(h.luck * 89) % 4], r = clay ? 2.4 : 0.35, line = rounded(h.x, h.z, h.w, h.d, r), kind = wall, luck = (h.luck * 7.7) % 1, top = h.high;
  const front = open(h);
  if (front) { b.walls(line, 0, 0.35, paint, "#55504a").walls(line, 0.35, GROUND_FLOOR - 0.75, shop, hex, { luck }).walls(line, GROUND_FLOOR - 0.75, GROUND_FLOOR, clay ? printed : panel, hex, { luck }); const eave = rounded(h.x, h.z, h.w + 1.5, h.d + 1.5, r + 1); b.block(eave, GROUND_FLOOR - 0.62, GROUND_FLOOR - 0.38, wood, "#9a6b43", { under: true, top: panel, lid: "#a9a59d" }); }
  else b.walls(line, 0, GROUND_FLOOR, kind, hex, { luck });
  b.walls(line, GROUND_FLOOR, top, kind, hex, { luck });
  // (A wall that goes on a little over the roof, a ledge on it, and a garden behind.)
  b.walls(line, top, top + 0.95, clay ? printed : panel, hex, { luck }); const within = rounded(h.x, h.z, h.w - 0.35, h.d - 0.35, Math.max(0.02, r - 0.35)); b.band(line, within, top + 0.95, panel, WHITE).walls(within, top, top + 0.95, printed, hex, { inside: true }).flat(within, top + 0.03, h.luck > 0.55 ? grass : paving, h.luck > 0.55 ? LEAFY : PAVE);
  if (!clay) for (let f = 1; f < h.floors; f += 1) b.block(rounded(h.x, h.z, h.w + 0.22, h.d + 0.22, r), GROUND_FLOOR + (f - 1) * FLOOR - 0.16, GROUND_FLOOR + (f - 1) * FLOOR + 0.02, panel, WHITE, { under: true });
  for (let f = 1; f < h.floors; f += 1) for (const side of [-1, 1]) if (hash(f, Math.round(h.x), side + 5) > 0.35) { const w = 2.6, x = h.x + (hash(f, Math.round(h.z), 8) > 0.5 ? 1 : -1) * (h.w - r - w - 0.2) * 0.8; balcony(b, x, h.z + side * h.d, w, GROUND_FLOOR + (f - 1) * FLOOR + 0.05, side, clay ? hex : "#c9c6bf"); if (hash(f, Math.round(h.x), 31) > 0.5) trees.push({ x: x + 1.4, y: GROUND_FLOOR + (f - 1) * FLOOR, z: h.z + side * (h.d + 1), r: 0.65, bush: true }); }
  roofThings(b, h, top + 0.03, h.luck); if (h.luck > 0.55) for (let n = 0; n < 4; n += 1) trees.push({ x: h.x + (hash(n, Math.round(h.x), 3) - 0.5) * h.w * 1.4, y: top, z: h.z + (hash(n, Math.round(h.z), 4) - 0.5) * h.d * 1.4, r: 0.8 + hash(n, 1, 2) * 0.7, bush: true });
};
const tower = (b, h, trees) => {
  const r = [4.2, 1.2, 0.6, 5][h.look], hex = [WHITE, "#8a8f94", PALE[Math.floor(h.luck * 89) % 4], WHITE][h.look], luck = (h.luck * 7.7) % 1, base = rounded(h.x, h.z, h.w - 1.1, h.d - 1.1, r), out = rounded(h.x, h.z, h.w, h.d, r), tint = ["#7d97a3", "#5f7480", "#93a5a8", "#6e8c93"][h.look];
  b.walls(base, 0, 0.4, paint, "#4a4845").walls(base, 0.4, GROUND_FLOOR - 0.5, shop, WHITE, { luck }); b.block(rounded(h.x, h.z, h.w + 1.2, h.d + 1.2, r + 0.8), GROUND_FLOOR - 0.5, GROUND_FLOOR, panel, hex, { under: true, top: grass, lid: LEAFY });
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) b.bar([h.x + sx * (h.w - 0.6 - r * 0.3), 0, h.z + sz * (h.d - 0.6 - r * 0.3)], [h.x + sx * (h.w - 0.6 - r * 0.3), GROUND_FLOOR - 0.4, h.z + sz * (h.d - 0.6 - r * 0.3)], 0.38, printed, hex, { sides: 12 });
  const shaft = (w, d, from, floors, own) => {
    const line = rounded(h.x, h.z, w, d, Math.min(own, w * 0.9)), skin = rounded(h.x, h.z, w - 0.55, d - 0.55, Math.max(0.02, Math.min(own, w * 0.9) - 0.5));
    for (let f = 0; f < floors; f += 1) {
      const y = from + f * FLOOR, garden = h.look === 3 && f % 7 === 5;
      if (h.look === 2) { b.walls(line, y, y + FLOOR, wall, hex, { luck: 0.5 + luck / 2 }); if (f % 4 === 3) b.block(rounded(h.x, h.z, w + 0.25, d + 0.25, own), y + FLOOR - 0.2, y + FLOOR + 0.12, panel, WHITE, { under: true }); continue; }
      const face = garden ? rounded(h.x, h.z, w - 2.6, d - 2.6, own) : skin; b.walls(face, y, y + FLOOR, glass, tint, { luck });
      // (Every floor's edge stands out a little: that is what the eye counts them by.)
      b.block(line, y - 0.2, y + 0.16, panel, hex, { under: true, top: panel, lid: "#b7b4ad" });
      if (garden) { b.band(line, face, y + 0.17, grass, LEAFY).walls(line, y + 0.16, y + 1, panel, hex); for (let n = 0; n < line.length; n += 2) { const [x, z] = line[n]; trees.push({ x: h.x + (x - h.x) * 0.88, y: y + 0.2, z: h.z + (z - h.z) * 0.88, r: 0.9 + hash(n, f, 3) * 0.5, bush: true }); } }
      else if (h.look === 0 && f % 2 === 0) for (const side of [-1, 1]) { const x = h.x + (hash(f, Math.round(h.x), side) - 0.5) * (w - 4); b.box(x, h.z + side * (d + 0.5), 3, 0.75, y - 0.2, y + 0.16, panel, hex).box(x, h.z + side * (d + 1.2), 3, 0.05, y + 0.16, y + 1.15, paint, hex); }
    }
    if (h.look === 1) { const top = from + floors * FLOOR; for (let n = 0, long = line.length; n < long; n += 1) { const [ax, az] = line[n], [bx, bz] = line[(n + 1) % long], far = Math.hypot(bx - ax, bz - az), many = Math.max(1, Math.round(far / 1.5)); for (let k = 0; k < many; k += 1) { const x = ax + ((bx - ax) * k) / many, z = az + ((bz - az) * k) / many; b.box(x, z, 0.07, 0.07, from, top, metal, GOLD); } } }
    const top = from + floors * FLOOR; b.block(line, top - 0.2, top + 0.2, panel, hex, { under: true }).walls(line, top + 0.2, top + 1.2, panel, hex).walls(rounded(h.x, h.z, w - 0.3, d - 0.3, own), top + 0.2, top + 1.2, panel, hex, { inside: true }).band(line, rounded(h.x, h.z, w - 0.3, d - 0.3, own), top + 1.2, panel, hex); return top;
  };
  let top = shaft(h.w, h.d, GROUND_FLOOR, h.floors - 1, r); if (h.top) top = shaft(h.w * 0.62, h.d * 0.66, top, h.top, Math.min(r, 3)); roofThings(b, { ...h, w: h.w * 0.6, d: h.d * 0.6 }, top + 0.2, h.luck);
  if (h.floors > 22) b.bar([h.x, top, h.z], [h.x, top + 14 + h.luck * 9, h.z], 0.22, metal, STEEL, { r2: 0.05 });
};

// --- The other districts
const tank = (b, x, z, r, high) => { b.lathe(x, z, [[0, r], [high, r], [high + r * 0.22, r * 0.82], [high + r * 0.34, r * 0.4], [high + r * 0.36, 0.01]], panel, WHITE, { sides: 40 }); for (const y of [high * 0.33, high * 0.66]) b.lathe(x, z, [[y, r + 0.02], [y, r + 0.12], [y + 0.25, r + 0.12], [y + 0.25, r + 0.02]], metal, STEEL, { sides: 40 }); b.bar([x + r + 0.4, 0, z], [x + r + 0.4, high + 1, z], 0.05, metal, STEEL); };
const pipes = (b, from, to, many, y = 1.2) => { for (let n = 0; n < many; n += 1) { const o = n * 0.75, a = [from[0], y, from[1] + o], c = [to[0], y, to[1] + o]; b.bar(a, c, 0.24, metal, n % 2 ? STEEL : GOLD, { sides: 10 }).bar([a[0], y, a[2]], [a[0], 0, a[2]], 0.24, metal, STEEL, { sides: 10 }).bar(c, [c[0], 5, c[2]], 0.24, metal, STEEL, { sides: 10 }); } };
const block = (b, x, z, w, d, floors, { hex = WHITE, look = glass, r = 0.4, luck = 0.3 } = {}) => { const top = GROUND_FLOOR + (floors - 1) * FLOOR, line = rounded(x, z, w, d, r); b.walls(line, 0, 0.35, paint, "#55504a").walls(line, 0.35, GROUND_FLOOR - 0.5, shop, hex, { luck }).walls(line, GROUND_FLOOR - 0.5, GROUND_FLOOR, panel, hex); if (floors > 1) b.walls(line, GROUND_FLOOR, top, look, look === glass ? "#7d97a3" : hex, { luck }); for (let f = 1; f < floors; f += 1) b.block(rounded(x, z, w + 0.3, d + 0.3, r), GROUND_FLOOR + (f - 1) * FLOOR - 0.2, GROUND_FLOOR + (f - 1) * FLOOR + 0.15, panel, hex, { under: true }); b.block(rounded(x, z, w + 0.3, d + 0.3, r), top, top + 1.1, panel, hex, { under: true, lid: "#a9a59d" }); return top + 1.1; };
const BUILD = {
  works(b, { x, z }, at) {
    const W = 28, D = 21; b.box(x - 13, z + 3, W, D, 0, 0.8, printed, "#8b7a6a").box(x - 13, z + 3, W - 0.2, D - 0.2, 0.8, 12, panel, PALE[at % 4], { luck: 0.4 }).walls(rounded(x - 13, z + 3, W, D), 8.4, 10.6, glass, "#7d97a3", { luck: 0.2 });
    for (let n = 0; n < 7; n += 1) { const a = x - 13 - W + n * 8, c = a + 8; b.quad([[a, 12, z + 3 + D], [c, 12, z + 3 + D], [c, 12, z + 3 - D], [a, 12, z + 3 - D]], panel, "#a9a59d").quad([[a, 12, z + 3 + D], [a, 12, z + 3 - D], [a, 16.4, z + 3 - D], [a, 16.4, z + 3 + D]], solar, "#fff", { both: true }).quad([[a, 16.4, z + 3 + D], [c, 12, z + 3 + D], [c, 12, z + 3 - D], [a, 16.4, z + 3 - D]], panel, "#c9c6bf").quad([[a, 12, z + 3 + D], [c, 12, z + 3 + D], [a, 16.4, z + 3 + D], [a, 16.4, z + 3 + D]], panel, "#c9c6bf"); }
    for (const [px, pz, h] of [[-25, -33, 52], [-6, -35, 62]]) { b.lathe(x + px, z + pz, [[0, 4.6], [h * 0.4, 3.6], [h * 0.8, 3.1], [h, 3.3]], printed, "#cbb8a0", { sides: 28 }).lathe(x + px, z + pz, [[h, 3.3], [h, 2.7], [h - 6, 2.5]], metal, DARK, { sides: 28 }); for (const y of [h * 0.55, h * 0.93]) b.lathe(x + px, z + pz, [[y, 3.4], [y, 4.3], [y + 0.3, 4.3], [y + 0.3, 3.3]], metal, STEEL, { sides: 28 }); }
    block(b, x + 33, z - 3, 10, 22, 5, { look: wall, hex: CLAY[(at + 1) % 4], luck: 0.7 }); pipes(b, [x + 16, z - 30], [x - 10, z - 24], 4, 3); tank(b, x + 26, z - 36, 5, 8); for (let n = 0; n < 5; n += 1) b.box(x - 30 + n * 7, z + 36, 3, 1.25, 0, 2.6, panel, ["#a4553c", "#5d7280", "#c5a15a"][n % 3], { luck: n / 5 });
  },
  farm(b, { x, z }, at) { for (let n = 0; n < 11; n += 1) for (const side of [-1, 1]) { const pz = -40 + (n + 0.5) * 7.4, room = Math.min(46, 60 - Math.abs(pz) * 0.5), ripe = hash(n >> 1, side + 1 + at, 2) > 0.62; b.box(x + side * room * 0.5, z + pz, room * 0.47, 2.8, 0, 0.5, panel, "#bdb6a8", { top: crop, lid: ripe ? "#a99a3a" : "#5c8a34" }); } tank(b, x + 47, z - 16, 4.4, 13); },
  water(b, { x, z }) { b.block(circle(x, z, 36, 64), 0, 1.6, panel, WHITE, { top: panel }).flat(circle(x, z, 34, 64), 1.62, water, "#ffffff"); for (const s of [-1, 1]) tank(b, x + s * 44, z - 30, 8.5, 20); block(b, x, z + 48, 20, 5, 2, {}); pipes(b, [x - 34, z - 40], [x + 34, z - 40], 3, 2); },
  power(b, { x, z }) { for (let r = 0; r < 8; r += 1) for (let c = 0; c < 7; c += 1) { const px = -44 + c * 14.6, pz = -44 + r * 12; if (Math.abs(px) + Math.abs(pz) * 0.58 > 60) continue; b.quad([[x + px - 6, 1.4, z + pz + 3.4], [x + px + 6, 1.4, z + pz + 3.4], [x + px + 6, 5.2, z + pz - 2.6], [x + px - 6, 5.2, z + pz - 2.6]], solar, "#fff", { both: true }).bar([x + px - 4, 0, z + pz], [x + px - 4, 3.4, z + pz], 0.14, metal, STEEL).bar([x + px + 4, 0, z + pz], [x + px + 4, 3.4, z + pz], 0.14, metal, STEEL); } },
  lab(b, { x, z }) { block(b, x - 20, z + 6, 21, 15, 5, { r: 5 }); b.lathe(x + 24, z - 7, Array.from({ length: 13 }, (_, n) => { const a = (n / 12) * (Math.PI / 2); return [Math.sin(a) * 23, Math.cos(a) * 21.5 + 0.01]; }), panel, WHITE, { sides: 48 }); tank(b, x - 21, z - 34, 7, 17); block(b, x + 24, z + 37, 11, 6, 2, { look: wall, hex: CLAY[2] }); },
  port(b, { x, z }, at, lights) {
    b.flat(circle(x, z, 50, 72), 0.06, road, "#5a5a5c").band(circle(x, z, 39.5, 72), circle(x, z, 38.4, 72), 0.075, paint, "#c9a24a").band(circle(x, z, 21, 72), circle(x, z, 20.5, 72), 0.075, paint, "#d8d6d0"); for (let n = 0; n < 4; n += 1) b.box(x + Math.cos((n * Math.PI) / 2) * 30, z + Math.sin((n * Math.PI) / 2) * 30, n % 2 ? 0.3 : 7, n % 2 ? 7 : 0.3, 0.06, 0.08, paint, "#d8d6d0");
    for (let n = 0; n < 24; n += 1) { const a = (n / 24) * Math.PI * 2, p = [x + Math.cos(a) * 41.5, z + Math.sin(a) * 41.5]; b.lathe(...p, [[0.06, 0.34], [0.16, 0.3]], metal, DARK, { sides: 10 }).flat(circle(...p, 0.24, 10), 0.17, lamp, "#ffd9a0"); lights.push([p[0], 0.4, p[1]]); }
    // (Four masts with floodlights, turned to the middle.)
    for (const way of [60, 180, 240, 322]) { const a = (way * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), p = [x + c * 52.5, z + s * 52.5]; b.bar([p[0], 0, p[1]], [p[0], 15, p[1]], 0.2, metal, STEEL, { sides: 10, r2: 0.12 }).box(...p, 0.3, 1.9, 14.6, 15.5, metal, DARK, { turn: a }); for (const k of [-1.2, 0, 1.2]) b.box(p[0] - c * 0.34 - s * k, p[1] - s * 0.34 + c * k, 0.06, 0.42, 14.75, 15.35, lamp, "#fff0d8", { turn: a }); lights.push([p[0] - c * 9, 15, p[1] - s * 9]); }
    b.lathe(x + 56, z, [[0, 4.4], [6, 3], [26, 2.6], [29, 3.4]], printed, "#d8cbb8", { sides: 32 }).lathe(x + 56, z, [[29, 6.2], [33, 7.2]], glass, "#5f7480", { sides: 32 }).lathe(x + 56, z, [[28.2, 0.1], [29, 6.4]], panel, WHITE, { sides: 32 }).lathe(x + 56, z, [[33, 7.6], [33.8, 7.4], [34.4, 3], [34.5, 0.01]], panel, WHITE, { sides: 32 }).bar([x + 56, 34, z], [x + 56, 45, z], 0.16, metal, STEEL, { r2: 0.04 });
    block(b, x - 18, z + 52, 14, 5, 2, { r: 2 }); block(b, x + 18, z - 53, 16, 4, 1, { r: 1 });
  },
  shipyard(b, { x, z }) { b.box(x, z, 43, 12, 0, 1.4, printed, "#6d6862"); for (let n = 0; n < 9; n += 1) { const px = x - 36 + n * 9, r = 9.5 * Math.sqrt(Math.max(0.05, 1 - ((n - 4) / 5.2) ** 2)); for (let k = 0; k < 14; k += 1) { const a = (k / 14) * Math.PI * 2, c = ((k + 1) / 14) * Math.PI * 2; b.bar([px, 11 + Math.sin(a) * r, z + Math.cos(a) * r], [px, 11 + Math.sin(c) * r, z + Math.cos(c) * r], 0.28, metal, STEEL); } } b.lathe(x, z, [[11, 0.01]], metal, STEEL); for (const s of [-34, 34]) { for (const d of [-26, 20]) b.box(x + s, z + d, 1.2, 1.2, 0, 36, metal, GOLD); b.box(x + s, z - 3, 1.4, 26, 36, 39, metal, GOLD); } b.box(x, z - 3, 40, 1.4, 39, 41, metal, GOLD); block(b, x, z + 42, 25, 7, 3, { look: wall, hex: CLAY[0] }); },
  garrison(b, { x, z }) { for (const d of [-27, -9, 9]) block(b, x - 16, z + d, 21, 5.5, 3, { look: wall, hex: "#a89c80" }); b.box(x + 25, z - 9, 11, 21, 0, 9, panel, "#7d7f78", { luck: 0.8 }); b.bar([x, 0, z + 32], [x, 26, z + 32], 0.16, metal, WHITE, { r2: 0.08 }); },
  park(b, { x, z }) { b.flat(circle(x + 14, z - 7, 24, 48), 0.09, water, "#fff").band(circle(x + 14, z - 7, 25.2, 48), circle(x + 14, z - 7, 24, 48), 0.12, printed, "#b8a68e"); for (let n = 0; n < 5; n += 1) { const a = 2 + n * 0.55; b.box(x + 14 + Math.cos(a) * 29, z - 7 + Math.sin(a) * 29, 1.1, 0.28, 0.42, 0.5, wood, "#a5774b", { turn: a + Math.PI / 2 }); } },
  air(b, { x, z }) { for (const s of [-1, 1]) b.lathe(x + s * 23, z + 1, [[0, 21], [14, 17.6], [29, 15.4], [40, 16.4], [43.5, 17.6]], printed, "#d3c8b8", { sides: 56 }).lathe(x + s * 23, z + 1, [[43.5, 17.6], [43.5, 16.8], [36, 14]], printed, "#8b8478", { sides: 56 }); block(b, x, z + 40, 35, 6, 2, {}); block(b, x, z - 36, 20, 5, 3, { look: wall, hex: CLAY[2] }); },
  mine(b, { x, z }) { for (let n = 0; n < 5; n += 1) b.lathe(x, z, [[0.05 + n * 0.02, 48 - n * 8], [0.06 + n * 0.02, 42 - n * 8]], trodden, n % 2 ? "#5b3322" : "#7c4128", { sides: 40 }); b.lathe(x - 14, z + 8, [[0, 17], [10, 3], [10.5, 0.1]], trodden, "#7c4128", { sides: 26 }); b.box(x + 44, z - 25, 3, 3, 0, 36, metal, GOLD).box(x + 28, z - 25, 26, 1.2, 36, 38.4, metal, GOLD); block(b, x - 48, z + 12, 5, 10, 3, { look: wall, hex: CLAY[1] }); },
  site(b, { x, z }) { b.box(x - 7, z + 3, 24, 18, 0, 0.6, printed, "#a59a8c"); for (let f = 0; f < 3; f += 1) { for (const px of [-28, -14, 0, 14]) for (const pz of [-12, 3, 18]) b.box(x + px, z + pz, 0.4, 0.4, f * 4, f * 4 + 4, printed, "#b8ada0"); b.box(x - 7, z + 3, 24, 17, f * 4 + 4, f * 4 + 4.35, printed, "#b8ada0"); } b.box(x + 34, z - 8, 0.9, 0.9, 0, 58, metal, GOLD).box(x + 14, z - 8, 32, 0.7, 58, 60, metal, GOLD).bar([x - 6, 58, z - 8], [x - 6, 20, z - 8], 0.06, metal, DARK); },
  // What the first of them landed in: their ship on its legs, three round huts joined up, and two rows of panels (ground/buildings.js has the same from the air).
  camp(b, { x, z }) {
    const sx = x + 21, sz = z - 15; b.lathe(sx, sz, [[6.4, 0.1], [6.4, 6], [9, 7.6], [22, 7], [29, 3.4], [31, 0.1]], panel, WHITE, { sides: 40 }).lathe(sx, sz, [[6.3, 0.1], [4.4, 2.6], [4.4, 2.3], [6.2, 0.1]], metal, DARK, { sides: 28 }).lathe(sx, sz, [[19, 7.4], [21, 7.2]], glass, "#5f7480", { sides: 40 });
    for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b.bar([sx + a * 4.6, 8.5, sz + c * 4.6], [sx + a * 9.4, 0.3, sz + c * 9.4], 0.32, metal, STEEL, { sides: 10 }).lathe(sx + a * 9.4, sz + c * 9.4, [[0, 1.6], [0.3, 1.4], [0.5, 0.1]], metal, DARK, { sides: 20 });
    const huts = [[-21, -12, 11], [-18, 20, 9.5], [8, 26, 8.5]]; for (const [hx, hz, r] of huts) b.lathe(x + hx, z + hz, Array.from({ length: 13 }, (_, n) => { const a = (n / 12) * (Math.PI / 2); return [Math.sin(a) * r * 0.86, Math.cos(a) * r + 0.01]; }), panel, WHITE, { sides: 44 }).lathe(x + hx, z + hz, [[2.1, r * 0.985], [3.2, r * 0.955]], glass, "#7d97a3", { sides: 44 });
    b.box(x - 19.5, z + 5, 1.7, 8, 0, 3.4, panel, "#c9c6bf", { r: 0.8 }).box(x - 5, z + 23, 6.5, 1.7, 0, 3.4, panel, "#c9c6bf", { r: 0.8 }); for (const pz of [12, 27]) b.quad([[x + 28, 1, z + pz + 4], [x + 42, 1, z + pz + 4], [x + 42, 5, z + pz - 3], [x + 28, 5, z + pz - 3]], solar, "#fff", { both: true }).bar([x + 35, 0, z + pz], [x + 35, 3, z + pz], 0.16, metal, STEEL);
    for (const [cx, cz, hex] of [[-3, -4, GOLD], [2, -1, "#7d7f78"], [0, 5, "#a4553c"], [6, 4, "#7d7f78"]]) b.box(x + cx, z + cz, 1.5, 1.1, 0, 1.9, panel, hex, { luck: 0.5 });
  },
};
const FLOORS = { homes: [paving, PAVE], farm: [paving, "#9b8f7f"], park: [grass, LAWN], garrison: [road, "#8b8674"], port: [road, "#77746f"], mine: [trodden, SOILS] };

// --- Streets
/** Which of a plot's six sides lies that way: 0 to 5, as hexagon() goes round. */
export const sideOf = (turn) => ((Math.round((turn - Math.PI / 6) / (Math.PI / 3)) % 6) + 6) % 6;
const streets = (city) => {
  const b = builder(), lamps = [], trees = [], green = city.bars.life > 0.35, passes = new Set(); // (No lamp stands in the middle of a passage.)
  for (const one of [...city.ways.flatMap(({ from, to, turn }) => [[from, turn], [to, turn + Math.PI]]), ...city.locks.flatMap(({ at, to, turn }) => [[at, turn], [to, turn + Math.PI]])]) passes.add(`${one[0]}/${sideOf(one[1])}`);
  for (const { at } of city.plots) {
    const hex = [1, 0.968, 0.962, 0.9].map((part) => hexagon(at, part)), mid = plotMiddle(at); b.band(hex[0], hex[1], 0, road, LANE).band(hex[1], hex[2], 0.004, metal, "#4d4b48").band(hex[2], hex[3], 0, paving, "#b3a793");
    // (Down to the ground, where the city ends.)
    for (let n = 0; n < 6; n += 1) { const [ax, az] = hex[0][n], [cx, cz] = hex[0][(n + 1) % 6]; b.quad([[cx, 0, cz], [ax, 0, az], [ax, -9, az], [cx, -9, cz]], printed, "#8b7764"); const [kx, kz] = hexagon(at, 0.93)[n], [lx, lz] = hexagon(at, 0.93)[(n + 1) % 6];
      for (const t of [0.2, 0.5, 0.8]) if (t !== 0.5 || !passes.has(`${at}/${n}`)) lamps.push({ x: kx + (lx - kx) * t, z: kz + (lz - kz) * t, turn: Math.atan2(mid.z - kz - (lz - kz) * 0.5, mid.x - kx - (lx - kx) * 0.5) + Math.PI });
      if (green) for (const t of [0.08, 0.35, 0.65, 0.92]) { const x = kx + (lx - kx) * t, z = kz + (lz - kz) * t; trees.push({ x, y: 0, z, r: 2.3 + 1.2 * hash(at, n, Math.round(t * 9)) }); b.box(x, z, 0.9, 0.9, 0, 0.42, printed, "#b8a68e", { r: 0.3, top: grass, lid: LEAFY }); } }
  }
  for (const { x, z, turn } of lamps) { const c = Math.cos(turn), s = Math.sin(turn); b.bar([x, 0, z], [x, 5.4, z], 0.075, metal, DARK, { sides: 8, r2: 0.05 }).bar([x, 5.4, z], [x + c * 1.5, 5.75, z + s * 1.5], 0.045, metal, DARK).box(x + c * 1.25, z + s * 1.25, 0.5, 0.11, 5.66, 5.74, metal, DARK, { turn }).box(x + c * 1.25, z + s * 1.25, 0.42, 0.08, 5.63, 5.66, lamp, "#ffdca8", { turn }); }
  return { shape: b.done(), trees, lamps };
};

// --- Domes: a frame of bars, a glass pane in each opening, a wall to stand on, ways through and locks.
const domeNet = () => {
  const ball = new IcosahedronGeometry(1, 4), p = ball.attributes.position, at = (n) => [p.getX(n), p.getY(n), p.getZ(n)], edges = new Map(), faces = [], key = (v) => v.map((w) => Math.round(w * 500)).join();
  for (let n = 0; n < p.count; n += 3) { const f = [at(n), at(n + 1), at(n + 2)]; if (f.every((v) => v[1] < 0.02)) continue; const own = f.map(([x, y, z]) => { if (y >= 0) return [x, y, z]; const l = Math.hypot(x, z); return [x / l, 0, z / l]; }); faces.push(own); own.forEach((v, k) => { const w = own[(k + 1) % 3], a = key(v), c = key(w); if (a === c || (v[1] < 0.001 && w[1] < 0.001)) return; edges.set(a < c ? `${a}|${c}` : `${c}|${a}`, [v, w]); }); }
  ball.dispose(); return { edges: [...edges.values()], faces };
};
let net = null;
export const domeParts = (city) => {
  if (!city.domes.length) return null; net ??= domeNet(); const b = builder(), pos = [], nor = [], luck = [], big = ([x, y, z], k = 1) => [x * DOME * k, 1.5 + y * DOME_HIGH * k, z * DOME * k];
  for (const [v, w] of net.edges) b.bar(big(v), big(w), 0.2, metal, "#c4c6c6", { sides: 6 });
  net.faces.forEach((f, n) => { const c = f.map((v) => big(v, 0.998)), [a, d, e] = c, u = d.map((v, k) => v - a[k]), w = e.map((v, k) => v - a[k]), m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...m); if (l < 1e-6) return; for (const v of c) { pos.push(...v); nor.push(...m.map((k) => k / l)); luck.push(hash(n, 3, 9)); } });
  const foot = circle(0, 0, DOME + 0.5, 72), in_ = circle(0, 0, DOME - 0.5, 72); b.walls(foot, 0, 1.5, printed, "#c9b9a4").walls(in_, 0, 1.5, panel, WHITE, { inside: true }).band(foot, in_, 1.5, panel, WHITE).walls(circle(0, 0, DOME - 0.52, 72), 1.2, 1.32, lamp, "#ffe2b8", { inside: true });
  const glassy = new BufferGeometry(); glassy.setAttribute("position", new BufferAttribute(Float32Array.from(pos), 3)); glassy.setAttribute("normal", new BufferAttribute(Float32Array.from(nor), 3)); glassy.setAttribute("luck", new BufferAttribute(Float32Array.from(luck), 1));
  return { frame: b.done(), glass: glassy };
};
const passages = (city) => {
  const b = builder(); if (!city.domes.length) return b;
  const arch = (x, z, turn, long, r, from) => { const c = Math.cos(turn), s = Math.sin(turn), at = (l, w, y) => [x + c * l - s * w, y, z + s * l + c * w], steps = 12; for (let n = 0; n < steps; n += 1) { const a = (n / steps) * Math.PI, e = ((n + 1) / steps) * Math.PI, p = (t, k) => [Math.cos(t) * k, Math.sin(t) * k * 1.12 + from]; for (const [k, side] of [[r, 1], [r - 0.35, -1]]) { const [w0, y0] = p(a, k), [w1, y1] = p(e, k), q = [at(-long, w0, y0), at(long, w0, y0), at(long, w1, y1), at(-long, w1, y1)]; b.quad(side < 0 ? [q[0], q[3], q[2], q[1]] : q, panel, side > 0 ? WHITE : "#c9c6bf"); } for (const l of [-long, long]) { const [w0, y0] = p(a, r + 0.12), [w1, y1] = p(e, r + 0.12), [v0, h0] = p(a, r - 0.5), [v1, h1] = p(e, r - 0.5); b.quad([at(l, w0, y0), at(l, w1, y1), at(l, v1, h1), at(l, v0, h0)], metal, DARK, { both: true }); } } const [t0, t1] = [at(-long, 0, from + r * 1.12 - 0.42), at(long, 0, from + r * 1.12 - 0.42)]; b.bar(t0, t1, 0.07, lamp, "#ffe9c8"); };
  for (const { x, z, turn } of city.ways) arch(x, z, turn, 6.4, 3.1, 0); for (const { x, z, turn } of city.locks) arch(x, z, turn, 3.2, 3.1, 0);
  return b;
};

/** A door of a lock, in two halves, across its middle: scene.js sets two into each and lets them sink into the ground. */
export const doorShape = () => {
  const b = builder(), steps = 14, r = 2.76, thick = 0.09, up = (t) => Math.sin(t) * r * 1.12; for (let n = 0; n < steps; n += 1) { const a = (n / steps) * Math.PI, e = ((n + 1) / steps) * Math.PI, w0 = Math.cos(a) * r, w1 = Math.cos(e) * r; for (const l of [-thick, thick]) b.quad([[l, 0, w0], [l, 0, w1], [l, up(e), w1], [l, up(a), w0]], metal, "#8f979b", { both: true }); b.quad([[-thick, up(a), w0], [thick, up(a), w0], [thick, up(e), w1], [-thick, up(e), w1]], metal, DARK, { both: true }); }
  for (const l of [-thick - 0.02, thick + 0.02]) { for (const [w0, w1, y0, y1] of [[-0.05, 0.05, 0, r * 1.11], [-1.03, -0.47, 1.35, 1.95], [0.47, 1.03, 1.35, 1.95], [-2.3, -0.2, 0.55, 0.62], [0.2, 2.3, 0.55, 0.62]]) b.quad([[l, y0, w0], [l, y0, w1], [l, y1, w1], [l, y1, w0]], metal, DARK, { both: true }); }
  return b.done();
};

export const buildCity = (city) => { const work = makeCity(city); let now; do now = work.next(); while (!now.done); return now.value; };
/** The same, a plot at a time. */
export const makeCity = function* (city) {
  const { shape, trees, lamps } = streets(city), parts = [{ at: -1, x: 0, z: 0, shape }], lights = [], lawns = [], ways = passages(city); if (ways.many) parts.push({ at: -2, x: 0, z: 0, shape: ways.done() });
  for (const { at, what } of city.plots) {
    const b = builder(), mid = plotMiddle(at), [kind, hex] = FLOORS[what] || [road, "#94897b"]; b.flat(hexagon(at, 0.904), 0.004, kind, hex);
    if (what === "homes") {
      const own = city.homes.filter((one) => Math.hypot(one.x - mid.x, one.z - mid.z) < ACROSS * 0.75), office = city.offices.find((one) => one.at === at), clear = (x, z, r) => own.every((one) => Math.abs(one.x - x) > one.w + r || Math.abs(one.z - z) > one.d + r) && !(office && Math.abs(x - office.x) < 26 + r && Math.abs(z - office.z) < 13.2 + r); if (office) glassTower(b, office, trees);
      for (const h of own) if (h.tower) tower(b, h, trees); else low(b, h, () => Math.hypot(h.x - mid.x, h.z - mid.z) < 30, trees);
      for (let n = 0; n < 90; n += 1) { const a = hash(n, at, 61) * 6.283, r = Math.sqrt(hash(n, at, 62)) * 50, x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r; if (!clear(x, z, 1.7) || trees.some((one) => !one.bush && Math.hypot(one.x - x, one.z - z) < 7)) continue; trees.push({ x, y: 0.3, z, r: 1.7 + hash(n, at, 63) * 1.1 }); b.box(x, z, 1.5, 1.05, 0, 0.46, printed, "#c3b199", { r: 0.5, top: grass, lid: LEAFY }); trees.push({ x: x + 0.8, y: 0.4, z, r: 0.55, bush: true }); if (n % 2) b.box(x, z + 1.75, 0.95, 0.24, 0.4, 0.48, wood, "#a5774b").box(x - 0.7, z + 1.75, 0.06, 0.2, 0, 0.4, metal, DARK).box(x + 0.7, z + 1.75, 0.06, 0.2, 0, 0.4, metal, DARK); }
    } else BUILD[what]?.(b, mid, at, lights);
    if (what === "park") { lawns.push(mid); for (let n = 0; n < 70; n += 1) { const a = hash(n, at, 21) * 6.283, r = Math.sqrt(hash(n, at, 22)) * 53, x = mid.x + Math.cos(a) * r, z = mid.z + Math.sin(a) * r; if (Math.hypot(x - mid.x - 14, z - mid.z + 7) > 30 && !trees.some((one) => Math.hypot(one.x - x, one.z - z) < 5)) trees.push({ x, y: 0, z, r: 2.6 + 2 * hash(n, at, 23) }); } }
    parts.push({ at, ...mid, shape: b.done() }); yield;
  }
  return { parts, trees, lawns, lamps, lights };
};

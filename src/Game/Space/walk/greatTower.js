/*! Open Historia — the great tower of a grown city, with its landing decks © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Built after the player's own model, "Neon Citadel": a foot of eight sides with gates and round landing decks, tall ribs that spread towards the ground, a shaft of
// light on four sides, two decks half way up and a dish on top. In the colours humans build in: white ribs, grey between them, dark glass, orange marks.
import { hash } from "../ground/land.js";
import { SHIPPED } from "../human/tones.js";
import { FLOOR, GROUND_FLOOR } from "./plan.js";
import { circle, KIND, rounded } from "./shapes.js";

const { panel, metal, lamp, paint, darkOffice, office, printed, shop } = KIND, { white: WHITE, steel: STEEL, orange: ORANGE, cool: COOL, warm: WARM } = SHIPPED, PALE = "#d3d5d4", GREY = "#80878e", COAL = "#3a4149", floorAt = (f) => GROUND_FLOOR + f * FLOOR;
const eight = (x, z, r) => Array.from({ length: 8 }, (_, n) => { const a = ((n + 0.5) / 8) * Math.PI * 2; return [x + (Math.cos(a) * r) / Math.cos(Math.PI / 8), z + (Math.sin(a) * r) / Math.cos(Math.PI / 8)]; });

/** Walls that lean from one outline to the next: `rows`: [[y, line], …], all with as many corners. */
const leaning = (b, rows, kind, hex, luck = 0) => {
  for (let k = 1; k < rows.length; k += 1) {
    const [y0, low] = rows[k - 1], [y1, top] = rows[k]; let u = 0;
    for (let n = 0; n < low.length; n += 1) { const m = (n + 1) % low.length, long = Math.hypot(low[m][0] - low[n][0], low[m][1] - low[n][1]); b.quad([[low[m][0], y0, low[m][1]], [low[n][0], y0, low[n][1]], [top[n][0], y1, top[n][1]], [top[m][0], y1, top[m][1]]], kind, hex, { luck, on: [[-u - long, y0], [-u, y0], [-u, y1], [-u - long, y1]] }); u += long; }
  }
};
export const greatTower = (b, h) => {
  const { x, z } = h, H = h.high, luck = (h.luck * 7.7) % 1, out = (a, r, side = 0) => [x + Math.cos(a) * r - Math.sin(a) * side, z + Math.sin(a) * r + Math.cos(a) * side], on = (a, r, y) => { const [px, pz] = out(a, r); return [px, y, pz]; };
  // The foot: a plinth, halls with windows all round, a roof that leans in.
  b.walls(eight(x, z, 30), 0, 0.4, paint, "#4a4e52").walls(eight(x, z, 29.4), 0.4, 5.2, shop, WHITE, { luck }); b.block(eight(x, z, 31), 5.2, 6.3, panel, WHITE, { under: true }).walls(eight(x, z, 31.03), 5.62, 5.78, lamp, WARM);
  leaning(b, [[6.3, eight(x, z, 29.5)], [10.6, eight(x, z, 27.6)]], darkOffice, "#4c5a66", luck); b.block(eight(x, z, 28.4), 10.6, 11.5, panel, PALE, { under: true }); leaning(b, [[11.5, eight(x, z, 26)], [15, eight(x, z, 21)]], panel, GREY); b.flat(eight(x, z, 21), 15, panel, GREY);
  for (let n = 0; n < 8; n += 1) { const a = ((n + 0.5) / 8) * Math.PI * 2, r = 31.4 / Math.cos(Math.PI / 8); leaning(b, [[0, rounded(...out(a, r), 1.5, 1.5, 0, a)], [6.6, rounded(...out(a, r - 0.4), 1.2, 1.3, 0, a)], [12.4, rounded(...out(a, r - 3.2), 1, 1.1, 0, a)]], printed, b.clays[2]); b.flat(rounded(...out(a, r - 3.2), 1, 1.1, 0, a), 12.4, panel, WHITE).hold(rounded(...out(a, r), 1.5, 1.5, 0, a)); }
  // Four gates: two leaning piers, a lintel with a line of light, a door of dark glass set back between them.
  for (let n = 0; n < 4; n += 1) {
    const a = (n / 4) * Math.PI * 2, at = (r, s) => out(a, r, s);
    for (const s of [-1, 1]) { leaning(b, [[0, rounded(...at(32.6, s * 5.1), 3.4, 1.5, 0, a)], [6.4, rounded(...at(32, s * 4.8), 3, 1.3, 0, a)], [9.6, rounded(...at(30.6, s * 4.3), 2, 1.1, 0, a)]], panel, WHITE); b.flat(rounded(...at(30.6, s * 4.3), 2, 1.1, 0, a), 9.6, panel, WHITE).hold(rounded(...at(32.6, s * 5.1), 3.4, 1.5, 0, a)); b.box(...at(35.95, s * 5.1), 0.06, 0.2, 0.6, 4.4, lamp, WARM, { turn: a }); }
    b.box(...at(31.6, 0), 2.9, 3.7, 5.4, 8.4, panel, GREY, { turn: a }).box(...at(34.55, 0), 0.1, 3.5, 7.3, 8, panel, ORANGE, { turn: a }).box(...at(34.3, 0), 0.2, 3.4, 5.2, 5.42, lamp, WARM, { turn: a }).box(...at(30.5, 0), 0.5, 3.7, 0, 5.4, darkOffice, "#5b6a76", { turn: a }).box(...at(31.05, 0), 0.08, 0.08, 0, 5.4, metal, STEEL, { turn: a });
    for (const s of [-1, 1]) b.box(...at(31.05, s * 1.9), 0.08, 0.06, 0, 5.4, metal, STEEL, { turn: a }); b.box(...at(31.05, 0), 0.08, 3.6, 3.2, 3.32, metal, STEEL, { turn: a });
  }
  // Two lit pictures over each of two gates, as the model has them.
  for (const a of [Math.PI / 2, Math.PI * 1.5]) for (const s of [-1, 1]) {
    const c = Math.cos(a), k = Math.sin(a), [mx, mz] = out(a, 28.6, s * 4.5), at = (w, y) => [mx + k * w + c * 0.32, y, mz - c * w + k * 0.32]; b.box(mx, mz, 0.28, 4.1, 12.6, 18.4, metal, "#22262a", { turn: a }).advert([at(-3.8, 12.9), at(3.8, 12.9), at(3.8, 18.1), at(-3.8, 18.1)], s > 0 ? 0 : 2, COOL);
    for (const w of [-2.6, 2.6]) b.bar([mx - k * w, 13.4, mz + c * w], [mx - k * w - c * 5, 12.4, mz + c * w - k * 5], 0.18, metal, STEEL);
  }
  // The middle: dark glass, with a line at every floor that shows between the ribs.
  const up = Math.round((H * 0.84 - GROUND_FLOOR) / FLOOR), core = (r) => circle(x, z, r, 24), wide = (y) => 13.2 - 5.4 * Math.min(1, y / (H * 0.62)); let from = 3; for (const to of [Math.round(up * 0.3), Math.round(up * 0.62), up]) { const r = wide(floorAt(to)); b.walls(core(r), floorAt(from), floorAt(to), darkOffice, "#3f4d58", { luck }); for (let f = from; f <= to; f += 1) b.block(core(r + 0.14), floorAt(f) - 0.18, floorAt(f) + 0.18, panel, COAL, { under: true }); from = to; }
  // The ribs: they stand close, no two next to each other alike, spread below and end in a slant. Each is windows between two edges. From the four white ones a post goes up and carries the round room.
  const MANY = 16, ribs = Array.from({ length: MANY }, (_, n) => { const tall = n % 4 === 0 ? 0 : n % 4 === 2 ? 0.9 - 0.06 * hash(n, 1, 77) : 0.5 + 0.26 * hash(n, 2, 77); return { a: ((n + 0.0) / MANY) * Math.PI * 2, tall, w: n % 4 === 2 ? 2.7 : 1.95, far: n % 4 === 2 ? 1 : 0.72 + 0.16 * hash(n, 3, 77), white: n % 4 === 2 }; });
  const flare = (y, far) => { const t = y / H; return (t < 0.2 ? 27.5 - ((t - 0.05) / 0.15) * 7.5 : t < 0.3 ? 20 - ((t - 0.2) / 0.1) * 5 : 15 - Math.min(1, (t - 0.3) / 0.6) * 5.2) * (t < 0.3 ? far + (1 - far) * (t / 0.3) : 1); };
  for (const { a, tall, w, far, white } of ribs) {
    if (!tall) continue; const top = H * tall, ys = [11.5, H * 0.2, H * 0.3, top - 7, top], line = (y, k, s = w, deep = 0) => { const r1 = flare(y, far) + k, r0 = 5, slim = s * (1 - 0.22 * Math.min(1, y / (H * 0.85))); return [out(a, r1, slim), out(a, r0 + deep, slim), out(a, r0 + deep, -slim), out(a, r1, -slim)]; };
    const rows = ys.map((y, k) => [y, k === 4 ? line(y, -4.2) : line(y, 0)]); leaning(b, rows, panel, white ? WHITE : GREY); b.quad([...rows[4][1]].reverse().map(([px, pz]) => [px, top, pz]), panel, white ? PALE : COAL);
    // (The strip of windows down its face, a hand deep in its frame, and the floors across it.)
    const face = (y, k, s) => { const slim = s * (1 - 0.22 * Math.min(1, y / (H * 0.85))), r = flare(y, far) + k; return [[...out(a, r, slim)], [...out(a, r, -slim)]].map(([px, pz]) => [px, y, pz]); };
    const strip = [H * 0.075, H * 0.2, H * 0.3, top - 8.2], inner = w * 0.62; for (let k = 1; k < 4; k += 1) { const [p, q] = face(strip[k - 1], 0.05, inner), [r, s] = face(strip[k], 0.05, inner); b.quad([p, q, s, r], darkOffice, white ? "#53626e" : "#46535e", { luck, on: [[inner, strip[k - 1]], [-inner, strip[k - 1]], [-inner, strip[k]], [inner, strip[k]]] }); }
    for (const s of [-1, 1]) for (let k = 1; k < 4; k += 1) { const at = (y) => { const [px, pz] = out(a, flare(y, far) + 0.12, s * inner * (1 - 0.22 * Math.min(1, y / (H * 0.85)))); return [px, y, pz]; }; b.bar(at(strip[k - 1]), at(strip[k]), 0.17, panel, white ? PALE : COAL, { sides: 4 }); }
    for (let f = Math.ceil((H * 0.075 - GROUND_FLOOR) / FLOOR); floorAt(f) < top - 8.2; f += 1) { const y = floorAt(f), [p, q] = face(y, 0.1, inner); b.bar(p, q, f % 6 ? 0.1 : 0.32, panel, f % 6 ? (white ? PALE : COAL) : white ? WHITE : GREY, { sides: 4 }); }
    if (white) { const r = flare(top - 7, far); b.box(...out(a, r - 1.1), 1.25, w * 0.84, top - 9.4, top - 8.2, panel, ORANGE, { turn: a }).bar(on(a, 8.7, top - 5), on(a, 8.7, H * 0.965 - 4.6), 0.3, metal, STEEL, { sides: 8 }); }
  }
  // Four shafts of glass over the gates, with lifts in them: a frame, lines of light down both edges.
  for (let n = 0; n < 4; n += 1) { const a = (n / 4) * Math.PI * 2, top = H * 0.8; for (const [y0, y1, r] of [[15, H * 0.3, 15.4], [H * 0.3, H * 0.62, 12], [H * 0.62, top, 9.4]]) { b.box(...out(a, r - 2.5), 2.5, 1.7, y0, y1, office, "#8b9ba6", { turn: a, luck }); for (const s of [-1, 1]) b.box(...out(a, r + 0.02, s * 1.72), 0.16, 0.16, y0, y1, panel, WHITE, { turn: a }).box(...out(a, r + 0.16, s * 1.38), 0.05, 0.07, y0 + 1, y1 - 1, lamp, COOL, { turn: a }); b.box(...out(a, r - 2.4), 2.75, 2.05, y1 - 0.6, y1 + 0.5, panel, WHITE, { turn: a }); for (let y = y0 + FLOOR * 4; y < y1 - 3; y += FLOOR * 4) b.box(...out(a, r - 2.4), 2.55, 1.8, y - 0.15, y + 0.15, metal, STEEL, { turn: a }); } }
  // The landing decks on arms round the foot, and two small ones half way up.
  const deck = (a, r, y, wide_, arm) => {
    const [px, pz] = out(a, r); b.lathe(px, pz, [[y - 1.5, wide_ * 0.42], [y - 0.7, wide_ * 0.93], [y - 0.55, wide_], [y, wide_]], panel, PALE, { sides: 40 }).flat(circle(px, pz, wide_ * 0.42, 40), y - 1.5, panel, GREY, { down: true }).walls(circle(px, pz, wide_ * 0.3, 32), y - 1.56, y - 1.5, lamp, WARM).flat(circle(px, pz, wide_, 40), y, paint, "#5a6067").walls(circle(px, pz, wide_ + 0.03, 40), y - 0.4, y - 0.24, lamp, COOL);
    b.band(circle(px, pz, wide_ * 0.8, 40), circle(px, pz, wide_ * 0.75, 40), y + 0.02, paint, ORANGE).band(circle(px, pz, wide_ * 0.98, 40), circle(px, pz, wide_ * 0.94, 40), y + 0.02, paint, WHITE); for (const s of [-1, 1]) b.box(px - Math.sin(a) * s * wide_ * 0.2, pz + Math.cos(a) * s * wide_ * 0.2, wide_ * 0.3, 0.22, y + 0.005, y + 0.03, paint, WHITE, { turn: a }); b.box(px, pz, 0.22, wide_ * 0.2, y + 0.005, y + 0.032, paint, WHITE, { turn: a });
    b.box(...out(a, r - wide_ * 0.9 - arm / 2), arm / 2 + 1, 1.7, y - 1.3, y - 0.1, panel, GREY, { turn: a }); for (const s of [-1, 1]) { const [ax, az] = out(a, r - wide_ - arm, s * 1.5), [cx, cz] = out(a, r - wide_ * 0.2, s * 1.5); b.bar([ax, y - 6.2, az], [cx, y - 1.1, cz], 0.38, metal, STEEL, { sides: 8, r2: 0.28 }); const [rx, rz] = out(a, r - wide_ - arm * 0.5, s * 1.62); b.box(rx, rz, arm / 2, 0.05, y - 0.1, y + 1, metal, STEEL, { turn: a }); }
  };
  for (const n of [1, 3, 5, 7]) deck((n / 8) * Math.PI * 2, 42, 12.6, 8.4, 6); for (const a of [Math.PI / 8 + 0.4, Math.PI * 1.125 + 0.4]) deck(a, 20.5, H * 0.56, 4.6, 3.4);
  // The neck and the dish: a room with glass all round, a roof ships can stand on.
  const y0 = floorAt(up), dish = H * 0.965; b.block(core(8.4), y0, y0 + 1.6, panel, WHITE, { under: true }).walls(core(5), y0 + 1.6, dish - 7, darkOffice, "#4c5a66", { luck }); for (let n = 0; n < 8; n += 1) b.box(...out((n / 8) * Math.PI * 2, 5.1), 0.35, 0.3, y0 + 1.6, dish - 6, panel, n % 2 ? GREY : WHITE, { turn: (n / 8) * Math.PI * 2 });
  b.lathe(x, z, [[dish - 8, 5.2], [dish - 6.4, 5.8], [dish - 3.4, 11.4], [dish - 3, 11.8]], panel, WHITE, { sides: 48 }).walls(circle(x, z, 11.3, 48), dish - 3, dish + 0.4, office, "#7e909c", { luck }).block(circle(x, z, 12.4, 48), dish + 0.4, dish + 1.6, panel, WHITE, { under: true, top: paint, lid: "#5a6067" }).walls(circle(x, z, 12.43, 48), dish + 0.8, dish + 1, lamp, COOL).walls(circle(x, z, 11.84, 48), dish - 3.3, dish - 3, panel, ORANGE).band(circle(x, z, 9, 48), circle(x, z, 8.4, 48), dish + 1.62, paint, ORANGE);
  for (let n = 0; n < 24; n += 1) b.box(...out((n / 24) * Math.PI * 2, 11.36), 0.1, 0.12, dish - 3, dish + 0.4, panel, WHITE, { turn: (n / 24) * Math.PI * 2 });
};

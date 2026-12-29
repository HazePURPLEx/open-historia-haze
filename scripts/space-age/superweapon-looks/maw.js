/*! Open Historia — sketch of a superweapon: the Maw © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// A worm of steel 190 km long, all of it behind one mouth 16 km wide. Frame in km; the mouth is at 0 and opens to AHEAD.
import * as THREE from "three";
import { sameDice } from "../../../src/runtime/space/age/galaxyShape.js";
import { forge, IS, way } from "../../../src/Game/Space/weapons/look/forge.js";
import { crust, lump } from "../../../src/Game/Space/weapons/look/rock.js";
import { many } from "../../../src/Game/Space/works/real/kit.js";
import { CALM, glows, LIMB, limbSides, line, PALE, ringCut, sections, stand, TRENCH, TURN } from "./parts.js";

const M = 0.006, SIDES = 18, AHEAD = way.unit([0.5, 0.04, 0.86]), { add, unit, cross } = way, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const side = unit(cross([0, 1, 0], AHEAD)), up = cross(AHEAD, side), at = (a, r, z) => add(add(AHEAD.map((v) => v * z), side, Math.cos(a) * r), up, Math.sin(a) * r), outward = (a) => unit(add(side.map((v) => v * Math.cos(a)), up, Math.sin(a)));
const ringAt = (r, z, sides = SIDES * 2) => Array.from({ length: sides }, (_, n) => at(((n + 0.5) / sides) * TURN, r, z));

const head = (F, dice) => {
  const shell = [[-11.5, 5.0], [-10.6, 6.3], [-7, 7.0], [-6.8, 6.5], [-6.1, 6.5], [-5.9, 7.3], [-2.2, 8.0], [-1.9, 7.6], [-1.2, 7.6], [-1, 8.2], [0.6, 8.0], [1.1, 7.4], [0.7, 6.7]], clads = [{ size: 220, is: IS.works }, { size: 260, is: IS.blue, what: { panes: 0.34 } }, { ...TRENCH }, { ...TRENCH }, { ...TRENCH }, { size: 300, what: { panes: 0.24, machines: 0.18 } }, { ...TRENCH }, { ...TRENCH }, { ...TRENCH }, PALE, PALE, { size: 170, is: IS.steel, what: CALM }];
  for (let k = 1; k < shell.length; k += 1) { const a = ringAt(shell[k - 1][1], shell[k - 1][0]), b = ringAt(shell[k][1], shell[k][0]), own = clads[k - 1]; for (let n = 0; n < a.length; n += 1) { const m = (n + 1) % a.length; F.clad(a[n], b[n], b[m], a[m], { away: AHEAD.map((v) => v * (shell[k][0] - 1)), ...(k > 11 ? { out: at(((n + 1) / a.length) * TURN, 0, 0).map((v, i) => v + AHEAD[i]) } : {}), ...own }); } }
  // The throat: steps that go down into the fire, each lit from below.
  const throat = [[0.7, 6.7], [-1.2, 6.2], [-1.4, 5.5], [-3.4, 5.1], [-3.6, 4.5], [-5.8, 4.1], [-6, 3.5], [-8.6, 3.0], [-8.8, 2.4]];
  for (let k = 1; k < throat.length; k += 1) { const flat = k % 2 === 0, a = ringAt(throat[k - 1][1], throat[k - 1][0]), b = ringAt(throat[k][1], throat[k][0]); for (let n = 0; n < a.length; n += 1) { const m = (n + 1) % a.length, mid = outward(((n + 1) / a.length) * TURN); F.clad(a[n], b[n], b[m], a[m], { out: flat ? AHEAD : mid.map((v) => -v), size: 130, is: IS.works, high: [4, 26], what: { panes: 0, vents: 0.14, machines: 0.4, layers: 0.2 }, dim: 1.3 }); if (!flat) F.louvres(F.frame(way.mix(way.mix(a[n], a[m], 0.5), way.mix(b[n], b[m], 0.5), 0.86), cross(AHEAD, mid), mid.map((v) => -v)), 0, 0, 170, 60, 22, { is: IS.ember }); } }
  { const r = ringAt(2.5, -8.7, 24); for (let n = 0; n < 24; n += 1) F.quad(AHEAD.map((v) => v * -9.4), r[n], r[(n + 0.5) | 0], r[(n + 1) % 24], { is: IS.flame, luck: 0.4, out: AHEAD }); }
  // Teeth: rows of wedges that lean in and back; every row a little turned from the one before it.
  [[0.4, 6.8, 26, 3.0, 0.72], [-1.5, 5.7, 22, 2.5, 0.62], [-3.7, 4.7, 18, 2.0, 0.55], [-6, 3.7, 14, 1.5, 0.5]].forEach(([z, r, count, long, wide], row) => { for (let n = 0; n < count; n += 1) { const a = ((n + row * 0.5) / count) * TURN, o = outward(a), t = cross(AHEAD, o), k = 0.86 + 0.28 * dice(), into = unit(add(o.map((v) => -v), AHEAD, 0.34 - row * 0.05)), base = at(a, r + 0.25, z - 0.2), cut = (s, w, d, bend) => { const p = add(add(base, into, long * k * s), AHEAD, bend); return [[-1, -1], [1, -1], [0.3, 1], [-0.3, 1]].map(([x, y]) => add(add(p, t, x * w), AHEAD, y * d)); };
    F.loft([cut(0, wide, 0.55, 0), cut(0.3, wide * 0.86, 0.46, 0.05), cut(0.72, wide * 0.42, 0.26, -0.05), cut(1, 0.03, 0.03, -0.42)], [{ size: 150, is: IS.steel, what: CALM }, { size: 150, is: IS.steel, what: CALM }, { size: 150, is: IS.steel, what: CALM }, { size: 150, is: IS.steel, what: CALM }], [null, null]); F.block(F.frame(at(a, r, z), t, unit(add(o.map((v) => -v), AHEAD, 0.5))), 0, 0, (wide * 2.3) / M, 210, -40, 90, { is: IS.works, dim: 1.2 }); } });
  // Six hooks round the mouth, by which it draws in what is larger than itself.
  for (let n = 0; n < 6; n += 1) { const a = ((n + 0.5) / 6) * TURN, o = outward(a), t = cross(AHEAD, o), P = (r, z, w, h) => [...at(a, r, z), w, h], rows = line([P(7.4, -6.4, 0.95, 0.9), P(9.8, -2.4, 1.1, 1.15), P(11.4, 3, 0.95, 1.05), P(10.8, 8.4, 0.66, 0.8), P(8.2, 12.4, 0.32, 0.42), P(5.6, 13.8, 0.03, 0.04)], 14), { rings, ways } = sections(rows, t, LIMB); F.loft(rings.slice(0, 11), limbSides({ keel: { size: 150, is: IS.works } }), [{ size: 100 }, null]); F.loft(rings.slice(10), Array(14).fill({ size: 300, is: IS.steel, gap: 3, what: CALM }), [null, null]);
    for (const k of [3, 7]) { const { p, S, w, h } = ways[k]; F.turned(add(p, S, -w * 1.2), S, [[0, 10], [0, (h * 1.05) / M], [(w * 0.3) / M, (h * 1.15) / M], [(w * 2.1) / M, (h * 1.15) / M], [(w * 2.4) / M, (h * 1.05) / M], [(w * 2.4) / M, 10]], { many: 24, is: IS.works }); }
    F.pipe([at(a, 7.3, -9), at(a, 10.6, -1.4)], 46, { many: 12, is: IS.bright }); F.pipe([at(a, 7.3, -9), at(a, 9, -5)], 74, { many: 12, is: IS.works }); }
  // Two orange bands round its brow.
  for (const z of [-4.9, -4.45]) for (let n = 0; n < SIDES * 2; n += 1) { const a = ((n + 1) / SIDES / 2) * TURN, o = outward(a); if (n % 6 < 2) F.block(F.frame(at(a, 7.55 + (z + 4.9) * 0.18, z), cross(AHEAD, o), o), 0, 0, 280, 60, -30, 12, { is: IS.red, cut: 2 }); }
};

const body = (F, dice) => {
  const spine = [[-11, 5.4], [-22, 5.6]].map(([z, r]) => [...AHEAD.map((v) => v * z), r]), rest = [[-24, -1, -32, 5.7], [-33, 4, -45, 5.5], [-33, 11, -60, 5.1], [-20, 14, -76, 4.6], [0, 11, -90, 4.0], [20, 2, -104, 3.3], [36, -9, -120, 2.4], [48, -14, -138, 1.2]], rows = line([...spine, ...rest].map(([x, y, z, r]) => [x, y, z, r, r]), 168), cut = ringCut(SIDES), { ways } = sections(rows, side, cut), PER = 4;
  for (let s = 0; s + PER < ways.length; s += PER) {
    const G = ways.slice(s, s + PER + 1), ring = (k, by) => { const g = G[k]; return cut.map(([x, y]) => add(add(g.p, g.S, x * g.w * by), g.N, y * g.w * by)); }, calm = (s / PER) % 5 === 2, plate = { size: 250, is: calm ? IS.steel : (s / PER) % 2 ? IS.blue : IS.plate, city: calm ? 0 : 0.3, what: calm ? CALM : { panes: 0.26, machines: 0.12 } };
    F.loft([ring(0, 1.04), ring(1, 1.1), ring(2, 1.02), ring(3, 0.9)], Array(SIDES).fill(plate), [{ size: 110, is: IS.works }, null]); F.loft([ring(3, 0.76), ring(4, 0.76)], Array(SIDES).fill({ ...TRENCH, size: 90, what: { panes: 0.05, vents: 0.1, machines: 0.5, layers: 0.1 } }), [null, null]);
    { const a = ring(3, 0.9), b = ring(3, 0.74); for (let n = 0; n < SIDES; n += 1) { const m = (n + 1) % SIDES; F.quad(a[n], a[m], b[m], b[n], { is: IS.works, dim: 0.7, out: G[3].T }); } }
    // Between two of its rings the furnace shows.
    for (let n = 0; n < SIDES; n += 1) { const a = ((n + 1) / SIDES) * TURN, g = G[3], q = G[4], o = unit(add(g.S.map((v) => v * Math.cos(a)), g.N, Math.sin(a))), p = add(way.mix(g.p, q.p, 0.5), o, g.w * 0.77); if (n % 3) F.louvres(F.frame(p, cross(g.T, o), o), 0, 0, (g.w * 0.24) / M, 60, 14, { is: IS.ember }); }
    // Blades along its back in three rows, guns low on its flanks.
    for (const a of [1.571, 0.75, 2.39]) { const g = G[1], o = unit(add(g.S.map((v) => v * Math.cos(a)), g.N, Math.sin(a))), up_ = dot(o, [0, 1, 0]) > -2, tall = (g.w * (a === 1.571 ? 0.86 : 0.5)) / M; if (up_) F.blade(F.frame(add(g.p, o, g.w * 1.06), g.T.map((v) => -v), o), tall * 0.85, tall, tall * 0.09, { lean: 0.95, is: a === 1.571 ? IS.steel : IS.plate }); }
    for (const a of [0.1, 3.04]) { const g = G[1], o = unit(add(g.S.map((v) => v * Math.cos(a)), g.N, Math.sin(a))); F.gun(F.frame(add(g.p, o, g.w * 1.08), g.T.map((v) => -v), o), 92, { long: 2.9 }); }
  }
};

export const MAW = {
  stage: { place: "saturn", bars: { air: 0, warmth: 0, water: 0, life: 0 }, R: 2575, high: 9000, hide: true, at: { lng: 20, lat: 10 }, sun: [-0.62, 0.42, 0.66], eye: [28, 7.5, 36], look: [-1, -0.8, -9], lens: 50, wide: 150, stain: 14, below: [0.06, 0.05, 0.035], giant: { r: 58232, at: [-52000, -21000, -128000], pole: [0.28, 0.93, 0.22] } },
  make: (stage) => {
    const dice = sameDice(17), F = forge({ metre: M, dice, closed: true }); head(F, dice); body(F, dice); stand(stage, F, { warm: true, pale: 1.25 });
    // What it eats: a small moon, broken already, and its pieces on their way in.
    const stone = stage.shaded(crust(stage.all, { low: [0.12, 0.105, 0.09], high: [0.25, 0.22, 0.19], bare: [0.62, 0.7, 0.76], much: -0.05, by: 0.8 }), "float nl = max(dot(f, sun), 0.)"), prey = new THREE.Mesh(lump(dice, [4.6, 3.9, 4.2], [0.3, 0.16, 0.06], 110, 22), stone); const there = add(add(AHEAD.map((v) => v * 14.5), side, -6.5), up, -7.5); prey.position.set(...there); prey.rotation.set(0.5, 1.1, 0.2); prey.userData.solid = true; prey.frustumCulled = false; stage.body.add(prey);
    for (let k = 0; k < 4; k += 1) { const rows = []; for (let n = 0; n < 420; n += 1) { const t = dice() ** 0.8, wide = 1 + 4.6 * t, a = dice() * TURN, r = wide * (0.1 + 0.95 * dice()), big = 0.04 + 0.62 * dice() ** 14, mid = way.mix(AHEAD.map((v) => v * -1), there, t * 1.25); rows.push({ at: add(add(mid, side, Math.cos(a) * r), up, Math.sin(a) * r + 3 * t * (1 - t)), turn: [dice() * 6, dice() * 6, dice() * 6], size: [big * (0.8 + dice() * 0.5), big, big * (0.8 + dice() * 0.5)] }); } const one = many(lump(dice, [1, 0.8, 0.9], [0.4, 0.2, 0.05], 12, 5), stage.shaded(crust(stage.all, { low: [0.12, 0.105, 0.09], high: [0.25, 0.22, 0.19], bare: [0.62, 0.7, 0.76], much: 0.04, by: 1.4 }), "float nl = max(dot(f, sun), 0.)"), rows); one.userData.solid = true; stage.body.add(one); }
    stage.body.add(glows(stage.all, [{ at: AHEAD.map((v) => v * -5), size: 13, much: 0.95, tint: [1, 0.42, 0.1] }], { soft: 3 }));
  },
};

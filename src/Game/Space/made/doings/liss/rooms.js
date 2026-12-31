/*! Open Historia — made worlds: the Liss' shops, from inside © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Pearl, gold and light set into it, soft curves, as their city is outside (kitLiss.js). Metres; x to the right as he comes in, z from the front to the back.
import { Mesh } from "three";
import { mix } from "../../noise.js";
import { createNet as net } from "../../net.js";
import { MADE } from "../roomLook.js";

const TURN = Math.PI * 2, GOLD = "#d6a45c", SEA = "#8fe9ff", AMBER = "#ffc684";
const { gold, pulse, dance, sea, ray, steam, flame } = MADE;
const ring = (n, x, y, z, r0, r1, dye, kind, many = 56) => n.sheet((u, v) => { const r = mix(r0, r1, v); return [x + Math.cos(u * TURN) * r, y, z + Math.sin(u * TURN) * r]; }, many, 1, dye, kind, { face: () => [0, 1, 0] });
/** A net that knows which of its points belong to which thing, so that a test can see whether two things cut into each other (rooms.test.js): `of(name)`: what comes now is part of that. */
const createNet = () => { const n = net(), plain = n.sheet, done = n.done, things = []; let many = 0; n.sheet = (at, nu, nv, ...more) => { many += nu * nv * 2; return plain(at, nu, nv, ...more); }; n.of = (name) => { things.push({ name, from: many }); return n; }; n.done = () => { const g = done(); g.userData.things = things.map((one, k) => ({ ...one, to: things[k + 1]?.from ?? many })); return g; }; return n; };
/** Where the weapons of the shop lie: in the arches of its walls and under glass. The shop itself is shaped and lit beforehand: scripts/space-age/made-worlds/inside/arms.py. [{ look, at: [x, y, z], turn, stands }] */
export const ARMS_SHOWN = Object.freeze([
  ...[[-1, 5.0, "reef"], [-1, 8.6, "current"], [-1, 12.2, "tide"], [1, 5.0, "current"], [1, 8.6, "reef"], [1, 12.2, "winged"]].map(([side, z, look]) => ({ look, at: [side * 8.53, 1.62, z], turn: side > 0 ? 0 : Math.PI, wall: side, fits: [1.32, 0.56] })),
  ...[-7.3, -6.3, -5.3, 5.3, 6.3, 7.3].map((x, n) => ({ look: ["reef", "tide", "reef", "current", "tide", "current"][n], at: [x, 1.62, 19.0], turn: Math.PI / 2, upright: true, fits: [1.5, 0.6] })),
  { look: "tide", at: [-3.1, 1.42, 8.0], turn: 0.7, stands: true, fits: [0.98, 0.7], hood: 1.0 }, { look: "winged", at: [3.1, 1.66, 8.0], turn: 0, stands: true, fits: [1.22, 0.7], hood: 1.7 },
]);

/** What lies on the restaurant's counter and is sold there (doings/wares.js), and where: the four kinds of dish in turn. */
const DISHES = ["sea-grapes", "tide-broth", "first-water", "glass-eel"], dishAt = (k) => { const a = (k / 10 - 0.5) * 0.78; return [Math.sin(a) * 8.62, 13.4 + 9 - Math.cos(a) * 8.62]; };
export const FOOD_SHOWN = Object.freeze(Array.from({ length: 11 }, (_, k) => { const [x, z] = dishAt(k), high = [0.27, 0.13, 0.42, 0.09][k % 4], wide = [0.42, 0.4, 0.24, 0.4][k % 4]; return { id: DISHES[k % 4], at: [x, 1.02 + high / 2, z], size: [wide, high, wide] }; }));
/** Where one sits in the restaurant, for the crowd and for him: [x, z, where he looks]. */
export const FOOD_TABLES = Object.freeze([[-6.2, 5.2], [-6.2, 9.4], [6.2, 5.2], [6.2, 9.4]]);
/** Of the restaurant only what moves: the sea behind its far wall, the flames of the stove, steam over pans, pots and the broth on the counter. All else is shaped and lit beforehand: scripts/space-age/made-worlds/inside/plate.py. */
export const foodRoom = () => {
  const n = createNet(), hot = net(), up = (_, v) => [_, v], stands = (x, y, z, wide, high, kind, turns) => { for (const a of turns) hot.sheet((u, v) => [x + (u - 0.5) * wide * Math.cos(a), y + v * high, z + (u - 0.5) * wide * Math.sin(a)], 1, 1, "#ffffff", kind, { skin: up }); };
  n.of("sea wall"); n.sheet((u, v) => [mix(-7.5, 7.5, u), mix(1.3, 4.5, v), 18.95], 1, 1, SEA, sea);
  const STOVE = [0.97, 18.24]; for (const x of [-3, -2.4, -1.8, 1.8, 2.4, 3]) for (let k = 0; k < 9; k += 1) { const a = (k / 9) * TURN; stands(x + Math.cos(a) * 0.155, STOVE[0], STOVE[1] + Math.sin(a) * 0.155, 0.055, 0.12, flame, [0]); }
  for (const [x, y, wide] of [[-1.8, 1.12, 0.42], [3, 1.12, 0.42], [-2.4, 1.46, 0.5], [2.4, 1.46, 0.5]]) stands(x, y, STOVE[1], wide, 1.1, steam, [0.4, -0.7]); for (let k = 1; k < 11; k += 4) { const [x, z] = dishAt(k); stands(x, 1.10, z, 0.24, 0.42, steam, [0.4, -0.7]); }
  return { size: [9, 6.4, 19.1], calm: "#8a7a66", dim: 0.30, solid: n.done(), clear: hot.done(), mirrored: true, lamps: [] };
};

/** The dance club. The floor in its middle, the players at the back before a wall of light, the bar along the left, soft seats along the right. */
export const CLUB_FLOOR = Object.freeze({ at: [0, 10.4], r: 6.2 });
export const CLUB_SEATS = Object.freeze([[14.6, 5.4], [14.6, 9.6], [14.6, 13.8]]);
/** Of the club what goes with the music, and the sea behind the pipes. All else is shaped and lit beforehand: scripts/space-age/made-worlds/inside/tide.py. */
export const clubRoom = () => {
  const n = createNet(), ground = createNet(), half = 18.35, high = 8.6, deep = 21, [fx, fz] = CLUB_FLOOR.at, R = CLUB_FLOOR.r;
  // Lines of light along both sides of each rib of the ceiling (its bend: arms.py `vault`).
  for (const [k, z] of [3.3, 7.5, 11.7, 15.9].entries()) for (const side of [-1, 1]) { n.of(`line ${z} ${side}`); n.sheet((u, v) => { const a = (0.05 + 0.90 * u) * Math.PI, c = Math.cos(a); return [-Math.sign(c) * Math.abs(c) ** 0.5 * (half - 0.05), 3.5 + 5.25 * Math.sin(a) ** 0.7 - 0.05, z + side * (0.29 + v * 0.05)]; }, 60, 1, k % 2 ? AMBER : SEA, pulse, { skin: (u) => [Math.abs(u - 0.5) * 2 + k * 0.24, 0] }); }
  // Behind the players the sea; in front of each pipe a line, the strings of the ring, an edge of light round the steps.
  n.of("sea wall"); n.sheet((u, v) => [mix(-9.5, 9.5, u), mix(3.9, 7.4, v), deep - 0.10], 1, 1, SEA, sea); for (let k = 0; k < 39; k += 1) { n.of(`pipe ${k}`); const x = -9.5 + k * 0.5, h = 1.6 + 3.4 * Math.exp(-((x / 4.6) ** 2)) + 0.5 * Math.sin(k * 1.9); n.sheet((u, v) => [x + (u - 0.5) * 0.05, 1.30 + v * (h - 0.72), 20.25], 1, 8, k % 4 === 2 ? AMBER : SEA, pulse, { skin: (_, v) => [v * 0.8 + Math.abs(k - 19) * 0.05, 0] }); }
  n.of("stage"); for (const [r, y] of [[6.6, 0.25], [6.0, 0.5], [5.4, 0.75]]) n.sheet((u, v) => { const a = u * Math.PI; return [-Math.cos(a) * (r + 0.004), y - 0.09 + v * 0.03, deep - Math.sin(a) * (r * 0.62 + 0.006)]; }, 64, 1, SEA, pulse, { skin: () => [y, 0] }); n.of("harp"); for (let k = 0; k < 13; k += 1) { const x = -0.78 + k * 0.13, h = Math.sqrt(0.9 - x * x); n.sheet((u, v) => [x + (u - 0.5) * 0.012, mix(1.22, 1.72 + h, v), 18.9], 1, 1, SEA, pulse, { skin: () => [k / 13, 0] }); }
  // The floor that lights up, a rim of gold and light round it, a wreath of rings over it with drops of light.
  n.of("floor"); n.sheet((u, v) => { const r = mix(R, R + 0.35, v); return [fx + Math.cos(u * TURN) * r, 0.012, fz + Math.sin(u * TURN) * r]; }, 96, 1, GOLD, gold, { face: () => [0, 1, 0] }); ring(n, fx, 0.014, fz, R + 0.12, R + 0.2, SEA, pulse, 96); ground.sheet((u, v) => [fx + Math.cos(u * TURN) * R * v, 0.010, fz + Math.sin(u * TURN) * R * v], 72, 6, SEA, dance, { face: () => [0, 1, 0] });
  for (const [k, [r, y]] of [[5.4, 6.9], [4.1, 6.4], [2.8, 5.9], [1.5, 5.4]].entries()) { n.of(`ring ${k}`); n.sheet((u, v) => { const c = v * TURN, q = r + 0.09 * Math.cos(c); return [fx + Math.cos(u * TURN) * q, y + 0.09 * Math.sin(c), fz + Math.sin(u * TURN) * q]; }, 80, 8, GOLD, gold); n.sheet((u, v) => { const q = r + 0.02 - 0.13 * v; return [fx + Math.cos(u * TURN) * q, y - 0.10, fz + Math.sin(u * TURN) * q]; }, 80, 1, k % 2 ? AMBER : SEA, pulse, { skin: (u) => [u * 2 + k * 0.25, 0] }); for (let q = 0; q < 6; q += 1) { const a = (q / 6) * TURN + k; n.bar([fx + Math.cos(a) * r, y, fz + Math.sin(a) * r], [fx + Math.cos(a) * r, high, fz + Math.sin(a) * r], 0.012, 0.012, 4, GOLD, gold); } for (let q = 0; q < Math.round(r * 9); q += 1) { const a = (q / Math.round(r * 9)) * TURN, l = 0.25 + 0.5 * Math.abs(Math.sin(q * 2.3 + k)); n.sheet((u, v) => [fx + Math.cos(a) * r + (u - 0.5) * 0.02 * Math.sin(a), y - 0.12 - v * l, fz + Math.sin(a) * r + (u - 0.5) * 0.02 * Math.cos(a)], 1, 2, "#dffcff", pulse, { skin: (_, v) => [v + q * 0.07, 0] }); } }
  const lampsOf = [{ at: [-13.4, 2.6, 7], colour: "#ffb25a", strong: 3.0, reach: 7 }, { at: [-13.4, 2.6, 13], colour: "#ffb25a", strong: 3.0, reach: 7 }, { at: [0, 3.2, 18], colour: "#5fe6ea", strong: 4, reach: 11 }, { at: [14.6, 2.4, 9.6], colour: "#ffb25a", strong: 1.8, reach: 8 }, ...[0, 1, 2, 3, 4, 5].map((k) => ({ at: [Math.cos(k) * 5, 4.8, fz + Math.sin(k) * 5], colour: k % 3 === 2 ? "#ffa040" : "#35dfe6", strong: 4, reach: 11 })), ...[[-16.5, 5.6, 4], [-16.5, 5.6, 16], [16.5, 5.6, 4], [16.5, 5.6, 16]].map((at, k) => ({ at, colour: k % 2 ? "#2fc3cc" : "#f0a058", strong: 5.5, reach: 13 }))];
  return { size: [half, high, deep], calm: "#3a6a72", dim: 0.34, solid: n.done(), floor: ground.done(), lamps: lampsOf,
    // Six cones of light that turn over the floor with the music.
    fill: ({ group, look }) => { const rays = Array.from({ length: 6 }, (_, k) => { const cone = createNet(); cone.sheet((u, v) => { const r = 0.06 + 1.15 * v; return [Math.cos(u * TURN) * r, -v * 7, Math.sin(u * TURN) * r]; }, 24, 6, k % 3 === 2 ? "#ffa040" : "#35dfe6", ray); const m = new Mesh(cone.done(), look.clear); m.position.set(fx + Math.cos((k / 6) * TURN) * 4.1, 6.3, fz + Math.sin((k / 6) * TURN) * 4.1); m.renderOrder = 6; group.add(m); return m; }); return { rays, dispose() { for (const m of rays) m.geometry.dispose(); } }; },
    moves: ({ look, own, beat, seconds }) => { look.shared.rays.value.set(fx, 0, fz); own?.rays.forEach((m, k) => { const t = beat.bars * 0.8 + seconds * 0.12 + k * 1.05; m.rotation.set(0.5 * Math.sin(t), 0, 0.5 * Math.cos(t * 0.83 + k)); }); for (let k = 0; k < 6; k += 1) { const one = lampsOf[4 + k], a = beat.bars * 0.4 + (k / 6) * TURN; look.light(4 + k, { ...one, at: [fx + Math.cos(a) * 5, 4.6, fz + Math.sin(a) * 5], strong: 1.6 + 4.4 * beat.hit * (k % 2 ? 1 : 0.5) + 1.4 * beat.low }); } look.light(2, { ...lampsOf[2], strong: 2 + 4 * beat.low }); } };
};

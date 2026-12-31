/*! Open Historia — made worlds: homes to buy in the city of the Liss: where they stand and what stands about them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only data, and light enough for the workers that lay out the city: liss-city.js spreads it into its own lists, as it does venues.js. Each home is shaped and lit beforehand (scripts/space-age/made-worlds/inside/homes.py) and shown by made/inside/insides.js `homes`;
// what of it is solid, and what one sees of it from far off, is in made/kitHomes.js. What it costs and what is written when somebody buys it: runtime/space/age/cityHomes.js.
import { inside } from "./venues.js";

const WEST = -Math.PI / 2, TURN = Math.PI * 2;
/** `at`: its own middle; `turn`: which way one looks who comes out of it. `unit`: its shape in inside/. */
export const HOMES = { shore: { unit: "shore", at: [110, -14], turn: WEST }, villa: { unit: "villa", at: [168, -58], turn: -1.9 }, garden: { unit: "flats", at: [-112, -14], turn: -WEST } };
/** What insides.js puts up: [unit, x, z, turn]. */
export const HOME_UNITS = Object.values(HOMES).map(({ unit, at: [x, z], turn }) => [unit, x, z, turn]);
const { shore, villa, garden } = HOMES, on = inside(shore), marks = [], lights = [], places = [], put = (shape, [x, z, turn], wide = 1, tall = wide, y = 0) => { marks.push({ shape, at: [x, z], y, turn, wide, tall }); }, light = ([x, z], y, colour, strong, long = 0) => { lights.push([x, y, z, colour, strong, long]); };
const tree = (at, k, tall) => { put("pot0", at); put(`tree${k}`, at, tall, tall, 0.28); light(at, 1.0, "#a6efe2", 2.2); }, bed = (at, k, trees) => { put(`garden${k % 2}`, at); const [x, z, turn] = at; for (const [n, tall] of trees.entries()) { const a = turn + (n * TURN) / trees.length; put(`tree${(k + n * 3) % 4}`, [x + Math.cos(a) * 1.6, z + Math.sin(a) * 1.6, a * 2], tall, tall, 0.28); } light(at, 1.1, "#a6efe2", 2.6); };
for (const { unit, at, turn } of Object.values(HOMES)) put(`home-${unit}`, [...at, turn]);
// The terrace of the first: a way in from the west between two gardens, the pool behind it, and nothing but water after that.
put("pool", on(0, 17.2), 5.2, 1); light(on(0, 17.2), 2.0, "#4fe0d8", 2.6); for (const e of [-1, 1]) {
  bed(on(e * 14.6, -13.2, 0.6 * e), e > 0 ? 0 : 1, [1.35, 1.1]); bed(on(e * 16.6, 9.5, 1.9 * e), e > 0 ? 1 : 0, [1.5, 1.25, 1.0]); tree(on(e * 10.6, 20.0, e), e > 0 ? 2 : 1, 1.35); put("crescent0", on(e * 18.6, -2.2, (e * Math.PI) / 2)); light(on(e * 18.6, -2.2), 1.0, "#a6efe2", 1.8);
  for (const [a, b] of [[4.6, -16.5], [4.6, -11.2], [8.8, 12.4]]) { put("lantern", on(e * a, b), 1.15); light(on(e * a, b), 1.2, "#ffd9a0", 1.5); }
}
light(on(0, -9.6), 3.4, "#ffdca8", 2.6, 0); light(on(0, 9.8), 3.4, "#ffdca8", 2.4, 0); for (const e of [-1, 1]) light(on(e * 7.4, 0), 2.4, "#c9f2ea", 1.3, 11); light(on(0, 0), 3.0, "#ffd9a8", 2.0, 8);
/** (How far its front lies before its middle, half as wide, how deep.) */
const ROOM = { shore: [-6.2, 5.2, 12.6], villa: [-2.4, 9, 10.6], garden: [-3.4, 5.6, 10.5] };
/** Where he stands who asks about one: before its door. And how far its inside goes (doings/rooms.js `isIn`). */
export const HOME_DOORS = Object.fromEntries(Object.entries(HOMES).map(([id, house]) => { const [x, z, turn] = inside(house)(0, ROOM[id][0] - 2.0); return [id, { at: [x, z], turn: turn + Math.PI }]; }));
export const HOMES_IN = Object.entries(HOMES).map(([id, house]) => { const [x, z] = inside(house)(0, ROOM[id][0]); return { id, house: { at: [x, z], turn: house.turn }, size: ROOM[id].slice(1), from: 0 }; });
// The round house west of the square: its flat on the ground floor is for sale, the others are lived in.
{ const to = inside(garden); for (const e of [-1, 1]) { bed(to(e * 14.2, -13.4, 0.5 * e), e > 0 ? 1 : 0, [1.3, 1.05]); tree(to(e * 19.4, 6, e), e > 0 ? 0 : 3, 1.4); tree(to(e * 9.4, 17.6, e), e > 0 ? 1 : 2, 1.45); for (const [a, b] of [[4.6, -16.5], [2.6, -9.4], [16.4, -3.4]]) { put("lantern", to(e * a, b), 1.15); light(to(e * a, b), 1.2, "#ffd9a0", 1.5); } light(to(e * 8, -5.6), 2.8, "#ffdca8", 2.2); light(to(e * 13, 6), 4, "#c9f2ea", 1.5, 8); } light(to(0, -5.4), 2.8, "#ffdca8", 2.4); light(to(0, 1.5), 2.6, "#ffd9a8", 1.8, 6); light(to(0, 12), 4, "#ffd9a0", 1.6, 14); }
// The villa: its own terrace, with nothing on it that isn't its own but lamps, and light round about.
{ const to = inside(villa); for (const [a, b] of [[-2.4, -13.6], [-11.2, -9.2], [10.8, 9.4], [-10.8, 9.4]]) { put("lantern", to(a, b), 1.15); light(to(a, b), 1.2, "#ffd9a0", 1.5); } for (const [a, b] of [[-4.5, -6], [4.5, -5]]) light(to(a, b), 3.6, "#ffdca8", 2.6); light(to(10.5, -8), 0.8, "#4fe0d8", 2.6); light(to(0, 3), 3.6, "#ffd9a8", 2.2, 8); for (const e of [-1, 1]) light(to(e * 8, 11), 2.4, "#c9f2ea", 1.5); }
export const HOME_FLOORS = [{ name: "the shore terrace", at: [112, -14], r: 28, shape: "terrace", stem: "stem" }, { name: "the shell terrace", at: villa.at, r: 15.5, shape: "terrace", stem: "stem" }, { name: "the garden terrace", at: garden.at, r: 27, shape: "terrace", stem: "stem" }], HOME_MARKS = marks, HOME_LIGHTS = lights, HOME_PLACES = places;
export const HOME_WAYS = [{ shape: "footway", long: 40, wide: 9, paved: true, walk: true, along: [[53, 0, -8], [70, 0, -12.5], [87, 0, -14]] }, { shape: "footway", long: 40, wide: 9, paved: true, walk: true, along: [[132, 0, -31], [142, 0, -39.5], [155, 0, -49.5]] }, { shape: "footway", long: 40, wide: 9, paved: true, walk: true, along: [[-53, 0, -8], [-70, 0, -12.5], [-88, 0, -14]] }];

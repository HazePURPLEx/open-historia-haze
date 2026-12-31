/*! Open Historia — made worlds: homes to buy in the city of the Liss: where they stand and what stands about them © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Only data, and light enough for the workers that lay out the city: liss-city.js spreads it into its own lists, as it does venues.js. Each home is shaped and lit beforehand (scripts/space-age/made-worlds/inside/homes.py) and shown by made/inside/insides.js `homes`;
// what of it is solid, and what one sees of it from far off, is in made/kitHomes.js. What it costs and what is written when somebody buys it: runtime/space/age/cityHomes.js.
import { inside } from "./venues.js";

const WEST = -Math.PI / 2, TURN = Math.PI * 2;
/** `at`: its own middle; `turn`: which way one looks who comes out of it. `unit`: its shape in inside/. */
export const HOMES = { shore: { unit: "shore", at: [110, -14], turn: WEST } };
/** What insides.js puts up: [unit, x, z, turn]. */
export const HOME_UNITS = Object.values(HOMES).map(({ unit, at: [x, z], turn }) => [unit, x, z, turn]);
const { shore } = HOMES, on = inside(shore), marks = [], lights = [], places = [], put = (shape, [x, z, turn], wide = 1, tall = wide, y = 0) => { marks.push({ shape, at: [x, z], y, turn, wide, tall }); }, light = ([x, z], y, colour, strong, long = 0) => { lights.push([x, y, z, colour, strong, long]); };
const tree = (at, k, tall) => { put("pot0", at); put(`tree${k}`, at, tall, tall, 0.28); light(at, 1.0, "#a6efe2", 2.2); }, bed = (at, k, trees) => { put(`garden${k % 2}`, at); const [x, z, turn] = at; for (const [n, tall] of trees.entries()) { const a = turn + (n * TURN) / trees.length; put(`tree${(k + n * 3) % 4}`, [x + Math.cos(a) * 1.6, z + Math.sin(a) * 1.6, a * 2], tall, tall, 0.28); } light(at, 1.1, "#a6efe2", 2.6); };
for (const { unit, at, turn } of Object.values(HOMES)) put(`home-${unit}`, [...at, turn]);
// The terrace of the first: a way in from the west between two gardens, the pool behind it, and nothing but water after that.
put("pool", on(0, 17.2), 5.2, 1); light(on(0, 17.2), 2.0, "#4fe0d8", 2.6); for (const e of [-1, 1]) {
  bed(on(e * 14.6, -13.2, 0.6 * e), e > 0 ? 0 : 1, [1.35, 1.1]); bed(on(e * 16.6, 9.5, 1.9 * e), e > 0 ? 1 : 0, [1.5, 1.25, 1.0]); tree(on(e * 10.6, 20.0, e), e > 0 ? 2 : 1, 1.35); put("crescent0", on(e * 18.6, -2.2, (e * Math.PI) / 2)); light(on(e * 18.6, -2.2), 1.0, "#a6efe2", 1.8);
  for (const [a, b] of [[4.6, -16.5], [4.6, -11.2], [8.8, 12.4]]) { put("lantern", on(e * a, b), 1.15); light(on(e * a, b), 1.2, "#ffd9a0", 1.5); }
}
light(on(0, -9.6), 3.4, "#ffdca8", 2.6, 0); light(on(0, 9.8), 3.4, "#ffdca8", 2.4, 0); for (const e of [-1, 1]) light(on(e * 7.4, 0), 2.4, "#c9f2ea", 1.3, 11); light(on(0, 0), 3.0, "#ffd9a8", 2.0, 8);
/** Where he stands who asks about one: before its door. And how far its inside goes (doings/rooms.js `isIn`). */
export const HOME_DOORS = Object.fromEntries(Object.entries(HOMES).map(([id, house]) => { const [x, z, turn] = inside(house)(0, -8.6); return [id, { at: [x, z], turn: turn + Math.PI }]; }));
export const HOMES_IN = Object.entries(HOMES).map(([id, house]) => { const [x, z] = inside(house)(0, -6.2); return { id, house: { at: [x, z], turn: house.turn }, size: [5.2, 12.6], from: 0 }; });
export const HOME_FLOORS = [{ name: "the shore terrace", at: [112, -14], r: 28, shape: "terrace", stem: "stem" }], HOME_MARKS = marks, HOME_LIGHTS = lights, HOME_PLACES = places;
export const HOME_WAYS = [{ shape: "footway", long: 40, wide: 9, paved: true, walk: true, along: [[53, 0, -8], [70, 0, -12.5], [87, 0, -14]] }];

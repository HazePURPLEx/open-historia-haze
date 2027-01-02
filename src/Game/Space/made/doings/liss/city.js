/*! Open Historia — made worlds: the Liss' city, with everything one can do in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import say, { BOATS } from "../../worlds/liss-city.js";
import { lissDoings, lissRooms, lissShops } from "./doings.js";
import { CITY_FOLK } from "./folk.js";
import { HOMES_IN } from "./homes.js";
import { FLOOR, SEATS } from "./train.js";
import { HOUSES, inside, SHOPS } from "./venues.js";
import { createLine } from "../ride.js";

const { marks } = say.city, stand = (house, a, b, look) => { const [x, z, turn] = inside(HOUSES[house] || SHOPS[house])(a, b, look); return { at: [x, z], turn }; }, wide = { stall: 1.3, kelp0: 0.9, ctree0: 0.6, orrery: 7 };
// (Somebody drawn by arms/people.js looks south at 0 and turns the other way.)
const keeper = (name, drawn, nth, house, [a, b], [c, d]) => { /* (They stand at a, b and look at whoever comes to c, d.) */ const { at } = stand(house, a, b, 0), { at: to } = stand(house, c, d, 0); return { row: { kind: "liss", drawn, nth, name, age: 40, lit: 1 }, at, turn: Math.PI - Math.atan2(to[0] - at[0], at[1] - to[1]) }; };
const feet = marks.flatMap(({ shape, at: [x, z], turn, wide: w }) => (/^house/.test(shape) ? [[x - Math.sin(turn) * 11, z + Math.cos(turn) * 11, 10, 11, turn]] : shape === "clubfront" ? [[x - Math.sin(turn) * 11, z + Math.cos(turn) * 11, 30, 11, turn]] : /^(round|slab|bullet)/.test(shape) ? [[x, z, w]] : []));
export default {
  /** Its boats, which anybody may take (space/boat/boats.js). */
  boats: BOATS,
  /** The pad at the port that is kept free: who comes down out of the sky lands there (travel/arrival.js). `turn`: which way his ship stands, `out`: which way he looks as he gets out, to the round square. */
  pad: { x: -96, z: 66, turn: 0, out: 0.97 },
  /** The law of the city (law/law.js). `free`: where he is let go: [x, z, turn]. `high`: their high people who are out in the street: one of the seven, by the water. */
  law: { people: "liss", free: [-18, -47, 0.1], high: [{ id: "docks", name: "The Tidemother of the docks", x: -30.2, z: -256.5, turn: -Math.PI / 2, tall: 1.9, /* (Two doors of the arcade, 25 and 37 m from her.) */ houses: [[-38.6, -280], [-38.6, -220]], row: { kind: "found", body: "sea-liss-tidemother", drawn: "her", name: "The Tidemother of the docks", age: 90, lit: 1 } }] },
  say, doings: [...lissDoings(HOUSES, marks.filter(({ shape }) => shape === "shellfood")), ...BOATS.berths.map(({ at: [, z] }, n) => ({ id: `boats-${n}`, kind: "boat", name: `Boats, ${["by the square", "at the first bridge", "across from the club", "at the third bridge", "at the end of the canal"][n]}`, at: [-13.4, z], turn: Math.PI / 2, says: "A boat lies here for whoever wants it. It costs nothing, and you may leave it at any landing or beach." }))], rooms: lissRooms(), shops: lissShops(), homes: HOMES_IN, club: "club", door: HOUSES.club.at, seat: stand("food", -7.25, 5.6, Math.PI - 0.42), /* (inside/, car0 and car1.) */ carriage: { half: 0.95, long: 8.9, doors: [-6, 0, 6] },
  keepers: [keeper("Naerith", "her", 5, "arms", [1.75, 14.9], [0, 12.5]), keeper("Ilmaren", "him", 6, "food", [0, 14.9], [0, 12.2]), keeper("Sorael", "her", 9, "club", [-15.4, 10], [-12.6, 10]), keeper("Oleandre", "him", 7, "grocer", [-0.6, 8.4], [-0.6, 6.0]), keeper("Maristelle", "her", 8, "clothes", [-0.1, 8.6], [-0.1, 6.3])],
  box: [-420, 440, -1380, 200], part: [-250, 270, -1370, 190], houses: feet, stands: [...marks.flatMap(({ shape, at: [x, z], wide: w }) => { const r = wide[shape] || (shape === "pool" ? 1 : 0); return r ? [[x, z, r * w]] : []; }), /* (A landing lies a metre under the quay: only its stair leads up, not the wall on either side of it.) */ ...BOATS.berths.flatMap(({ at: [, z] }) => [-5.5, -4.5, -3.5, -2.5, 2.5, 3.5, 4.5, 5.5].map((dz) => [-14.8, z + dz, 0.4]))], /* (And it is too narrow for the net of ways, as a shop is.) */ narrow: BOATS.berths.map(({ at: [, z] }) => [-18, -11.6, z - 5.4, z + 5.4]), pools: marks.filter(({ shape }) => shape === "pool").map(({ at: [x, z], wide: w }) => [x, z, w]),
};
/** Its trains, for those who sit in them (crowd/riders.js). */
export const trains = () => { const [tram] = say.city.trams; return { tram, line: createLine(tram, []), seats: SEATS, floor: FLOOR }; };
/** So many looks are kept as whole models for whoever is close. */
export const NEAR = 6;
/** Its people (crowd/), for cityWalk.js `crowd`: `file`: their pack, `residents(made)`: the game's own whole models for whoever is close, or null. */
export const lissCrowd = ({ file, residents = null, whole = 4, kept = NEAR, most = 1200 }) => async ({ made, clear, hour, tell }) => {
  const [{ createCrowd }, { placeOfCityBy }, { default: people }] = await Promise.all([import("../../crowd/crowd.js"), import("../../crowd/ofCity.js"), import("../../crowd/peoples/liss.js")]), ways = await CITY_FOLK.capital.kept(), place = placeOfCityBy({ city: say.city, besides: made.land.besides, clear, near: CITY_FOLK.capital.near, kept: ways.default }, 24), [pack, folk] = await Promise.all([file(people.pack), residents ? residents(made, people.dressed) : null]);
  return createCrowd({ made, place, people, file: pack, most, hour, whole: folk ? whole : 0, kept, folk, trains: trains(), tell });
};

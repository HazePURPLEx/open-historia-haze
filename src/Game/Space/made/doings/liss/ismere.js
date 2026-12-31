/*! Open Historia — made worlds: Ismere, with what there is to find in it, for doings/cityWalk.js © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
import say, { DOORS, GRAVITY, LANDING, NORTH, SOUTH } from "../../worlds/liss-ismere.js";
import { CITY_FOLK } from "./folk.js";

const { marks } = say.city;
/** Where the lights on the ground may lead him: over the lawns too, wherever it is warm, but not into the canal. How far outside of that a point is (under 0: in it); `besides`: the same for what is paved. */
const off = (x, z, besides) => Math.min(besides(x, z), Math.max(Math.hypot(x, z) - 146, Math.min(15.4 - Math.abs(x), SOUTH + 0.6 - z, z - NORTH + 0.6)));
export default {
  say, off, gravity: GRAVITY, start: { x: LANDING[0], z: LANDING[1] - 1.6, turn: 0, up: 0.02 }, door: LANDING, box: [-165, 165, -165, 250], part: [-160, 160, -155, 240],
  // (Its shops are looked into, not entered, and nothing is sold here yet: what one might do in Ismere is the owner's to say.)
  doings: [
    { id: "port", kind: "port", name: "The landing", at: LANDING, turn: 0, reach: 3.2, does: "Go back up to your ship", says: "The small dome on the ice. From here you are taken up again." },
    { id: "gate", kind: "sight", name: "The shell door", at: [DOORS[0], DOORS[1] - 6], says: "All ribs of the great dome start here. Behind it the air is warm." },
    { id: "watch", kind: "sight", name: "The watch", at: [-7.2, 134], says: "Whoever comes in from the ice is seen from here first." },
    { id: "bridge", kind: "sight", name: "The bridge", at: [0, 25], says: "From its middle one sees both streets, the hall and the door." },
    { id: "hall", kind: "sight", name: "The market hall", at: [0, -100], says: "Stalls in a ring under a shell of glass, round the clockwork of their two suns." },
    { id: "garden", kind: "sight", name: "The garden", at: [-90, 25], says: "A warm pool under trees. The ice is thirty steps away." },
    { id: "beds", kind: "sight", name: "The beds", at: [86, 25], says: "Gold fruit, blue ears, red leaves: what Ismere eats grows here." },
  ],
  houses: marks.flatMap(({ shape, at: [x, z], turn, wide }) => (/^house/.test(shape) ? [[x - Math.sin(turn) * 11, z + Math.cos(turn) * 11, 10, 11, turn]] : /^home/.test(shape) && Math.hypot(x, z) < 150 ? [[x, z, wide]] : [])), pools: marks.filter(({ shape }) => shape === "pool").map(({ at: [x, z], wide }) => [x, z, wide]),
};
/** Its people, in the clothes of the capital's shopping street, for cityWalk.js `crowd`. `file`: their pack; `residents(made)`: the game's own whole models for whoever is close, or null. */
export const ismereCrowd = ({ file, residents = null, whole = 4, kept = 6, most = 450 }) => async ({ made, clear, hour, tell }) => {
  const [{ createCrowd }, { placeOfCityBy }, { default: people }] = await Promise.all([import("../../crowd/crowd.js"), import("../../crowd/ofCity.js"), import("../../street/folk.js")]), ways = await CITY_FOLK.ismere.kept(), place = placeOfCityBy({ city: say.city, besides: made.land.besides, clear, near: CITY_FOLK.ismere.near, kept: ways.default }, 24), [pack, folk] = await Promise.all([file(people.pack), residents ? residents(made, people.dressed) : null]);
  return createCrowd({ made, place, people, file: pack, most, hour, whole: folk ? whole : 0, kept, folk, tell });
};

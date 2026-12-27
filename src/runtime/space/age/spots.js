/*! Open Historia — where on another world a colony can be put, and what each spot is good for © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// The Moon's and Mars's are the game's own named sites (spaceSites.js), at their real places, each good for what is known of it: ice at the poles, iron at
// Meridiani, light that hardly ever goes at the rims of the south pole. Of the others he chooses the kind of ground; a world round another star is good for
// one thing (stars.js). Pure.
import { SPACE_SITES } from "../../spaceSites.js";
import { placeAt } from "../places.js";

// `what`: the district that does a quarter more there.
export const GOODS = Object.freeze({
  ice: Object.freeze({ name: "Ice", what: "water", says: "ice in the ground" }),
  metal: Object.freeze({ name: "Metal", what: "mine", says: "metal in the ground" }),
  sun: Object.freeze({ name: "Sun", what: "power", says: "the strongest sun" }),
  flat: Object.freeze({ name: "Flat land", what: "farm", says: "flat land" }),
  view: Object.freeze({ name: "A view", what: "park", says: "a view" }),
});
const KNOWN = Object.freeze({
  "Shackleton Crater": "ice", "Malapert Massif": "sun", "de Gerlache Rim": "sun", "South Pole-Aitken Basin": "metal", "Peary Crater": "ice", "Tranquility Base": "flat", "Mare Imbrium": "flat", "Mare Serenitatis": "flat", "Mare Crisium": "flat", "Oceanus Procellarum": "metal", "Copernicus Crater": "view", "Tycho Crater": "view", "Aristarchus Plateau": "metal", "Marius Hills": "view",
  "Jezero Crater": "flat", "Gale Crater": "view", "Olympus Mons": "view", "Arsia Mons": "view", "Valles Marineris": "view", "Hellas Planitia": "flat", "Utopia Planitia": "ice", "Arcadia Planitia": "ice", "Elysium Planitia": "sun", "Meridiani Planum": "metal", "Gusev Crater": "metal", "Acidalia Planitia": "flat", "Chryse Planitia": "flat", "Korolev Crater": "ice",
});
// [{ site, good, named }]: on the Moon and Mars the named sites; anywhere else where ships land, on whichever ground he likes.
export const spotsOn = (place) => (SPACE_SITES[place] ? SPACE_SITES[place].map(({ name }) => ({ site: name, good: KNOWN[name] || "flat", named: true })) : !placeAt(place) || place === "orbit" ? [] : placeAt(place).good ? [{ site: placeAt(place).lands, good: placeAt(place).good, named: false }] : Object.keys(GOODS).map((good) => ({ site: placeAt(place).lands, good, named: false })));
// What the ground of a base or a colony is good for: as it was chosen, or as its site is known for.
export const goodOf = (one) => (GOODS[one?.good] ? one.good : KNOWN[one?.site] || "");

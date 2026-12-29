/*! Open Historia — the cities of the great peoples one can walk in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One for each people that has one: which world it is on, who is about in it and what they say. A city is there from the day he has met its people, for whoever is on that world; nothing is
// bought or fought there, no AI is asked and nothing is told to it. How each looks: Game/Space/cities/streets.js. Pure.
import { streetFolk } from "../../talk/passing.js";
import { isBare } from "./gone.js";
import { himOn } from "./him.js";
import { GREAT_HOMES } from "./homes.js";
import { othersOf } from "./others.js";
import { partyRef } from "./parties.js";
import { asFolk, folkOf } from "./races.js";

// `name`: as in "On foot in ..."; `into`: on the button.
const CITIES = Object.freeze({
  kessari: Object.freeze({ name: "the round city of the Kessari", into: "Walk into the city" }),
  naiun: Object.freeze({ name: "the city of the Naiun", into: "Walk into the city" }),
  velune: Object.freeze({ name: "the town of the Velune", into: "Walk into the town" }),
  green: Object.freeze({ name: "the town of the green Liss", into: "Walk into the town" }),
});
const MOST = 24;

/** The city on a world, as he knows it on a day: { people, name, into }, or null. */
export const cityOn = (world, place, date) => {
  const people = Object.hasOwn(GREAT_HOMES, place) ? GREAT_HOMES[place].people : "", city = CITIES[people]; if (!city || isBare(world, place, date)) return null;
  return othersOf(world).some(({ id, met }) => id === people && met && met <= date) ? { people, ...city } : null;
};
/** The one on the world he is on himself, or null. */
export const cityBy = (world, place, date) => { const him = himOn(world, date); return him?.at === place && him.state === "there" ? cityOn(world, place, date) : null; };
/** Who is about there: as stationFolk.js gives them. */
export const folkInCity = (people, date) => asFolk(folkOf(partyRef("other", people)), streetFolk({ id: `city ${people}` }, date, MOST));
/** What one of them says, another thing each time he asks. */
export const saysInCity = (people, one, times = 0) => { const { says } = folkOf(partyRef("other", people)), from = [...one.name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0); return says[(from + times) % says.length]; };

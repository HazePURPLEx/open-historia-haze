/*! Open Historia — the cities of the great peoples one can walk in © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// One for each people that has one: which world it is on, who is about in it and what they say. A city is there from the day he has met its people, for whoever is on that world; nothing is
// bought or fought there, no AI is asked and nothing is told to it. How each looks: Game/Space/cities/streets.js. Pure.
import { streetFolk } from "../../talk/passing.js";
import { isBare } from "./gone.js";
import { rulerOf } from "./governments.js";
import { himOn } from "./him.js";
import { GREAT_HOMES, livedOn } from "./homes.js";
import { othersOf } from "./others.js";
import { partyRef } from "./parties.js";
import { asFolk, folkOf } from "./races.js";

// `name`: as in "On foot in ..."; `into`: on the button.
const CITIES = Object.freeze({
  kessari: Object.freeze({ name: "the round city of the Kessari", into: "Walk into the city" }),
  naiun: Object.freeze({ name: "the city of the Naiun", into: "Walk into the city" }),
  velune: Object.freeze({ name: "the town of the Velune", into: "Walk into the town" }),
  green: Object.freeze({ name: "the town of the green Liss", into: "Walk into the town" }),
  hurn: Object.freeze({ name: "the canyon city of the Hurn", into: "Walk into the city" }),
  ouranth: Object.freeze({ name: "the city of the Ouranth", into: "Walk into the city", many: 8 }),
  ordin: Object.freeze({ name: "the city of the Ordin", into: "Walk into the city" }),
});
const MOST = 24;
// Who has a place of their own there: `HALL` is before the fire of the Great Hold and belongs to whichever of these has the throne that day; else they are where `x` and `z` say. Every line is true on any day; `rules`: what they say first while the throne is theirs.
const HALL = Object.freeze({ x: 7.3, z: -155, turn: 0 });
const STANDS = Object.freeze({ hurn: Object.freeze([
  Object.freeze({ id: "vharenne", body: "hurn-empress", drawn: "her", name: "Vharenne", who: "of no house", x: -6, z: -113, turn: 0, rules: "Five houses keep the fire outside. I keep this one.", says: Object.freeze(["I belong to no house. That is why all five listen.", "You walked the whole street to stand here. Good. Those who are carried learn nothing.", "The fire in the hall has not gone out in four hundred years. It has been close.", "Speak plainly. Fine words burn up in here."]) }),
  Object.freeze({ id: "ovrane", body: "hurn-rival", drawn: "her", name: "Tharsika", who: "leads House Ovrane", x: 44.2, z: 155, turn: -Math.PI / 2, rules: "Look well. This is what House Ovrane's fire looks like in the great hall.", says: Object.freeze(["I count ships before I sleep. Others count sheep, I am told.", "The ring settles what talking can't. It is quicker, and nobody has to listen twice.", "House Ovrane remembers who stood by it. And who only stood by.", "Stand a little closer to the ring. You won't fall in. Probably."]) }),
  // (Made as tall as a woman of the Earth; the Hurn are a head taller.)
  Object.freeze({ id: "singer", body: "hurn-singer", drawn: "her", tall: 1.12, name: "Orskhane", who: "singer of deeds", x: 19.9, z: 21, turn: -Math.PI / 2, says: Object.freeze(["I sing what was done. What was only promised, I leave to the houses.", "Do something worth a verse, and I will find the tune for it.", "The oldest song we have is nine hundred lines long and holds one joke. People wait for it.", "Some pay me to be in a song. More of them pay me to be left out."]) }),
]), kessari: Object.freeze([
  // (She has no walk: she lies coiled before Ozhara's door and never leaves it.)
  Object.freeze({ id: "guard", body: "kessari-queens-guard", drawn: "her", name: "Sithara", who: "guards Ozhara's door", x: 4.4, z: 19.2, turn: 0, says: Object.freeze(["The door is behind me. That is as near as you come to it.", "I haven't slept since she took the city. I haven't needed to.", "Both hands for the blade, and the rest of me for whoever runs.", "Leave a present if you like. I taste everything first."]) }),
  Object.freeze({ id: "clans", body: "kessari-clan-lord", drawn: "him", name: "Urrashan", who: "lord of the desert clans", x: -4, z: 40, turn: 0.35, says: Object.freeze(["I rode nine days over the sand to sit in somebody's waiting room.", "The city sells water. The clans know where it comes from.", "My cloak has more road in it than your ship.", "Ozhara counts coins. I count wells. One of us will be thirsty first."]) }),
]), naiun: Object.freeze([
  Object.freeze({ id: "coral", body: "orsithe", drawn: "her", name: "Orsithe", who: "builds with coral", lit: 1.1, x: 3.2, z: 57, turn: -Math.PI / 4, says: Object.freeze(["I set the first branch. The coral does the rest, and takes the praise.", "Nothing here was hammered. A wall that is alive mends itself while you sleep.", "I begin houses for people who aren't born yet. None of them has ever complained that I am late.", "Please don't lean on that one. It is only ninety, and still soft."]) }),
]) });
const standsIn = (people, date, world) => { const of = STANDS[people]; if (!of) return []; const has = world && rulerOf(world, people, date)?.id; return of.map(({ rules, ...one }) => ({ ...one, race: "found", stands: true, ...(one.id === has ? { ...HALL, says: [rules, ...one.says] } : {}) })); };

/** The city on a world, as he knows it on a day: { people, name, into }, or null. */
export const cityOn = (world, place, date) => {
  const people = Object.hasOwn(GREAT_HOMES, place) ? GREAT_HOMES[place].people : "", city = CITIES[people]; if (!city || isBare(world, place, date)) return null;
  return othersOf(world).some(({ id, met }) => id === people && met && met <= date) ? { people, ...city } : null;
};
/** The one on the world he is on himself, or null. */
export const cityBy = (world, place, date) => { const him = himOn(world, date); return him?.at === place && him.state === "there" ? cityOn(world, place, date) : null; };
/** What he is told of it as he sets his ship down on a world: that the city is there and how he comes into it, or that somebody he hasn't met lives there; "" where there is nothing to say. */
export const cityWord = (world, place, date) => {
  const city = cityOn(world, place, date); if (city) return `${city.name.slice(0, 1).toUpperCase()}${city.name.slice(1)} is here. Walk in from your ship, or from beside it.`;
  if (livedOn(world, place, date)?.name !== "") return ""; return CITIES[GREAT_HOMES[place]?.people] ? "Somebody lives here, and you haven't met them yet. Once you have, you can walk into their city." : "Somebody lives here, and you haven't met them yet.";
};
/** Who is about there: as stationFolk.js gives them, and last those who have a place of their own there (`world`: his game, for who has the throne). */
export const folkInCity = (people, date, world = null) => [...asFolk(folkOf(partyRef("other", people)), streetFolk({ id: `city ${people}` }, date, CITIES[people].many || MOST)), ...standsIn(people, date, world)];
/** What one of them says, another thing each time he asks. */
export const saysInCity = (people, one, times = 0) => { if (one.stands) return one.says[times % one.says.length]; const { says } = folkOf(partyRef("other", people)), from = [...one.name].reduce((sum, letter) => sum + letter.charCodeAt(0), 0); return says[(from + times) % says.length]; };

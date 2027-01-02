/*! Open Historia — the worlds the other peoples come from © 2026 Nicholas Krol, AGPL-3.0-or-later (see LICENSE). */
// Whose home a world round another star is, what is said of it, and which of the looks it has (Game/Space/world/exotic.js HOME_LOOKS). The thirty young
// peoples live where peoples.js puts them; each great power has a world here (the machines three of them), always the same one, whether or not that power is
// in the game yet. A home is seen as one from the day he has met its people (others.js): before that it looks like any other world. No new colony can be founded on
// one, met or not, by anybody, nor on any other world in their space: whatever founds a colony asks theirSpace.js `noColony` first. One that stands there from before stays. Kept nowhere. Pure.
import { ruleNumber } from "../../rules/numbers.js";
import { placeName } from "../places.js";
import { isBare, isFlat } from "./gone.js";
import { othersOf } from "./others.js";
import { peopleNamed, peopleOn, peoples, youngId } from "./peoples.js";
import { regionOfStar, starOf, worldsRound } from "./stars.js";
import { youngOnWorld } from "./young.js";

const home = (people, look, says) => Object.freeze({ people, look, says });
// By the world's key. All round the galaxy, and none in its middle (galaxyShape.js MIDDLE). The Hurn have the Liss and the Kessari within reach, and the machines have the Thrum. (The Hurn are five houses, `hurn-1` to `hurn-5`: whichever he has met.)
export const GREAT_HOMES = Object.freeze({
  "p:r165-3:3": home("liss", "liss", "Warm seas no deeper than a tree is high, towns like flowers on them, and a thin ring of docks."),
  "p:r212-3:3": home("hurn", "hurn", "Rust red and windy, with fortresses cut into its canyons."),
  "p:r258-3:3": home("kessari", "kessari", "One long summer of sand, and a round city in it where everything has a price."),
  "p:r300-5:4": home("green", "green", "One wood from sea to sea, older than any of the towns in its branches."),
  "p:r356-9:4": home("velune", "velune", "It is always dusk there, and its people sleep by day in dark lofts and fly to the lamps at night."),
  "p:r373-6:3": home("naiun", "naiun", "One sea, with a few islands in it. Its towns are at the bottom, and on dark nights one sees them shine from above."),
  "p:r185-2:3": home("thrum", "thrum", "Eaten hollow, and glowing from inside."),
  "p:r416-7:3": home("ouranth", "ouranth", "A dim star, half wrapped in a shell that nobody finished."),
  "p:r235-8:3": home("ordin", "kept", "One city from pole to pole, with its lights in perfect lines."),
  "p:r280-6:1": home("ordin", "forge", "Black drums that turn, with fire between them."),
  "p:r224-4:4": home("ordin", "mind", "A whole planet turned into one mind."),
});
/** What each is called without its "the". */
export const CALLED = Object.freeze({ liss: "Liss", hurn: "Hurn", thrum: "Thrum", ouranth: "Ouranth", ordin: "Ordin", kessari: "Kessari", velune: "Velune", naiun: "Naiun", green: "green Liss" });
// Of the young ones, by their number there.
export const YOUNG_HOMES = Object.freeze([
  "Its hills are cut into steps, with water standing on them.", "Its ice is wound into one great shell.", "Blue ice, with long dark cracks side by side.", "Golden grass, and woods that grow in rings.", "Fields in strips, and one road right round the world.",
  "A red forest and a black one that never mix.", "White mist, with round holes in it that open and close.", "No land at all, only rafts of weed that turn in great wheels.", "A sea full of floating leaves, as wide as counties.", "Green, with round shafts deep into the dark.",
  "One ocean, with whirlpools that never stop.", "Its stone lies in bands, like feathers.", "One cliff goes right round the world.", "Three round seas in a desert.", "Its rivers look like silver trees.",
  "Plains of green glass.", "White woods round a copper sea.", "Its mountains are curled like horns.", "Bare stone, and green down in its cracks.", "Dark red rock, with lakes of quicksilver.",
  "A hundred thousand pools, each with its own colour.", "A black sea whose waves glow at night.", "White ice, with a chain of round seas in it.", "Towns in rings round every lake.", "Bands of cloud from pole to pole, with green between them.",
  "Copper red jungle and a turquoise sea.", "One golden sea, and so shallow that you can see its floor.", "Its land is made of black six-sided stones.", "Its sand is blown into rings.", "Snow, then a belt of autumn, then green.",
]);
/** Where a people lives, by its name in others.js; "" for one that isn't known here. */
export const homeOf = (id) => Object.keys(GREAT_HOMES).find((place) => GREAT_HOMES[place].people === id) || peopleNamed(id)?.world || "";
/** Every world that is somebody's home, met or not. */
export const homeWorlds = () => [...Object.keys(GREAT_HOMES), ...peoples().map(({ world }) => world)];

/** Whether he has met a people on a day, by its name in others.js (the Hurn by any of their houses). */
export const metOn = (world, people, date) => othersOf(world).some(({ id, met }) => (id === people || id.startsWith(`${people}-`)) && met && met <= date);
/** Whose home a world is, as he knows it on a day: { name, look, says }, or null. */
export const homeWorldOf = (world, place, date) => {
  if (isFlat(world, place, date)) return null;
  const great = Object.hasOwn(GREAT_HOMES, place) ? GREAT_HOMES[place] : null;
  if (!great) { if (!peopleOn(place)) return null; const lived = youngOnWorld(world, place, date); return lived ? { name: lived.people.name, look: `y${lived.people.n}`, says: YOUNG_HOMES[lived.people.n - 1] } : null; }
  const { people, look, says } = great; return metOn(world, people, date) ? { name: CALLED[people], look, says } : null;
};
/** Who lives on a world on a day, whether he has met them or not: { name }, "" before he has, or null where nobody of theirs does (any more). */
export const livedOn = (world, place, date) => {
  if (isBare(world, place, date)) return null;
  if (Object.hasOwn(GREAT_HOMES, place)) { const { people } = GREAT_HOMES[place]; return { name: metOn(world, people, date) ? CALLED[people] : "" }; }
  // (Of the young ones, as many as the rules say there are.)
  const young = peopleOn(place); if (!young) return null; const met = metOn(world, youngId(young), date); return met || young.n <= ruleNumber(world, "o-young-many") ? { name: met ? young.name : "" } : null;
};
/** The great peoples whose home is in a region of the galaxy, as he knows it on a day: [{ place, star, world, name }]. */
export const greatHomesIn = (world, n, date) => Object.keys(GREAT_HOMES).filter((place) => regionOfStar(starOf(place)) === Number(n)).flatMap((place) => { const lived = homeWorldOf(world, place, date); return lived ? [{ place, star: starOf(place), world: placeName(place), name: lived.name }] : []; });
/** The worlds of one star that are somebody's home, as he knows it on a day: [{ world: its name, name: whose }]. */
export const homesRound = (world, star, date) => worldsRound(star).flatMap((it) => { const lived = homeWorldOf(world, it.key, date); return lived ? [{ world: it.name, name: lived.name }] : []; });
/** Those he knows of on a day, for the map: { world: its look }. */
export const homesSeen = (world, date) => Object.fromEntries(homeWorlds().map((place) => [place, homeWorldOf(world, place, date)?.look]).filter(([, look]) => look));
/** The look of the home that goes round the same star as this world, as he knows it on a day, or "": whose works stand at the worlds round it. Only what is to be seen there goes by it. */
export const settledFrom = (world, place, date) => { const star = starOf(place); return (star && homeWorlds().filter((one) => starOf(one) === star).map((one) => homeWorldOf(world, one, date)?.look).find(Boolean)) || ""; };
